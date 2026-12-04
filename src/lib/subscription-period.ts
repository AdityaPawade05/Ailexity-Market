// Pure billing-period math for community subscription tiers. Kept free of
// Prisma/Next imports so it can be unit-tested directly.

export type TierInterval = "month" | "year" | "lifetime";

// Adds whole months in UTC, clamping to the last day of the target month so
// Jan 31 + 1 month = Feb 28/29 (not Mar 3).
function addMonthsUTC(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

/**
 * End of the billing period that starts at `from`, or null when the tier never
 * expires (free tiers and "lifetime" tiers). Unknown intervals are treated as
 * monthly — that is the schema default.
 */
export function periodEnd(from: Date, interval: string, priceCents: number): Date | null {
  if (priceCents <= 0 || interval === "lifetime") return null;
  return addMonthsUTC(from, interval === "year" ? 12 : 1);
}

/**
 * The next period end after a renewal. Normally the new period starts where
 * the old one ended (no drift); if the job was down long enough that this is
 * still in the past, the new period starts from `now` so the member isn't
 * billed for time that already elapsed.
 */
export function nextPeriodEnd(previousEnd: Date, interval: string, priceCents: number, now: Date): Date | null {
  const candidate = periodEnd(previousEnd, interval, priceCents);
  if (candidate === null || candidate > now) return candidate;
  return periodEnd(now, interval, priceCents);
}

/**
 * For subscriptions created before expiry was tracked (expiresAt = null on a
 * paid, non-lifetime tier): the end of the billing period that contains `now`,
 * counting whole periods from `startedAt`. Those members already paid for the
 * period they're in, so they are next charged when it ends — never retroactively.
 */
export function currentPeriodEnd(startedAt: Date, interval: string, priceCents: number, now: Date): Date | null {
  let end = periodEnd(startedAt, interval, priceCents);
  // Bounded walk: 1200 monthly periods = 100 years.
  for (let i = 0; end !== null && end <= now && i < 1200; i++) {
    end = periodEnd(end, interval, priceCents);
  }
  return end;
}
