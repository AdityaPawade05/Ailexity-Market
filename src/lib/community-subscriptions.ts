import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { splitPayment } from "@/lib/commission";
import {
  handleSubscriptionCreated,
  handleSubscriptionCancelled,
  type GrantOutcome,
} from "@/lib/bot-integrations";
import { currentPeriodEnd, nextPeriodEnd } from "@/lib/subscription-period";

export class InsufficientBalanceError extends Error {
  constructor() {
    super("INSUFFICIENT_BALANCE");
  }
}

export function isInsufficientBalance(error: unknown): boolean {
  return (
    error instanceof InsufficientBalanceError ||
    (error instanceof Error && error.message === "INSUFFICIENT_BALANCE")
  );
}

/**
 * Moves a tier's price from the member's wallet to the creator (minus the
 * platform commission) and records both ledger entries. Must run inside a
 * transaction; throws InsufficientBalanceError (rolling the transaction back)
 * if the member can't cover it.
 */
export async function chargeTierPrice(
  tx: Prisma.TransactionClient,
  opts: {
    memberId: string;
    creatorId: string;
    communityName: string;
    tierName: string;
    priceCents: number;
    renewal?: boolean;
  }
): Promise<void> {
  // Tier prices are stored in cents; the wallet is denominated in dollars.
  const priceInDollars = Math.round(opts.priceCents) / 100;
  const { commission, sellerEarning } = splitPayment(priceInDollars);

  // Conditional decrement: only succeeds if the balance covers the price, so a
  // concurrent spend can never drive the wallet negative.
  const debited = await tx.wallet.updateMany({
    where: { userId: opts.memberId, balance: { gte: priceInDollars } },
    data: { balance: { decrement: priceInDollars } },
  });
  if (debited.count === 0) throw new InsufficientBalanceError();

  const sellerWallet = await tx.wallet.upsert({
    where: { userId: opts.creatorId },
    create: { userId: opts.creatorId, balance: sellerEarning },
    update: { balance: { increment: sellerEarning } },
  });

  await tx.platformWallet.update({
    where: { id: "platform" },
    data: { balance: { increment: commission } },
  });

  const buyerWallet = await tx.wallet.findUnique({ where: { userId: opts.memberId } });
  const label = opts.renewal ? "Community subscription renewal" : "Community subscription";

  if (buyerWallet) {
    await tx.walletTransaction.create({
      data: {
        walletId: buyerWallet.id,
        type: "PURCHASE_DEBIT",
        amount: priceInDollars,
        description: `${label}: ${opts.communityName} - ${opts.tierName}`,
      },
    });
  }

  await tx.walletTransaction.create({
    data: {
      walletId: sellerWallet.id,
      type: "SALE_CREDIT",
      amount: sellerEarning,
      description: `${label} earned: ${opts.tierName}`,
    },
  });
}

/**
 * Grants or revokes a subscriber's Discord/Telegram access. This used to be a
 * public /api/webhooks/subscription endpoint that anyone could POST to; it is
 * now only reachable from server code. Never throws — bot failures are logged
 * so they can't break the request that triggered them.
 */
export async function syncSubscriptionAccess(
  subscriptionId: string,
  action: "grant" | "revoke"
): Promise<GrantOutcome | null> {
  try {
    const subscription = await prisma.communitySubscription.findUnique({
      where: { id: subscriptionId },
      include: {
        community: { include: { discordConfig: true, telegramConfig: true } },
        member: {
          select: { discordUserId: true, discordAccessToken: true, telegramUserId: true },
        },
        tier: { select: { discordRoleId: true } },
      },
    });
    if (!subscription) return null;

    const { community, member } = subscription;
    if (!community.discordConfig && !community.telegramConfig) return null;

    // The member's platform-native ids (NOT the Ailexity user id).
    const identity = {
      discordUserId: member.discordUserId,
      discordAccessToken: member.discordAccessToken,
      telegramUserId: member.telegramUserId,
    };
    const tierRoleId = subscription.tier?.discordRoleId;

    if (action === "grant") {
      return await handleSubscriptionCreated(
        community.id,
        identity,
        community.discordConfig,
        community.telegramConfig,
        tierRoleId
      );
    }

    await handleSubscriptionCancelled(
      community.id,
      identity,
      community.discordConfig,
      community.telegramConfig,
      tierRoleId
    );
    return null;
  } catch (error) {
    console.error(`[Subscription access ${action}]`, subscriptionId, error);
    return null;
  }
}

export interface RenewalRunResult {
  backfilled: number;
  renewed: number;
  expired: number;
  skipped: number;
}

const BATCH_SIZE = 100;

/**
 * Renews or expires every active subscription whose period has ended.
 *
 * Safe to run concurrently (several app instances, or the scheduler plus the
 * cron endpoint): each subscription is claimed with a compare-and-set on its
 * current expiresAt inside the charging transaction, so a period can only be
 * charged once.
 */
