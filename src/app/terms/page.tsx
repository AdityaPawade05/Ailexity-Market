import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Ailexity Market",
  description: "The terms and conditions governing use of Ailexity Market.",
};

export default function TermsPage() {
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
            Legal Agreement
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-ink tracking-tight sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-muted">
            The rules and regulations for using the Ailexity Market platform and services.
          </p>
        </div>

        <section className="space-y-6 pt-6 border-t-2 border-ink">
          <div>
            <h2 className="text-lg font-bold text-ink mb-2">1. Acceptance of Terms</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              By creating an account, buying a product, or listing digital goods on Ailexity Market (&quot;the Platform&quot;), you agree to these Terms of Service. If you do not agree to all terms, you must refrain from using the Platform.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">2. User Eligibility</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              You must be at least 16 years old to use the Platform. By registering an account, you represent that you meet this requirement and that all registration information provided is accurate and truthful.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">3. Account Security</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li>You are responsible for keeping your login credentials and password confidential.</li>
              <li>You are responsible for all activity that occurs under your account.</li>
              <li>Notify us immediately at support@ailexity.market if you suspect unauthorized account access.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">4. Seller Responsibilities</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li>You must hold explicit commercial rights or ownership for any digital ebook, video course, or community access you list.</li>
              <li>Listed products must not contain deceptive, fraudulent, or copyrighted content belonging to third parties.</li>
              <li>Sellers are responsible for fulfilling digital access and answering buyer support inquiries.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">5. Buyer Rights & Refund Window</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li>Buyers may request a refund within 14 days of purchase directly from their Library.</li>
              <li>Digital products are licensed for personal use only and cannot be resold or redistributed.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">6. Prohibited Conduct</h2>
            <p className="text-sm text-ink/90 leading-relaxed mb-2">You agree not to:</p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
              <li>Post illegal, abusive, or fraudulent content.</li>
              <li>Scrape or automatically harvest user data from the Platform.</li>
              <li>Attempt to compromise platform infrastructure or security.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink mb-2">7. Contact & Support</h2>
            <p className="text-sm text-ink/90 leading-relaxed">
              Questions about these Terms? Contact us at{" "}
              <a href="mailto:support@ailexity.market" className="font-bold text-accent hover:underline">
                support@ailexity.market
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
