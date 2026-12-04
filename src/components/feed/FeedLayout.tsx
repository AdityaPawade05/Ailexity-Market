"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function FeedLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  function isActive(path: string) {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  }

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
      {/* Left Sidebar */}
      <aside className="hidden w-56 shrink-0 lg:block">
        <nav className="sticky top-24 space-y-1">
          <Link
            href="/"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-bold transition-all ${
              isActive("/")
                ? "border-accent bg-paper-alt text-ink"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-blue-200 bg-blue-100/80 text-blue-600 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            Home
          </Link>
          <Link
            href="/products"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-medium transition-all ${
              isActive("/products")
                ? "border-accent bg-paper-alt text-ink font-bold"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-amber-200 bg-amber-100/80 text-amber-600 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            Discover
          </Link>
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-medium transition-all ${
              isActive("/dashboard")
                ? "border-accent bg-paper-alt text-ink font-bold"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-emerald-200 bg-emerald-100/80 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            My Products
          </Link>
          <Link
            href="/dashboard/new"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-medium transition-all ${
              isActive("/dashboard/new")
                ? "border-accent bg-paper-alt text-ink font-bold"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-purple-200 bg-purple-100/80 text-purple-600 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            Start a Business / Product
          </Link>
          <Link
            href="/channel/new"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-medium transition-all ${
              isActive("/channel/new")
                ? "border-accent bg-paper-alt text-ink font-bold"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-sky-200 bg-sky-100/80 text-sky-600 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            Create Community
          </Link>
          <Link
            href="/library"
            className={`flex items-center gap-3 border-l-4 px-4 py-3 font-medium transition-all ${
              isActive("/library")
                ? "border-accent bg-paper-alt text-ink font-bold"
                : "border-transparent text-muted hover:bg-paper-alt hover:text-ink"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center border border-rose-200 bg-rose-100/80 text-rose-600 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400 transition-transform group-hover:scale-105">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            My Library
          </Link>
          <Link
            href="/dashboard/new"
            className="mt-4 flex items-center justify-center gap-2 border-2 border-dashed border-accent px-4 py-3 font-bold text-accent transition-colors hover:bg-paper-alt"
          >
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Create Product
          </Link>
          <div className="mt-6 border-t-2 border-ink pt-4">
            <p className="px-4 text-xs font-bold uppercase tracking-wider text-muted">
              Resources
            </p>
            <Link
              href="/products?type=ebook"
              className="mt-2 flex items-center gap-3 px-4 py-2 text-sm text-muted hover:bg-paper-alt hover:text-ink"
            >
              <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Ebooks
            </Link>
            <Link
              href="/products?type=course"
              className="flex items-center gap-3 px-4 py-2 text-sm text-muted hover:bg-paper-alt hover:text-ink"
            >
              <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Courses
            </Link>
          </div>
        </nav>
      </aside>

      {/* Center - Feed */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
