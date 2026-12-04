"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getVideoEmbedInfo } from "@/lib/video";
import { getProductTypeMeta } from "@/lib/product-types";

type CourseModule = {
  title: string;
  videoUrl?: string;
  url?: string;
  video?: string;
  link?: string;
};

type PurchaseData = {
  id: string;
  product: {
    id: string;
    title: string;
    description: string;
    type: string;
    imageUrl: string | null;
    fileUrl: string | null;
    audioUrl: string | null;
    courseContent?: string | null;
    duration?: string | null;
    pages?: number | null;
    seller: { name: string };
  };
  createdAt: string;
};

export default function LibraryViewerPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [purchase, setPurchase] = useState<PurchaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeVideoUrl, setActiveVideoUrl] = useState<string>("");
  const [activeVideoTitle, setActiveVideoTitle] = useState<string>("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    
    if (user && params.id) {
      fetch(`/api/owned/${params.id}`)
        .then((res) => {
          if (!res.ok) throw new Error("Purchase not found or unauthorized");
          return res.json();
        })
        .then((data: PurchaseData) => {
          setPurchase(data);
          if (data.product?.courseContent) {
            try {
              const raw = typeof data.product.courseContent === "string" ? JSON.parse(data.product.courseContent) : data.product.courseContent;
              if (Array.isArray(raw) && raw.length > 0) {
                const firstModule = raw[0];
                const firstUrl = firstModule.videoUrl || firstModule.url || firstModule.video || firstModule.link || "";
                if (firstUrl) {
                  setActiveVideoUrl(firstUrl);
                  setActiveVideoTitle(firstModule.title || "Lesson 1");
                }
              }
            } catch {}
          }
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, params.id, router]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  if (error || !purchase) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="border-2 border-danger bg-danger-contrast p-6 text-danger shadow-[4px_4px_0_0_var(--ink)]">
          <h2 className="text-xl font-black">Error loading content</h2>
          <p className="mt-2 text-sm font-bold">{error || "The content could not be found."}</p>
          <Link href="/library" className="press mt-6 inline-block border-2 border-ink bg-accent px-6 py-2.5 font-extrabold text-accent-contrast">
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  const { product } = purchase;
  const typeMeta = getProductTypeMeta(product.type);

  // Parse course content modules if available
  let courseModules: CourseModule[] = [];
  if (product.courseContent) {
    try {
      const raw = typeof product.courseContent === "string" ? JSON.parse(product.courseContent) : product.courseContent;
      if (Array.isArray(raw)) courseModules = raw;
    } catch {}
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 text-ink">
      <Link href="/library" className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)] mb-6 transition-all">
        ← Back to Library
      </Link>
      
      <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
        {/* Main Content Area */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b-2 border-ink pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="border-2 border-ink bg-accent px-2.5 py-0.5 text-xs font-black text-accent-contrast uppercase shadow-[2px_2px_0_0_var(--ink)] flex items-center gap-1">
                  <span>{typeMeta.icon}</span>
                  <span>{typeMeta.label}</span>
                </span>
                <span className="text-xs font-bold text-muted border border-ink/20 px-2 py-0.5 bg-paper">
                  {typeMeta.category}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-ink mt-3 leading-tight">
                {product.title}
              </h1>
              <p className="text-sm text-muted mt-1 font-bold">by {product.seller.name}</p>
            </div>
          </div>

          {/* Player / Content Viewer */}
          <div className="w-full border-2 border-ink bg-paper shadow-[6px_6px_0_0_var(--ink)] p-4">
            {/* Case 1: Course Video Curriculum */}
            {product.type === "course" || product.type === "mini_course" || courseModules.length > 0 ? (
              <div className="space-y-4">
                {/* Main Video Viewport */}
                {activeVideoUrl ? (
                  (() => {
                    const { isDirect, embedUrl } = getVideoEmbedInfo(activeVideoUrl);
                    return (
                      <div className="border-2 border-ink bg-black p-2 shadow-[4px_4px_0_0_var(--ink)]">
                        <div className="flex items-center justify-between text-xs font-bold text-paper mb-2 px-2">
                          <span className="text-accent truncate">Now Playing: {activeVideoTitle || "Lecture Video"}</span>
                          <a
                            href={activeVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-paper/80 hover:text-accent underline text-[11px] font-bold shrink-0 ml-2"
                          >
                            Open External Link ↗
                          </a>
                        </div>

                        {isDirect ? (
                          <video
                            key={activeVideoUrl}
                            controls
                            playsInline
                            preload="metadata"
                            className="w-full aspect-video border border-paper/20 bg-black"
                          >
                            <source src={embedUrl} type="video/mp4" />
                            <source src={embedUrl} type="video/webm" />
                            <source src={embedUrl} />
                            Your browser does not support HTML5 video player.
                          </video>
                        ) : (
                          <div className="relative aspect-video w-full overflow-hidden border border-paper/20 bg-black">
                            <iframe
                              key={embedUrl}
                              src={embedUrl}
                              className="h-full w-full border-none"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div className="border-2 border-ink bg-paper-alt p-8 text-center text-sm font-bold text-ink">
                    Select a video lecture below to start watching.
                  </div>
                )}

                {/* Playlist / Module List */}
                <div className="mt-6 border-t-2 border-ink pt-4">
                  <h3 className="text-sm font-black text-ink uppercase tracking-wider mb-3">
                    Course Video Lectures ({courseModules.length})
                  </h3>
                  <div className="space-y-2.5">
                    {courseModules.map((module, idx) => {
                      const modUrl = module.videoUrl || module.url || module.video || module.link || "";
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (modUrl) {
                              setActiveVideoUrl(modUrl);
                              setActiveVideoTitle(module.title || `Lesson ${idx + 1}`);
                            }
                          }}
                          className={`flex items-center justify-between gap-3 border-2 border-ink p-3.5 cursor-pointer transition-all ${
                            activeVideoUrl === modUrl
                              ? "bg-accent/20 border-accent shadow-[3px_3px_0_0_var(--accent)]"
                              : "bg-paper hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-accent font-black text-xs text-accent-contrast">
                              {idx + 1}
                            </span>
                            <p className="font-bold text-sm text-ink truncate">{module.title || `Lesson ${idx + 1}`}</p>
                          </div>
                          <button className="shrink-0 border-2 border-ink bg-paper px-3 py-1 text-xs font-bold text-ink hover:bg-accent hover:text-accent-contrast transition-colors">
                            {activeVideoUrl === modUrl ? "▶ Playing" : "Play Lecture"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : product.fileUrl ? (
              /* Case 2: Ebook PDF or Download File / Access Link */
              (() => {
                const url = product.fileUrl;
                const isPdf =
                  url.startsWith("data:application/pdf") ||
                  url.split("?")[0].toLowerCase().endsWith(".pdf");
                if (isPdf) {
                  return (
                    <iframe
                      src={url}
                      className="w-full border-2 border-ink"
                      style={{ height: "80vh", minHeight: 500 }}
                      title={product.title}
                    />
                  );
                }
                return (
                  <div className="flex flex-col items-center justify-center p-12 text-center gap-4 border-2 border-ink bg-paper-alt">
                    <div className="flex h-16 w-16 items-center justify-center border-2 border-ink bg-accent text-accent-contrast font-black text-3xl shadow-[3px_3px_0_0_var(--ink)]">
                      {typeMeta.icon}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-ink text-xl">{typeMeta.label} Ready</h3>
                      <p className="mt-1 text-xs text-muted font-medium max-w-md">
                        {product.type === "coaching"
                          ? "Click below to open your booking / calendar link and schedule your session."
                          : product.type === "system"
                          ? "Click below to duplicate the Notion/Airtable workspace to your account."
                          : product.type === "spreadsheet" || product.type === "business_calculator" || product.type === "tax_calculator"
                          ? "Click below to access or download your spreadsheet model."
                          : product.type === "saas"
                          ? "Click below to access the web application portal."
                          : "Click below to access or download your purchased deliverables."}
                      </p>
                    </div>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press border-2 border-ink bg-accent px-8 py-3.5 text-sm font-extrabold text-accent-contrast shadow-[4px_4px_0_0_var(--ink)] flex items-center gap-2 mt-2"
                    >
                      <span>
                        {product.type === "coaching"
                          ? "📅 Open Scheduling Link"
                          : product.type === "system"
                          ? "🗂️ Duplicate Workspace"
                          : product.type === "saas"
                          ? "💻 Launch Web App"
                          : "📥 Open / Download Files"}
                      </span>
                      <span>&rarr;</span>
                    </a>
                  </div>
                );
              })()
            ) : (
              /* Case 3: No file provided */
              <div className="flex items-center justify-center py-20 text-muted font-bold text-sm">
                No content file has been provided for this product.
              </div>
            )}
          </div>
        </div>

        {/* Sidebar / Audio & Product Information */}
        <div className="flex flex-col gap-6">
          {product.audioUrl && (
            <div className="border-2 border-ink bg-accent/15 p-6 shadow-[4px_4px_0_0_var(--ink)]">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-accent text-accent-contrast font-bold text-lg">
                  🎧
                </div>
                <div>
                  <h3 className="font-extrabold text-ink">Audio Version Available</h3>
                  <p className="text-xs text-muted font-bold">Listen on the go</p>
                </div>
              </div>
              <audio 
                controls 
                src={product.audioUrl} 
                className="w-full border-2 border-ink rounded-none bg-paper"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
            <h3 className="font-extrabold text-ink text-lg mb-3">About this {product.type}</h3>
            <p className="text-sm text-ink/90 leading-relaxed font-medium whitespace-pre-wrap">
              {product.description}
            </p>
            <div className="mt-6 border-t-2 border-ink/15 pt-4 space-y-1">
              <p className="text-xs font-bold text-muted">
                Purchased on: {new Date(purchase.createdAt).toLocaleDateString()}
              </p>
              <p className="text-xs font-mono font-bold text-muted">
                Receipt ID: {purchase.id.slice(-6).toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
