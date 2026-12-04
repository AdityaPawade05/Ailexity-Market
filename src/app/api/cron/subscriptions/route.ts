import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { processDueRenewals } from "@/lib/community-subscriptions";

// POST /api/cron/subscriptions — run the subscription renewal/expiry job now.
// The server already runs it every 15 minutes on its own (see
// startRenewalScheduler); this endpoint is for external schedulers and manual
// runs. Protected by a shared secret: Authorization: Bearer $CRON_SECRET.
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 });
  }

  const header = request.headers.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Compare digests so the comparison is constant-time and length-independent.
  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(secret).digest();
  if (!provided || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await processDueRenewals();
  return NextResponse.json(result, { status: 200 });
}
