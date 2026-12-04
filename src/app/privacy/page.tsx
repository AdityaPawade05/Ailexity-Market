import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Ailexity Market",
  description: "How Ailexity Market collects, uses, and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-ink">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)] transition-all"
        >
          ← Back to Home
        </Link>
        <span className="text-xs text-muted font-bold">Last updated: August 2026</span>
      </div>

      <div className="border-2 border-ink bg-paper p-6 sm:p-10 shadow-[6px_6px_0_0_var(--ink)] space-y-8">
        <div>
          <span className="border-2 border-ink bg-accent px-3 py-1 text-xs font-black uppercase text-accent-contrast shadow-[2px_2px_0_0_var(--ink)]">
            Privacy & Data Security
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-ink tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-muted">
            How we handle your information, transactions, and data protection on Ailexity Market.
          </p>
        </div>

        <section className="space-y-6 pt-6 border-t-2 border-ink">
          <div>
            <h2 className="text-lg font-bold text-ink mb-2">1. Who We Are</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              Ailexity Market (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the digital marketplace at ailexity-market.com. We facilitate digital product sales, online course delivery, and membership community management.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li><strong>Account Credentials:</strong> Name, email address, and hashed password.</li>
              <li><strong>Profile Information:</strong> Optional avatar, bio, location, and social handles.</li>
              <li><strong>Transaction Records:</strong> Purchase history, payout records, and wallet transactions.</li>
              <li><strong>Security & Usage Logs:</strong> IP address, browser type, and server request timestamps.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">3. How We Use Your Data</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li>To maintain your account and verify purchase access.</li>
              <li>To deliver purchase receipts, password reset links, and product download tokens.</li>
              <li>To detect and prevent fraudulent transactions or policy violations.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">4. Data Protection & Cookies</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              We use secure, HTTP-only authentication cookies to maintain active login sessions. We do not sell user data to third-party ad networks.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">5. Contact Privacy Team</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              For data access requests or privacy questions, contact our DPO at{" "}
              <a href="mailto:privacy@ailexity.market" className="font-bold text-accent hover:underline">
                privacy@ailexity.market
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
