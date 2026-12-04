export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateEnv } = await import("@/lib/env");
    validateEnv();

    // Renew/expire community subscriptions every 15 minutes in this process.
    // Safe with multiple instances: each renewal is claimed atomically.
    const { startRenewalScheduler } = await import("@/lib/community-subscriptions");
    startRenewalScheduler();
  }
}
