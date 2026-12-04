import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Policies & Guidelines — Ailexity Market",
  description: "Refund policy, creator product guidelines, and platform standards on Ailexity Market.",
};

export default function PoliciesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-ink">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)] transition-all"
        >
          ← Back to Home
        </Link>
        <span className="text-xs text-muted font-bold">Last updated: September 2026</span>
      </div>

      <div className="border-2 border-ink bg-paper p-6 sm:p-10 shadow-[6px_6px_0_0_var(--ink)] space-y-8">
        <div>
          <span className="border-2 border-ink bg-accent px-3 py-1 text-xs font-black uppercase text-accent-contrast shadow-[2px_2px_0_0_var(--ink)]">
            Legal & Quality Standards
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-ink tracking-tight sm:text-4xl">
            Platform Policies & Creator Guidelines
          </h1>
          <p className="mt-2 text-sm text-muted">
            Everything you need to know about purchasing digital goods, refund windows, creator obligations, and product listing standards.
          </p>
        </div>

        {/* 1. Refund Policy */}
        <section className="space-y-3 pt-6 border-t-2 border-ink">
          <h2 className="text-xl font-extrabold text-ink">1. Refund & Guarantee Policy</h2>
          <p className="text-sm text-ink/90 leading-relaxed">
            We want buyers to be 100% confident when purchasing digital products on Ailexity Market.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
            <li>
              <strong>14-Day Request Window:</strong> Buyers may submit a refund request within 14 days of purchase directly from their Library page.
            </li>
            <li>
              <strong>Instant Digital Access Revocation:</strong> Approved refunds automatically credit the buyer&apos;s wallet balance and revoke access to the underlying ebook download files or course videos.
            </li>
            <li>
              <strong>Seller Dispute Resolution:</strong> If a product is defective, corrupted, or misrepresented, Ailexity Market reserves the right to issue a full refund to protect the buyer.
            </li>
          </ul>
        </section>

        {/* 2. Creator & Seller Guidelines */}
        <section className="space-y-3 pt-6 border-t-2 border-ink">
          <h2 className="text-xl font-extrabold text-ink">2. Creator Content & IP Ownership</h2>
          <p className="text-sm text-ink/90 leading-relaxed">
            As a seller on Ailexity Market, you retain full ownership of your intellectual property while adhering to these standards:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
            <li>
              <strong>Original Ownership:</strong> You must own or hold the explicit commercial distribution rights for any PDF, video, code template, or community content listed.
            </li>
            <li>
              <strong>Prohibited Content:</strong> Content promoting hate speech, illegal activities, malware, pirated material, or fraudulent financial schemes is strictly prohibited and results in immediate account ban and payout forfeiture.
            </li>
            <li>
              <strong>Accurate Product Descriptions:</strong> Product titles, thumbnails, and descriptions must accurately represent the content included in the digital download or course curriculum.
            </li>
          </ul>
        </section>

        {/* 3. Product Listing Standards & Quality Framework */}
        <section className="space-y-4 pt-6 border-t-2 border-ink">
          <h2 className="text-xl font-extrabold text-ink">3. Product Standards: Most Promising vs. Conditional Formats</h2>
          <p className="text-sm text-ink/90 leading-relaxed">
            To ensure high customer satisfaction and minimal dispute rates, all marketplace listings must comply with the following category criteria:
          </p>

          <div className="space-y-4">
            <div className="border-2 border-ink bg-paper-alt p-4">
              <h3 className="text-sm font-black text-emerald-700 uppercase tracking-wider flex items-center gap-2">
                <span>🌟 Most Promising Formats</span>
              </h3>
              <div className="mt-3 space-y-3 text-xs text-ink/90 leading-relaxed">
                <div>
                  <strong>• Niche software and automation:</strong> Small tools, bots, and scripts can be valuable when they remove repetitive work: lead follow-up, reporting, community moderation, or data cleanup. They’re strongest when built for a specific customer type, not advertised as generic “AI automation.” Buyers also expect setup help, updates, and reliable support.
                </div>
                <div>
                  <strong>• Practical business systems:</strong> Notion or Airtable workflows, spreadsheets, and calculators are useful when they’re ready to use and tailored to a real workflow, such as client onboarding for freelancers, inventory for small shops, or budgeting for a particular profession. Generic templates are easy to copy and hard to differentiate.
                </div>
                <div>
                  <strong>• Focused learning products:</strong> Short courses, playbooks, and challenges can work well when they promise a concrete, achievable result for a defined audience. “Get your first freelance client” is clearer than “freelancing basics.” Credibility and examples matter; avoid implying guaranteed income.
                </div>
                <div>
                  <strong>• Creator assets:</strong> Editing presets, design kits, sound packs, and social content packs are useful to creators who publish regularly. The best packs are organized, compatible with named tools, and targeted to a style or niche. Broad, generic bundles face a lot of competition.
                </div>
                <div>
                  <strong>• Cohorts and coaching:</strong> These can deliver high value because buyers get feedback and accountability, not just files. They require the creator’s time, so they’re less scalable, but can be a good first product for someone with real expertise and an existing audience.
                </div>
              </div>
            </div>

            <div className="border-2 border-ink bg-paper-alt p-4">
              <h3 className="text-sm font-black text-amber-700 uppercase tracking-wider flex items-center gap-2">
                <span>⚠️ More Conditional Formats (Requirements & Disclaimers)</span>
              </h3>
              <div className="mt-3 space-y-3 text-xs text-ink/90 leading-relaxed">
                <div>
                  <strong>• Software license keys:</strong> Useful when the product is original, maintained, and has clear licensing and support. Reselling third-party keys can raise authorization and trust issues and is strictly forbidden.
                </div>
                <div>
                  <strong>• Paid web-app access / SaaS:</strong> Useful for recurring problems, but harder to launch and support than a downloadable product. It needs ongoing reliability, billing, and customer service. Sellers must provide reliable uptime and support channels.
                </div>
                <div>
                  <strong>• Prompt packs and custom GPT-style workflows:</strong> Useful when they reliably improve a specific task and include examples and instructions. Generic prompt collections are easy to reproduce and usually weak on their own. Listings must include verified samples and parameter settings.
                </div>
                <div>
                  <strong>• GST or invoice calculators:</strong> Potentially useful, but tax rules vary and change. They need careful localization, maintenance, and clear limitations; users should verify important calculations. Listings must state applicable tax years and feature prominent professional verification disclaimers.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Community Standards */}
        <section className="space-y-3 pt-6 border-t-2 border-ink">
          <h2 className="text-xl font-extrabold text-ink">4. Community Access & Integration Rules</h2>
          <p className="text-sm text-ink/90 leading-relaxed">
            For channels and communities using automated Discord or Telegram integrations:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
            <li>
              <strong>Single-Use Links:</strong> Telegram invite links and Discord role assignments are generated exclusively for the purchasing member account and cannot be transferred or resold.
            </li>
            <li>
              <strong>Automated Moderation:</strong> Channel owners maintain full rights to enforce community server rules within their integrated Discord or Telegram groups.
            </li>
          </ul>
        </section>

        {/* 5. Contact */}
        <section className="pt-6 border-t-2 border-ink flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted">
            Have questions about a purchase or store policy?
          </div>
          <a
            href="mailto:support@ailexity.market"
            className="border-2 border-ink bg-accent px-5 py-2 text-xs font-bold text-accent-contrast hover:bg-accent-hover shadow-[2px_2px_0_0_var(--ink)]"
          >
            Contact Support &rarr;
          </a>
        </section>
      </div>
    </main>
  );
}
