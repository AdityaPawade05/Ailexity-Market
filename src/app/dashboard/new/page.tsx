"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { uploadFile } from "@/lib/upload";
import {
  PRODUCT_CATEGORIES,
  UNIQUE_PRODUCT_TYPE_OPTIONS,
  getProductTypeMeta,
  getCategoryMeta,
} from "@/lib/product-types";

export default function CreatePage() {
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    type: "ebook",
    imageUrl: "",
    fileUrl: "",
    audioUrl: "",
    duration: "",
    pages: "",
    published: true,
  });

  const selectedTypeMeta = getProductTypeMeta(form.type);
  const selectedCategoryMeta = getCategoryMeta(selectedTypeMeta.categoryId);

  const [fileMode, setFileMode] = useState<"url" | "upload">("url");
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");

  const [courseContent, setCourseContent] = useState<
    { title: string; videoUrl: string; uploading?: boolean }[]
  >([{ title: "", videoUrl: "" }]);

  async function generateDescription() {
    if (!form.title) {
      setError("Please enter a title first to generate a description.");
      return;
    }
    
    setError("");
    setGeneratingAi(true);
    
    try {
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          type: form.type,
          price: form.price,
        }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate");
      
      setForm((prev) => ({ ...prev, description: data.description }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate AI description.");
    } finally {
      setGeneratingAi(false);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          duration: form.duration || undefined,
          pages: form.pages ? parseInt(form.pages) : undefined,
          courseContent: form.type === "course" || form.type === "mini_course" ? courseContent : undefined,
          imageUrl: form.imageUrl || undefined,
          fileUrl: form.fileUrl || undefined,
          audioUrl: form.audioUrl || undefined,
          published: form.published,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create");
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ── Header ── */}
      <div className="mb-8">
        <Link href="/dashboard" className="group flex items-center gap-2 text-sm font-bold text-muted hover:text-accent transition-colors">
          <svg className="h-4 w-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
        <div className="mt-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Create Product</h1>
          <p className="mt-2 text-muted">
            List software, automation tools, business systems, learning products, or creator assets. Looking to start a community instead?{" "}
            <Link href="/channel/new" className="font-bold text-accent hover:underline">
              Create a community
            </Link>
            .
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 border-2 border-danger bg-danger-contrast p-4 flex items-start gap-3 text-danger font-bold text-sm">
          <svg className="h-5 w-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>{error}</p>
        </div>
      )}

      {/* ── Product Form ── */}
      <form onSubmit={handleCreateProduct} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* ── Main Form Column (Left) ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section 1: Basic Information & Category Choice */}
          <div className="border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] overflow-hidden">
            <div className="border-b-2 border-ink bg-paper-alt px-6 py-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Product Details & Category
              </h2>
              <span className="text-xs font-bold text-muted uppercase tracking-wider">
                {selectedCategoryMeta?.name || "Product"}
              </span>
            </div>

            <div className="p-6 space-y-6">

              {/* Product Type Grouped Selector */}
              <div>
                <label className="block text-sm font-bold text-ink">
                  Product Type & Category <span className="text-danger">*</span>
                </label>
                <p className="mt-1 text-xs text-muted">
                  Choose the specific format that matches what you are providing to buyers.
                </p>
                <div className="relative mt-2">
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full appearance-none border-2 border-ink bg-paper px-4 py-3 pr-10 text-ink font-bold text-sm focus:border-accent focus:outline-none cursor-pointer"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => {
                      const typesInCat = UNIQUE_PRODUCT_TYPE_OPTIONS.filter((t) => t.categoryId === cat.id);
                      if (typesInCat.length === 0) return null;
                      return (
                        <optgroup key={cat.id} label={`${cat.icon} ${cat.name}`}>
                          {typesInCat.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.icon} {opt.label} — {opt.category}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-ink">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              {/* Dynamic Category Advice / Best Practice Box */}
              <div className="border-2 border-ink bg-paper-alt p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{selectedTypeMeta.icon}</span>
                    <span className="text-xs font-extrabold text-ink uppercase tracking-wider">
                      {selectedCategoryMeta?.name}: {selectedTypeMeta.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-muted border border-ink/20 px-2 py-0.5 bg-paper">
                    Delivery: {selectedTypeMeta.deliveryType}
                  </span>
                </div>
                <p className="text-xs text-ink/80 leading-relaxed font-medium">
                  {selectedCategoryMeta?.sellerGuidance}
                </p>

                {/* Specific Type seller tip */}
                <div className="pt-2 border-t border-ink/10 flex items-start gap-2">
                  <span className="text-accent text-xs font-black shrink-0">💡 Tip:</span>
                  <p className="text-xs text-ink font-bold">{selectedTypeMeta.sellerTip}</p>
                </div>

                {/* Conditional Notice if applicable */}
                {selectedTypeMeta.conditionalNotice && (
                  <div className="mt-2 border-2 border-warning bg-warning-contrast p-2.5 text-xs text-ink font-bold flex items-start gap-2">
                    <span>{selectedTypeMeta.conditionalNotice}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-ink">Product Title <span className="text-danger">*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={
                    form.type === "bot"
                      ? "e.g. Discord Community Auto-Moderator & Role Bot"
                      : form.type === "system"
                      ? "e.g. Complete Freelance Client Onboarding & CRM System"
                      : form.type === "spreadsheet"
                      ? "e.g. SaaS Financial Model & Runway Calculator"
                      : form.type === "video_pack"
                      ? "e.g. Cinematic Film Look LUTs & Color Presets"
                      : form.type === "coaching"
                      ? "e.g. 1-on-1 Product Strategy & Code Review Session"
                      : form.type === "tax_calculator"
                      ? "e.g. 2026 GST & Freelance Invoice Calculation Suite"
                      : "e.g. Advanced Next.js Masterclass"
                  }
                  required
                  className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-bold text-ink">Description <span className="text-danger">*</span></label>
                  <button
                    type="button"
                    onClick={generateDescription}
                    disabled={generatingAi || !form.title}
                    className="press flex items-center gap-1.5 border-2 border-ink bg-accent px-3 py-1 text-xs font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 transition-all"
                  >
                    {generatingAi ? (
                      <span className="flex items-center gap-1.5"><span className="h-3 w-3 animate-spin rounded-full border-2 border-accent-contrast border-t-transparent" /> Generating...</span>
                    ) : (
                      <>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                        Write with AI
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what your product is about, key features, and what buyers will receive..."
                  required
                  rows={6}
                  className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-ink">Price (USD) <span className="text-danger">*</span></label>
                  <div className="relative mt-2">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-ink font-mono font-bold">$</div>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="0.00"
                      required
                      className="w-full border-2 border-ink bg-paper pl-8 pr-4 py-3 text-ink font-mono font-bold text-sm focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                {/* Type-specific inputs */}
                {(form.type === "course" || form.type === "mini_course" || form.type === "coaching") && (
                  <div>
                    <label className="block text-sm font-bold text-ink">
                      {form.type === "coaching" ? "Session Duration" : "Total Duration"}
                    </label>
                    <input
                      type="text"
                      placeholder={form.type === "coaching" ? "e.g. 60 Minutes" : "e.g. 5 hours 30 mins"}
                      value={form.duration}
                      onChange={(e) => setForm({ ...form, duration: e.target.value })}
                      className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                    />
                  </div>
                )}
                {form.type === "ebook" && (
                  <div>
                    <label className="block text-sm font-bold text-ink">Page Count</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 120"
                      value={form.pages}
                      onChange={(e) => setForm({ ...form, pages: e.target.value })}
                      className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] overflow-hidden">
            <div className="border-b-2 border-ink bg-paper-alt px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L28 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Media & Delivery
              </h2>
            </div>
            <div className="p-6 space-y-8">
              
              {/* Cover Image */}
              <div className="border-2 border-ink bg-paper-alt p-5">
                <label className="block text-sm font-bold text-ink">Cover Image</label>
                <p className="mt-1 text-xs text-muted">This image will represent your product in the marketplace.</p>
                
                <div className="mt-4 flex gap-3 border-b-2 border-ink pb-4">
                  <button type="button" onClick={() => setImageMode('url')} className={`press border-2 border-ink px-3 py-1.5 text-xs font-bold transition-colors ${imageMode === 'url' ? 'bg-accent text-accent-contrast' : 'bg-paper text-ink hover:bg-paper-alt'}`}>
                    External Link
                  </button>
                  <button type="button" onClick={() => setImageMode('upload')} className={`press border-2 border-ink px-3 py-1.5 text-xs font-bold transition-colors ${imageMode === 'upload' ? 'bg-accent text-accent-contrast' : 'bg-paper text-ink hover:bg-paper-alt'}`}>
                    Direct Upload
                  </button>
                </div>

                <div className="mt-4 flex gap-4">
                  <div className="flex-1">
                    {imageMode === "url" ? (
                      <input
                        type="url"
                        value={form.imageUrl}
                        onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                        placeholder="https://example.com/cover.jpg"
                        className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                      />
                    ) : (
                      <div className="relative group border-2 border-dashed border-ink bg-paper hover:bg-paper-alt transition-colors p-6 text-center cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const url = await uploadFile(file, "image");
                              setForm((prev) => ({ ...prev, imageUrl: url }));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Image upload failed");
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <svg className="mx-auto h-8 w-8 text-ink group-hover:text-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L28 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="mt-2 text-xs font-bold text-ink">Click or drag image to upload</p>
                      </div>
                    )}
                  </div>
                  {form.imageUrl && (
                    <div className="h-20 w-20 shrink-0 border-2 border-ink bg-paper flex items-center justify-center overflow-hidden">
                      <img key={form.imageUrl} src={form.imageUrl} alt="Preview" className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23111111'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L28 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'/%3E%3C/svg%3E"; }} />
                    </div>
                  )}
                </div>
              </div>

              {/* Main Delivery File or Course Builder */}
              {form.type === "course" || form.type === "mini_course" ? (
                <div className="border-2 border-ink bg-paper-alt p-5 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-ink">Course Curriculum & Video Lectures</label>
                    <p className="mt-1 text-xs text-muted">
                      Directly upload video files (.mp4, .webm, .mov up to 100MB) or enter video URLs for your course lessons.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    {courseContent.map((module, index) => (
                      <div key={index} className="flex flex-col gap-3 bg-paper p-4 border-2 border-ink shadow-[3px_3px_0_0_var(--ink)] relative group">
                        {courseContent.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newModules = [...courseContent];
                              newModules.splice(index, 1);
                              setCourseContent(newModules);
                            }}
                            className="absolute -top-3 -right-3 bg-danger text-danger-contrast border-2 border-ink rounded-full p-1 hover:opacity-90 shadow-sm z-10"
                            title="Remove lecture"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        )}

                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center h-8 w-8 border-2 border-ink bg-accent text-accent-contrast font-bold text-sm shrink-0">
                            {index + 1}
                          </div>
                          <input
                            type="text"
                            value={module.title}
                            onChange={(e) => {
                              const newModules = [...courseContent];
                              newModules[index].title = e.target.value;
                              setCourseContent(newModules);
                            }}
                            placeholder={`Lesson ${index + 1} Title (e.g., Introduction & Setup)`}
                            required
                            className="flex-1 border-2 border-ink bg-paper px-3 py-2 text-sm font-bold text-ink focus:border-accent focus:outline-none"
                          />
                        </div>

                        {/* Direct Video Upload + URL Input */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-ink/15">
                          {/* Option A: Direct Video Upload */}
                          <div className="relative border-2 border-dashed border-ink bg-paper-alt hover:bg-paper p-3 text-center transition-colors">
                            <input
                              type="file"
                              accept="video/*,.mp4,.webm,.mov,.mkv"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const newModules = [...courseContent];
                                newModules[index].uploading = true;
                                setCourseContent([...newModules]);
                                try {
                                  const url = await uploadFile(file, "video");
                                  newModules[index].videoUrl = url;
                                } catch (err) {
                                  setError(err instanceof Error ? err.message : "Video upload failed");
                                } finally {
                                  newModules[index].uploading = false;
                                  setCourseContent([...newModules]);
                                }
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex items-center justify-center gap-2 text-xs font-bold text-ink">
                              {module.uploading ? (
                                <span className="flex items-center gap-2 text-accent">
                                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                                  Uploading Video...
                                </span>
                              ) : (
                                <>
                                  <span>📹 Direct Video Upload</span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Option B: Video Link */}
                          <div>
                            <input
                              type="url"
                              value={module.videoUrl}
                              onChange={(e) => {
                                const newModules = [...courseContent];
                                newModules[index].videoUrl = e.target.value;
                                setCourseContent(newModules);
                              }}
                              placeholder="Or paste video URL (YouTube, Vimeo, MP4 link)"
                              className="w-full border-2 border-ink bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Video Preview */}
                        {module.videoUrl && (
                          <div className="mt-2 border-2 border-ink bg-black p-2 relative">
                            <p className="text-[11px] font-bold text-paper mb-1 flex items-center justify-between">
                              <span>Preview Lesson {index + 1}</span>
                              <span className="text-accent text-[10px] uppercase truncate max-w-[200px]">{module.videoUrl}</span>
                            </p>
                            {module.videoUrl.startsWith("/uploads/") || module.videoUrl.endsWith(".mp4") || module.videoUrl.endsWith(".webm") ? (
                              <video src={module.videoUrl} controls controlsList="nodownload" className="max-h-48 w-full border border-paper/20" />
                            ) : (
                              <div className="p-3 text-xs text-paper/80 bg-paper/10 border border-paper/20">
                                Video URL Set: <span className="text-accent underline font-bold">{module.videoUrl}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    <button
                      type="submit"
                      onClick={(e) => {
                        e.preventDefault();
                        setCourseContent([...courseContent, { title: "", videoUrl: "" }]);
                      }}
                      className="press w-full py-3 border-2 border-dashed border-ink bg-paper text-ink font-extrabold text-sm hover:bg-paper-alt flex items-center justify-center gap-2"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                      + Add Another Video Lecture
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-ink bg-paper-alt p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-sm font-bold text-ink">
                        Delivery Content ({selectedTypeMeta.deliveryType})
                      </label>
                      <p className="mt-1 text-xs text-muted">
                        This is the exact resource, workspace, file, or access link granted to the buyer after purchase.
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-3 border-b-2 border-ink pb-4">
                    <button type="button" onClick={() => setFileMode('url')} className={`press border-2 border-ink px-3 py-1.5 text-xs font-bold transition-colors ${fileMode === 'url' ? 'bg-accent text-accent-contrast' : 'bg-paper text-ink hover:bg-paper-alt'}`}>
                      External Link / URL
                    </button>
                    <button type="button" onClick={() => setFileMode('upload')} className={`press border-2 border-ink px-3 py-1.5 text-xs font-bold transition-colors ${fileMode === 'upload' ? 'bg-accent text-accent-contrast' : 'bg-paper text-ink hover:bg-paper-alt'}`}>
                      Direct Upload File
                    </button>
                  </div>

                  <div className="mt-4">
                    {fileMode === "url" ? (
                      <input
                        type="url"
                        value={form.fileUrl}
                        onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                        placeholder={
                          form.type === "coaching"
                            ? "https://cal.com/yourname/strategy-session"
                            : form.type === "system"
                            ? "https://notion.so/template-duplicate-link"
                            : form.type === "spreadsheet" || form.type === "business_calculator" || form.type === "tax_calculator"
                            ? "https://docs.google.com/spreadsheets/d/.../copy"
                            : form.type === "saas"
                            ? "https://app.yourproduct.com/onboarding"
                            : form.type === "design_pack"
                            ? "https://figma.com/@yourprofile/design-system"
                            : "https://example.com/download-link"
                        }
                        className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none text-sm font-medium"
                      />
                    ) : (
                      <div className="relative group border-2 border-dashed border-ink bg-paper hover:bg-paper-alt transition-colors p-6 text-center cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf,.zip,.mp4,.xlsx,.csv,.tar,.gz,.json"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const url = await uploadFile(file, "product");
                              setForm((prev) => ({ ...prev, fileUrl: url }));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "File upload failed");
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <svg className="mx-auto h-8 w-8 text-ink group-hover:text-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="mt-2 text-xs font-bold text-ink">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted mt-1">PDF, ZIP, XLSX, or MP4 up to 50MB</p>
                      </div>
                    )}
                    {form.fileUrl && !form.fileUrl.startsWith("http") && !form.fileUrl.startsWith("data:") && (
                      <div className="mt-3 border-2 border-success bg-paper-alt px-3 py-2 text-xs font-bold text-success flex items-center gap-2">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                        File uploaded successfully
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* ── Sidebar (Right) ── */}
        <div className="space-y-8">
          {/* Publish Settings Card */}
          <div className="border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] overflow-hidden sticky top-24">
            <div className="border-b-2 border-ink bg-paper-alt px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Publishing
              </h2>
            </div>
            
            <div className="p-6">
              <div className="border-2 border-ink bg-paper-alt p-4 mb-6 flex items-start gap-3">
                <div className="pt-0.5">
                  <input
                    type="checkbox"
                    id="published"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="h-5 w-5 border-2 border-ink accent-accent cursor-pointer"
                  />
                </div>
                <div>
                  <label htmlFor="published" className="text-sm font-bold text-ink cursor-pointer">
                    Publish Immediately
                  </label>
                  <p className="text-xs text-muted mt-1">
                    Make this product visible in the marketplace right after creation. Uncheck to save as draft.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="press w-full border-2 border-ink bg-accent py-4 text-center text-base font-extrabold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-accent-contrast border-t-transparent" />
                    Processing...
                  </>
                ) : (
                  <>
                    <span>Create Product</span>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}
