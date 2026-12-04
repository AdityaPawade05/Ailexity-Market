"use client";

import Link from "next/link";
import { useState } from "react";

export function LandingPage() {
  const [activeTab, setActiveTab] = useState<"ebooks" | "courses" | "communities">("ebooks");

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-accent selection:text-accent-contrast">
      {/* ─── 1. HERO SECTION ─── */}
      <section className="relative overflow-hidden border-b-2 border-ink bg-paper px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-6xl">
          {/* Announcement Pill */}
          <div className="mb-6 flex justify-center">
            <div className="inline-flex items-center gap-2 border-2 border-ink bg-paper-alt px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider shadow-[3px_3px_0_0_var(--ink)]">
              <span className="h-2.5 w-2.5 rounded-full bg-success animate-pulse" />
              <span>The Next-Gen Digital Marketplace & Creator Platform</span>
            </div>
          </div>

          {/* Hero Headline */}
          <div className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-6xl md:text-7xl leading-[1.1]">
              Sell Digital Goods, Build{" "}
              <span className="inline-block bg-ink px-3 py-1 text-paper shadow-[6px_6px_0_0_var(--accent)] transform -rotate-1">
                Communities
              </span>{" "}
              & Scale Faster.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-xl text-muted leading-relaxed font-medium">
              Ailexity Market empowers creators, educators, and entrepreneurs to sell ebooks, host online courses, manage paid Discord & Telegram communities, and share content in one unified platform.
            </p>

            {/* CTAs */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="press w-full sm:w-auto border-2 border-ink bg-accent px-8 py-4 text-base font-extrabold text-accent-contrast transition-all"
              >
                Start Selling For Free &rarr;
              </Link>
              <Link
                href="/products"
                className="press w-full sm:w-auto border-2 border-ink bg-paper px-8 py-4 text-base font-extrabold text-ink transition-all"
              >
                Browse Marketplace 🔍
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto text-sm font-bold text-muted hover:text-ink transition-colors py-2"
              >
                Already a member? <span className="text-accent underline font-extrabold">Log In</span>
              </Link>
            </div>

            {/* Trust badge */}
            <p className="mt-6 text-xs font-bold text-muted uppercase tracking-widest">
              ⚡ Instant Setup · Zero Upfront Monthly Fees · Secure Payouts
            </p>
          </div>

          {/* Hero Live Preview Card Stack */}
          <div className="mt-16 sm:mt-20">
            <div className="mx-auto max-w-4xl border-2 border-ink bg-ink p-4 sm:p-6 shadow-[8px_8px_0_0_var(--accent)] text-paper">
              {/* Interactive Header Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-danger inline-block" />
                  <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" />
                  <span className="h-3 w-3 rounded-full bg-success inline-block" />
                  <span className="ml-2 text-xs font-bold text-paper/70 font-mono">ailexity-market.com/discover</span>
                </div>
                <div className="flex gap-2">
                  {(["ebooks", "courses", "communities"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={`border px-3 py-1 text-xs font-bold uppercase transition-all ${
                        activeTab === t
                          ? "border-accent bg-accent text-accent-contrast"
                          : "border-paper/20 bg-paper/5 text-paper/70 hover:bg-paper/15"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content Display */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeTab === "ebooks" && (
                  <>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-amber-500/20 text-amber-400 border-amber-500/40 px-2 py-0.5 text-[10px] font-bold">EBOOK</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">100 Career Guide Playbook</h4>
                      <p className="mt-1 text-xs text-paper/60">Navigate your career with confidence & high-paying skills.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$100.00</span>
                        <span className="text-paper/80">482 Sales</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-amber-500/20 text-amber-400 border-amber-500/40 px-2 py-0.5 text-[10px] font-bold">EBOOK</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">Stock Market Basics to Pro</h4>
                      <p className="mt-1 text-xs text-paper/60">Zero-to-hero roadmap for options & equity investments.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$10.00</span>
                        <span className="text-paper/80">1,240 Sales</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-amber-500/20 text-amber-400 border-amber-500/40 px-2 py-0.5 text-[10px] font-bold">EBOOK</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">AI Prompting Bible 2026</h4>
                      <p className="mt-1 text-xs text-paper/60">500+ battle-tested prompts for coding & marketing.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$29.00</span>
                        <span className="text-paper/80">890 Sales</span>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "courses" && (
                  <>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-sky-500/20 text-sky-400 border-sky-500/40 px-2 py-0.5 text-[10px] font-bold">COURSE</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">Fullstack Next.js 15 Masterclass</h4>
                      <p className="mt-1 text-xs text-paper/60">24 video lessons, source code, and project files.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$149.00</span>
                        <span className="text-paper/80">610 Students</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-sky-500/20 text-sky-400 border-sky-500/40 px-2 py-0.5 text-[10px] font-bold">COURSE</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">Creator Monetization Blueprint</h4>
                      <p className="mt-1 text-xs text-paper/60">How to launch digital products and scale to $10k/mo.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$79.00</span>
                        <span className="text-paper/80">930 Students</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-sky-500/20 text-sky-400 border-sky-500/40 px-2 py-0.5 text-[10px] font-bold">COURSE</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">SaaS Architecture & Scale</h4>
                      <p className="mt-1 text-xs text-paper/60">Building production-grade web applications from scratch.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$199.00</span>
                        <span className="text-paper/80">420 Students</span>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "communities" && (
                  <>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-purple-500/20 text-purple-400 border-purple-500/40 px-2 py-0.5 text-[10px] font-bold">COMMUNITY</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">VIP Trading Signals Group</h4>
                      <p className="mt-1 text-xs text-paper/60">Automated Telegram & Discord role integration.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$49/mo</span>
                        <span className="text-paper/80">1,450 Members</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-purple-500/20 text-purple-400 border-purple-500/40 px-2 py-0.5 text-[10px] font-bold">COMMUNITY</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">Indie Founders Inner Circle</h4>
                      <p className="mt-1 text-xs text-paper/60">Weekly feedback, roast sessions, and co-founder networking.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$19/mo</span>
                        <span className="text-paper/80">820 Members</span>
                      </div>
                    </div>
                    <div className="border border-paper/20 bg-paper/10 p-4">
                      <span className="border bg-purple-500/20 text-purple-400 border-purple-500/40 px-2 py-0.5 text-[10px] font-bold">COMMUNITY</span>
                      <h4 className="mt-2 font-bold text-sm text-paper">AI Innovators Collective</h4>
                      <p className="mt-1 text-xs text-paper/60">Private Discord channels for prompt engineers & builders.</p>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        <span className="text-accent">$29/mo</span>
                        <span className="text-paper/80">2,100 Members</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. STATS TICKER GRID ─── */}
      <section className="border-b-2 border-ink bg-paper-alt px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="border-2 border-ink bg-paper p-6 text-center shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-3xl sm:text-4xl font-black text-ink">$450,000+</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">Creator Revenue Earned</p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 text-center shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-3xl sm:text-4xl font-black text-ink">14,200+</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">Active Buyers & Students</p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 text-center shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-3xl sm:text-4xl font-black text-ink">3,800+</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">Digital Goods Sold</p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 text-center shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-3xl sm:text-4xl font-black text-ink">99.9%</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">Instant Delivery Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. CORE FEATURES GRID ─── */}
      <section className="border-b-2 border-ink bg-paper px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-3xl mx-auto">
            <span className="border-2 border-ink bg-accent/20 px-3 py-1 text-xs font-extrabold uppercase text-ink tracking-wider">
              Everything Creators Need
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-ink sm:text-5xl tracking-tight">
              One Unified Ecosystem for Digital Monetization
            </h2>
            <p className="mt-3 text-base text-muted font-medium">
              No need to piece together separate store builders, community tools, and payment gateways.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                📚
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">Ebooks & Downloads</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Sell PDFs, templates, software, design kits, and guides with automated delivery and instant download links upon checkout.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                🎓
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">Online Video Courses</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Host multi-module video courses with video attachments, curriculum navigation, student comments, and completion tracking.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                👥
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">Community Integrations</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Automatically grant Discord roles or send single-use Telegram invite links to paid subscribers seamlessly.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                ⚡
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">Social Feed & Community</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Share updates, build your follower base, post articles, get likes, comments, and connect directly with your audience.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                📈
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">Business Analytics</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Track total sales volume, conversion rates, invoice history, wallet balances, and payout history in real time.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[8px_8px_0_0_var(--accent)] transition-all">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-accent text-2xl font-black text-accent-contrast">
                🤖
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink">AI Selling Assistant</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Get AI assistance for course outline generation, product copy, pricing recommendations, and marketing strategies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. HOW IT WORKS ─── */}
      <section className="border-b-2 border-ink bg-paper-alt px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="border-2 border-ink bg-ink px-3 py-1 text-xs font-extrabold uppercase text-paper tracking-wider">
              Simple 3-Step Process
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-ink sm:text-4xl">
              From Idea to First Sale in Minutes
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)] relative">
              <span className="border-2 border-ink bg-accent text-accent-contrast px-3 py-1 font-black text-sm uppercase">
                Step 01
              </span>
              <h4 className="mt-4 text-lg font-bold text-ink">Create Your Store Profile</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Sign up in seconds, customize your store URL, avatar, and bio to match your brand identity.
              </p>
            </div>

            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)] relative">
              <span className="border-2 border-ink bg-accent text-accent-contrast px-3 py-1 font-black text-sm uppercase">
                Step 02
              </span>
              <h4 className="mt-4 text-lg font-bold text-ink">Upload Products or Communities</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Add your PDF ebooks, course videos, or connect Discord/Telegram for automated membership access.
              </p>
            </div>

            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)] relative">
              <span className="border-2 border-ink bg-accent text-accent-contrast px-3 py-1 font-black text-sm uppercase">
                Step 03
              </span>
              <h4 className="mt-4 text-lg font-bold text-ink">Share & Earn Instantly</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Share your store link on social media or in your feed, collect payments, and track revenue seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. HIGH-CONVERTING BOTTOM CTA BANNER ─── */}
      <section className="bg-ink px-4 py-20 text-paper sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <span className="border border-accent bg-accent/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
            Start Your Digital Journey Today
          </span>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl text-paper leading-tight">
            Ready to Build Your Digital Empire on Ailexity Market?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-paper/70 font-medium">
            Join thousands of top creators selling ebooks, courses, and communities with zero friction.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="press border-2 border-accent bg-accent px-8 py-4 text-base font-extrabold text-accent-contrast hover:bg-accent-hover transition-all w-full sm:w-auto"
            >
              Create Free Account &rarr;
            </Link>
            <Link
              href="/login"
              className="press border-2 border-paper bg-paper px-8 py-4 text-base font-extrabold text-ink transition-all w-full sm:w-auto"
            >
              Log In To Your Store
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 6. FOOTER WITH POLICIES & LEGAL LINKS ─── */}
      <footer className="border-t-2 border-ink bg-paper px-4 py-12 text-ink sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center border-2 border-ink bg-accent font-black text-xs text-accent-contrast shadow-[2px_2px_0_0_var(--ink)]">
                  A
                </span>
                <span className="font-extrabold text-base text-ink tracking-tight">AILEXITY MARKET</span>
              </div>
              <p className="mt-3 text-xs text-muted leading-relaxed">
                The all-in-one digital marketplace for creators, educators, and sellers of ebooks, courses, and communities.
              </p>
            </div>

            {/* Marketplace */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Marketplace</h4>
              <ul className="space-y-2 text-xs font-semibold text-muted">
                <li><Link href="/products" className="hover:text-accent transition-colors">Discover Goods</Link></li>
                <li><Link href="/products?type=ebook" className="hover:text-accent transition-colors">Digital Ebooks</Link></li>
                <li><Link href="/products?type=course" className="hover:text-accent transition-colors">Online Courses</Link></li>
                <li><Link href="/blog" className="hover:text-accent transition-colors">Articles & Guides</Link></li>
              </ul>
            </div>

            {/* Creators */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Creators</h4>
              <ul className="space-y-2 text-xs font-semibold text-muted">
                <li><Link href="/register" className="hover:text-accent transition-colors">Start Selling</Link></li>
                <li><Link href="/login" className="hover:text-accent transition-colors">Log In</Link></li>
                <li><Link href="/channel/new" className="hover:text-accent transition-colors">Start Community</Link></li>
                <li><Link href="/dashboard" className="hover:text-accent transition-colors">Seller Dashboard</Link></li>
              </ul>
            </div>

            {/* Legal & Policies */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Policies & Legal</h4>
              <ul className="space-y-2 text-xs font-semibold text-muted">
                <li><Link href="/terms" className="hover:text-accent transition-colors font-bold text-ink">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-accent transition-colors font-bold text-ink">Privacy Policy</Link></li>
                <li><Link href="/policies" className="hover:text-accent transition-colors font-bold text-ink">Platform & Refund Policy</Link></li>
                <li><a href="mailto:support@ailexity.market" className="hover:text-accent transition-colors">Contact Support</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t-2 border-ink/15 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted gap-4">
            <p>© {new Date().getFullYear()} Ailexity Market. All rights reserved.</p>
            <div className="flex gap-4 font-bold text-ink">
              <Link href="/terms" className="hover:text-accent">Terms</Link>
              <Link href="/privacy" className="hover:text-accent">Privacy</Link>
              <Link href="/policies" className="hover:text-accent">Policies</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