export async function processDueRenewals(now: Date = new Date()): Promise<RenewalRunResult> {
  const result: RenewalRunResult = { backfilled: 0, renewed: 0, expired: 0, skipped: 0 };

  // 1. Subscriptions created before expiry was tracked: give them a real
  //    period end (the end of the period they're currently in).
  const legacy = await prisma.communitySubscription.findMany({
    where: {
      status: "active",
      expiresAt: null,
      tier: { price: { gt: 0 }, interval: { not: "lifetime" } },
    },
    select: { id: true, startedAt: true, tier: { select: { interval: true, price: true } } },
  });
  for (const sub of legacy) {
    const end = currentPeriodEnd(sub.startedAt, sub.tier.interval, sub.tier.price, now);
    if (!end) continue;
    const claimed = await prisma.communitySubscription.updateMany({
      where: { id: sub.id, status: "active", expiresAt: null },
      data: { expiresAt: end },
    });
    result.backfilled += claimed.count;
  }

  // 2. Charge or expire everything that's due, in batches. Each pass removes
  //    processed rows from the "due" set (renewed rows move expiresAt into the
  //    future, expired rows change status), so we always read from the start.
  //    `seen` stops us looping forever on rows another worker is holding.
  const seen = new Set<string>();
  for (;;) {
    const due = await prisma.communitySubscription.findMany({
      where: { status: "active", expiresAt: { lte: now }, id: { notIn: [...seen] } },
      include: {
        tier: { select: { name: true, price: true, interval: true } },
        community: { select: { name: true, createrId: true } },
      },
      orderBy: { expiresAt: "asc" },
      take: BATCH_SIZE,
    });
    if (due.length === 0) break;

    for (const sub of due) {
      seen.add(sub.id);
      const previousEnd = sub.expiresAt!;
      const newEnd = nextPeriodEnd(previousEnd, sub.tier.interval, sub.tier.price, now);

      // Tier became free or lifetime since the member subscribed: keep access, stop billing.
      if (newEnd === null) {
        const claimed = await prisma.communitySubscription.updateMany({
          where: { id: sub.id, status: "active", expiresAt: previousEnd },
          data: { expiresAt: null },
        });
        if (claimed.count) result.renewed++;
        else result.skipped++;
        continue;
      }

      let outcome: "renewed" | "expired" | "skipped";
      try {
        outcome = await prisma.$transaction(async (tx) => {
          const claimed = await tx.communitySubscription.updateMany({
            where: { id: sub.id, status: "active", expiresAt: previousEnd },
            data: { expiresAt: newEnd },
          });
          if (claimed.count === 0) return "skipped" as const;

          await chargeTierPrice(tx, {
            memberId: sub.memberId,
            creatorId: sub.community.createrId,
            communityName: sub.community.name,
            tierName: sub.tier.name,
            priceCents: sub.tier.price,
            renewal: true,
          });
          return "renewed" as const;
        });
      } catch (error) {
        if (!isInsufficientBalance(error)) {
          console.error("[Subscription renewal]", sub.id, error);
          result.skipped++;
          continue; // transient failure — retried on the next run
        }
        // Couldn't pay: the transaction rolled back the claim, so expire it now.
        const expired = await prisma.communitySubscription.updateMany({
          where: { id: sub.id, status: "active", expiresAt: previousEnd },
          data: { status: "expired" },
        });
        outcome = expired.count ? "expired" : "skipped";
      }

      result[outcome]++;
      if (outcome === "expired") {
        await syncSubscriptionAccess(sub.id, "revoke");
      }
    }
  }

  if (result.backfilled || result.renewed || result.expired) {
    console.log("[Subscription renewals]", result);
  }
  return result;
}

const RENEWAL_INTERVAL_MS = 15 * 60 * 1000;

/**
 * Runs processDueRenewals every 15 minutes inside the server process (started
 * from instrumentation.ts). Set SUBSCRIPTION_RENEWALS=off to disable it, e.g.
 * if you'd rather drive /api/cron/subscriptions from an external scheduler.
 */
export function startRenewalScheduler(): void {
  if (process.env.SUBSCRIPTION_RENEWALS === "off") return;
  const g = globalThis as unknown as { __renewalTimer?: NodeJS.Timeout };
  if (g.__renewalTimer) return; // already running (dev hot reload)

  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await processDueRenewals();
    } catch (error) {
      console.error("[Subscription renewals] run failed", error);
    } finally {
      running = false;
    }
  };

  g.__renewalTimer = setInterval(tick, RENEWAL_INTERVAL_MS);
  g.__renewalTimer.unref?.();
  // First run shortly after boot, once the server is up.
  setTimeout(tick, 30_000).unref?.();
}
