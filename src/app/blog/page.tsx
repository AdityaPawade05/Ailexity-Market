"use client";

import { useState } from "react";
import Link from "next/link";
import { ARTICLES } from "@/data/articles";

export default function BlogIndexPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = ["ALL", ...Array.from(new Set(ARTICLES.map((a) => a.category)))];

  const filteredArticles =
    selectedCategory === "ALL"
      ? ARTICLES
      : ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header Banner */}
      <div className="border-2 border-ink bg-ink p-6 sm:p-8 text-paper shadow-[6px_6px_0_0_var(--accent)]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="border border-accent bg-accent/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-accent">
              Creator Hub
            </span>
            <span className="text-xs text-paper/60">· Knowledge & Insights</span>
          </div>
          <Link
            href="/"
            className="text-xs font-bold text-accent hover:text-white transition-colors"
          >
            ← Back to Feed
          </Link>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-paper">
          Articles & Seller Guides
        </h1>
        <p className="mt-2 text-sm text-paper/70 max-w-2xl">
          Actionable strategies, monetization playbooks, marketing tactics, and AI workflows for creators and sellers on Ailexity Market.
        </p>

        {/* Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-paper/15">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`border-2 border-paper px-3.5 py-1.5 text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? "bg-accent text-accent-contrast border-accent shadow-[2px_2px_0_0_#ffffff]"
                  : "bg-transparent text-paper hover:bg-paper/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredArticles.map((article) => (
          <Link
            key={article.id}
            href={`/blog/${article.id}`}
            className="group flex flex-col justify-between border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)] hover:shadow-[6px_6px_0_0_var(--accent)] transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`border px-2 py-0.5 text-xs font-bold tracking-wider ${article.categoryColor.replace("text-", "text-ink ").replace("border-", "border-ink ")} bg-accent/10`}>
                  {article.category}
                </span>
                <span className="text-xs text-muted">{article.readTime}</span>
              </div>

              <h2 className="text-xl font-bold text-ink group-hover:text-accent transition-colors leading-snug">
                {article.title}
              </h2>

              <p className="mt-2 text-sm text-muted line-clamp-3 leading-relaxed">
                {article.summary}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-ink/15 flex items-center justify-between text-xs font-semibold">
              <span className="text-muted">By {article.author}</span>
              <span className="text-accent font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                Read Full Article &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
