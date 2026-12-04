"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { getArticleById, ARTICLES } from "@/data/articles";

export default function ArticleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const articleId = String(params.id || "");
  const article = getArticleById(articleId);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="border-2 border-ink bg-paper p-8 text-center shadow-[4px_4px_0_0_var(--ink)]">
          <h1 className="text-2xl font-black text-ink">Article Not Found</h1>
          <p className="mt-2 text-sm text-muted">The article you are looking for does not exist or has been moved.</p>
          <Link
            href="/"
            className="mt-6 inline-block border-2 border-ink bg-accent px-6 py-2.5 font-bold text-accent-contrast hover:bg-accent-hover transition-colors"
          >
            &larr; Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const relatedArticles = ARTICLES.filter((a) => a.id !== article.id).slice(0, 2);

  function handleShare() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 border-2 border-ink bg-paper px-4 py-2 text-sm font-bold text-ink hover:bg-paper-alt shadow-[3px_3px_0_0_var(--ink)] active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          &larr; Back
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setBookmarked(!bookmarked)}
            className={`border-2 border-ink px-3 py-1.5 text-xs font-bold transition-all shadow-[2px_2px_0_0_var(--ink)] ${
              bookmarked ? "bg-accent text-accent-contrast" : "bg-paper text-ink hover:bg-paper-alt"
            }`}
          >
            {bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
          </button>
          <button
            onClick={handleShare}
            className="border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)] transition-all"
          >
            {copied ? "✓ Link Copied!" : "🔗 Share"}
          </button>
        </div>
      </div>

      {/* Main Article Container */}
      <article className="border-2 border-ink bg-paper p-6 sm:p-10 shadow-[6px_6px_0_0_var(--ink)]">
        {/* Article Header Metadata */}
        <div className="flex flex-wrap items-center gap-3 mb-4 border-b border-ink/15 pb-4">
          <span className="border-2 border-ink bg-accent px-3 py-1 text-xs font-black uppercase text-accent-contrast shadow-[2px_2px_0_0_var(--ink)]">
            {article.category}
          </span>
          <span className="text-xs font-semibold text-muted">
            {article.readTime}
          </span>
          <span className="text-xs text-muted">·</span>
          <span className="text-xs font-semibold text-muted">
            Published {article.date}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-ink leading-tight tracking-tight mb-4">
          {article.title}
        </h1>

        {/* Summary Lead Box */}
        <div className="border-l-4 border-accent bg-paper-alt/60 p-4 mb-8">
          <p className="text-base font-semibold text-ink leading-relaxed">
            {article.summary}
          </p>
        </div>

        {/* Author Card */}
        <div className="flex items-center gap-3.5 mb-8 p-3 border-2 border-ink bg-paper-alt shadow-[3px_3px_0_0_var(--ink)]">
          <div className="flex h-11 w-11 items-center justify-center border-2 border-ink bg-accent font-black text-lg text-accent-contrast">
            {article.author.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-ink text-sm leading-tight">{article.author}</p>
            <p className="text-xs text-muted leading-tight mt-0.5">{article.authorRole}</p>
          </div>
        </div>

        {/* Body Content */}
        <div className="space-y-6 text-base text-ink leading-relaxed font-normal">
          {article.content.map((paragraph, index) => {
            const isSectionHeading =
              paragraph.startsWith("1.") ||
              paragraph.startsWith("2.") ||
              paragraph.startsWith("3.") ||
              paragraph.startsWith("4.") ||
              paragraph.startsWith("5.");

            if (isSectionHeading) {
              const parts = paragraph.split(":");
              return (
                <div key={index} className="mt-6 border-2 border-ink bg-paper-alt p-4 shadow-[3px_3px_0_0_var(--ink)]">
                  <h3 className="font-extrabold text-ink text-lg mb-1">
                    {parts[0]}
                  </h3>
                  {parts[1] && (
                    <p className="text-sm text-ink/90 font-medium leading-relaxed">
                      {parts.slice(1).join(":")}
                    </p>
                  )}
                </div>
              );
            }

            return (
              <p key={index} className="text-ink/95 leading-relaxed">
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* Article Footer & Action */}
        <div className="mt-10 border-t-2 border-ink pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted">
            Published in <span className="font-bold text-ink">Ailexity Market Creator Guides</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="border-2 border-ink bg-accent px-5 py-2 text-xs font-bold text-accent-contrast hover:bg-accent-hover transition-colors shadow-[2px_2px_0_0_var(--ink)]"
            >
              Share Article
            </button>
          </div>
        </div>
      </article>

      {/* Related Articles Section */}
      <div className="border-2 border-ink bg-ink p-6 text-paper shadow-[6px_6px_0_0_var(--accent)]">
        <h3 className="text-lg font-extrabold text-paper uppercase tracking-wider mb-4 pb-2 border-b border-paper/20">
          More Related Articles
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {relatedArticles.map((rel) => (
            <Link
              key={rel.id}
              href={`/blog/${rel.id}`}
              className="group border border-paper/20 bg-paper/5 p-4 transition-all hover:border-accent hover:bg-paper/10"
            >
              <span className={`inline-block border px-2 py-0.5 text-[10px] font-bold tracking-wider mb-2 ${rel.categoryColor}`}>
                {rel.category}
              </span>
              <h4 className="font-bold text-paper text-sm line-clamp-2 group-hover:text-accent transition-colors">
                {rel.title}
              </h4>
              <p className="mt-1 text-xs text-paper/60 line-clamp-2">
                {rel.summary}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-accent font-bold pt-2 border-t border-paper/10">
                <span>Read Article</span>
                <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
