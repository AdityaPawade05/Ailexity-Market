import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  chargeTierPrice,
  isInsufficientBalance,
  syncSubscriptionAccess,
} from "@/lib/community-subscriptions";
import { periodEnd } from "@/lib/subscription-period";
import { NextRequest, NextResponse } from "next/server";

// POST: Subscribe to a community tier
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.userId;

    const { id: communityId } = await params;
    const { tierId } = await request.json();

    if (!tierId) {
      return NextResponse.json(
        { error: "Tier ID is required" },
        { status: 400 }
      );
    }

    // Fetch community and tier
    const [community, tier] = await Promise.all([
      prisma.community.findUnique({
        where: { id: communityId },
        select: { id: true, createrId: true, name: true },
      }),
      prisma.subscriptionTier.findUnique({
        where: { id: tierId },
        select: { id: true, price: true, interval: true, communityId: true, name: true },
      }),
    ]);

    if (!community || !tier) {
      return NextResponse.json(
        { error: "Community or tier not found" },
        { status: 404 }
      );
    }

    if (tier.communityId !== communityId) {
      return NextResponse.json(
        { error: "Tier does not belong to this community" },
        { status: 400 }
      );
    }

    // Check if user already has an active subscription to this community
    const existingSubscription = await prisma.communitySubscription.findUnique({
      where: {
        memberId_communityId: {
          memberId: userId,
          communityId,
        },
      },
    });

    if (
      existingSubscription &&
      existingSubscription.status === "active" &&
      (!existingSubscription.expiresAt ||
        existingSubscription.expiresAt > new Date())
    ) {
      return NextResponse.json(
        { error: "You already have an active subscription to this community" },
        { status: 400 }
      );
    }

    const now = new Date();
    // Free and lifetime tiers never expire; paid recurring tiers are renewed
    // (or expired) by the renewal job in lib/community-subscriptions.ts.
    const subscriptionData = {
      tierId,
      status: "active",
      startedAt: now,
      expiresAt: periodEnd(now, tier.interval, tier.price),
      cancelledAt: null,
    };

    const subscription = await prisma.$transaction(async (tx) => {
      if (tier.price > 0) {
        await chargeTierPrice(tx, {
          memberId: userId,
          creatorId: community.createrId,
          communityName: community.name,
          tierName: tier.name,
          priceCents: tier.price,
        });
      }

      // (memberId, communityId) is unique, so a returning member's old
      // cancelled/expired record is reactivated rather than duplicated.
      const sub = existingSubscription
        ? await tx.communitySubscription.update({
            where: { id: existingSubscription.id },
            data: subscriptionData,
          })
        : await tx.communitySubscription.create({
            data: { ...subscriptionData, memberId: userId, communityId },
          });

      await tx.communityMember.upsert({
        where: { memberId_communityId: { memberId: userId, communityId } },
        create: { memberId: userId, communityId },
        update: {},
      });

      return sub;
    });

    // Grant Discord/Telegram access (no-op if the community has no bots configured).
    await syncSubscriptionAccess(subscription.id, "grant");

    return NextResponse.json(
      {
        subscription,
        message: tier.price > 0 ? "Successfully subscribed" : "Successfully joined free tier",
      },
      { status: 201 }
    );
  } catch (error) {
    if (isInsufficientBalance(error)) {
      return NextResponse.json(
        { error: "Insufficient wallet balance" },
        { status: 402 }
      );
    }

    console.error("[Subscribe POST]", error);
    return NextResponse.json(
      { error: "Failed to subscribe" },
      { status: 500 }
    );
  }
}
