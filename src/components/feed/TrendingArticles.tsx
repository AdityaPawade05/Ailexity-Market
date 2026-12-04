"use client";

import Link from "next/link";
import { ARTICLES } from "@/data/articles";

export function TrendingArticles() {
  const sidebarArticles = ARTICLES.slice(0, 3);

  return (
    <div className="border-2 border-ink bg-ink p-4 text-paper shadow-[4px_4px_0_0_var(--accent)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-paper/15 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center border border-accent bg-accent/20 text-[10px] font-black text-accent">
            ★
          </div>
          <h3 className="text-xs font-extrabold uppercase tracking-wide text-paper">
            Featured Guides
          </h3>
        </div>
        <Link
          href="/blog"
          className="text-xs font-bold text-accent transition-colors hover:text-white hover:underline"
        >
          See All &rarr;
        </Link>
      </div>

      {/* Articles List */}
      <div className="mt-3 space-y-2">
        {sidebarArticles.map((article) => (
          <Link
            key={article.id}
            href={`/blog/${article.id}`}
            className="group block border border-paper/15 bg-paper/5 p-2.5 transition-all hover:border-accent hover:bg-paper/10"
          >
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className={`border px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${article.categoryColor}`}>
                {article.category}
              </span>
              <span className="text-[10px] text-paper/60">{article.readTime}</span>
            </div>
            <h4 className="line-clamp-2 text-xs font-bold leading-snug text-paper transition-colors group-hover:text-accent">
              {article.title}
            </h4>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-paper/50">
              <span>{article.author}</span>
              <span className="font-semibold text-accent transition-transform group-hover:translate-x-0.5">
                Read &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer Link */}
      <Link
        href="/blog"
        className="mt-3 block border border-paper/20 bg-paper/10 py-1.5 text-center text-xs font-bold text-paper transition-colors hover:border-accent hover:bg-accent hover:text-accent-contrast"
      >
        Explore All Guides
      </Link>
    </div>
  );
}
