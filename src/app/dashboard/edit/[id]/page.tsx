"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { uploadFile } from "@/lib/upload";
import {
  PRODUCT_CATEGORIES,
  UNIQUE_PRODUCT_TYPE_OPTIONS,
  getProductTypeMeta,
  getCategoryMeta,
} from "@/lib/product-types";

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  imageUrl: string | null;
  fileUrl: string | null;
  audioUrl: string | null;
  duration: string | null;
  pages: number | null;
  courseContent: string | null;
  published: boolean;
  sellerId: string;
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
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
    published: false,
  });

  const selectedTypeMeta = getProductTypeMeta(form.type);
  const selectedCategoryMeta = getCategoryMeta(selectedTypeMeta.categoryId);

  const [fileMode, setFileMode] = useState<"url" | "upload">("url");
  const [audioMode, setAudioMode] = useState<"url" | "upload">("url");

  const [courseContent, setCourseContent] = useState<
    { title: string; videoUrl: string; uploading?: boolean }[]
  >([{ title: "", videoUrl: "" }]);

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((product: Product) => {
        const isOwner = user?.id === product.sellerId;
        const isAdmin = user?.role === "admin";
        if (!isOwner && !isAdmin) {
          router.push("/dashboard");
          return;
        }
        setForm({
          title: product.title,
          description: product.description,
          price: product.price.toString(),
          type: product.type || "ebook",
          imageUrl: product.imageUrl || "",
          fileUrl: product.fileUrl || "",
          audioUrl: product.audioUrl || "",
          duration: product.duration || "",
          pages: product.pages?.toString() || "",
          published: product.published,
        });

        if (product.courseContent) {
          try {
            const raw = typeof product.courseContent === "string" ? JSON.parse(product.courseContent) : product.courseContent;
            if (Array.isArray(raw) && raw.length > 0) {
              setCourseContent(raw);
            }
          } catch {}
        }
      })
      .catch(() => router.push("/dashboard"))
      .finally(() => setFetching(false));
  }, [params.id, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${params.id}`, {
        method: "PATCH",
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
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to update");
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (fetching || !user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link href="/dashboard" className="text-sm font-bold text-muted hover:text-accent flex items-center gap-1 transition-colors">
        ← Back to Dashboard
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-ink">Edit Product</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
        {error && (
          <div className="border-2 border-danger bg-danger-contrast p-3 text-sm font-bold text-danger">{error}</div>
        )}
        <div>
          <label className="block text-sm font-bold text-ink">Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            rows={4}
            className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink">Product Type & Category</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-bold text-sm focus:border-accent focus:outline-none cursor-pointer"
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
        </div>

        {/* Dynamic Category Advice Box */}
        <div className="border-2 border-ink bg-paper-alt p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between font-extrabold text-ink">
            <span>{selectedTypeMeta.icon} {selectedCategoryMeta?.name}</span>
            <span className="text-[10px] text-muted border border-ink/20 px-1.5 py-0.5 bg-paper">
              {selectedTypeMeta.deliveryType}
            </span>
          </div>
          <p className="text-muted leading-relaxed font-medium">
            {selectedCategoryMeta?.sellerGuidance}
          </p>
          <div className="pt-1.5 border-t border-ink/10 flex items-start gap-1.5 font-bold text-ink">
            <span className="text-accent">💡</span>
            <span>{selectedTypeMeta.sellerTip}</span>
          </div>
          {selectedTypeMeta.conditionalNotice && (
            <div className="mt-1.5 border border-warning bg-warning-contrast p-2 text-ink font-bold">
              {selectedTypeMeta.conditionalNotice}
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-bold text-ink">Price ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
            className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-mono font-bold text-sm focus:border-accent focus:outline-none"
          />
        </div>
        {form.type === "course" && (
          <>
            <div>
              <label className="block text-sm font-bold text-ink">Duration</label>
              <input
                type="text"
                placeholder="e.g. 5 hours 30 mins"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
              />
            </div>

            {/* Course Video Lectures Section */}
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
                        placeholder={`Lesson ${index + 1} Title`}
                        required
                        className="flex-1 border-2 border-ink bg-paper px-3 py-2 text-sm font-bold text-ink focus:border-accent focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-ink/15">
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
                  type="button"
                  onClick={() => setCourseContent([...courseContent, { title: "", videoUrl: "" }])}
                  className="press w-full py-3 border-2 border-dashed border-ink bg-paper text-ink font-extrabold text-sm hover:bg-paper-alt flex items-center justify-center gap-2"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                  + Add Another Video Lecture
                </button>
              </div>
            </div>
          </>
        )}
        {form.type === "ebook" && (
          <div>
            <label className="block text-sm font-bold text-ink">Pages</label>
            <input
              type="number"
              min="0"
              value={form.pages}
              onChange={(e) => setForm({ ...form, pages: e.target.value })}
              className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-bold text-ink">Cover Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="mt-2 w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-2">Content File (PDF / Course)</label>
          <div className="flex gap-4 mb-2">
            <label className="flex items-center gap-2 text-sm text-ink font-bold cursor-pointer">
              <input type="radio" checked={fileMode === 'url'} onChange={() => setFileMode('url')} className="accent-accent cursor-pointer" /> Enter External URL
            </label>
            <label className="flex items-center gap-2 text-sm text-ink font-bold cursor-pointer">
              <input type="radio" checked={fileMode === 'upload'} onChange={() => setFileMode('upload')} className="accent-accent cursor-pointer" /> Upload File (.pdf)
            </label>
          </div>
          {fileMode === "url" ? (
            <input
              type="url"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="https://link-to-pdf..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
            />
          ) : (
            <div className="flex flex-col gap-2">
              <input
                type="file"
                accept=".pdf,.zip,.mp4"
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
                className="w-full cursor-pointer border-2 border-ink bg-paper-alt px-4 py-2.5 text-sm file:mr-4 file:border-2 file:border-ink file:bg-accent file:px-3 file:py-1 file:text-xs file:font-bold file:text-accent-contrast"
              />
              {form.fileUrl && !form.fileUrl.startsWith("http") && !form.fileUrl.startsWith("data:") && (
                <span className="text-xs font-bold text-success flex items-center gap-1">
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  File uploaded successfully
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-ink mb-2">Audio Narration File (Optional)</label>
          <div className="flex gap-4 mb-2">
            <label className="flex items-center gap-2 text-sm text-ink font-bold cursor-pointer">
              <input type="radio" checked={audioMode === 'url'} onChange={() => setAudioMode('url')} className="accent-accent cursor-pointer" /> Enter External URL
            </label>
            <label className="flex items-center gap-2 text-sm text-ink font-bold cursor-pointer">
              <input type="radio" checked={audioMode === 'upload'} onChange={() => setAudioMode('upload')} className="accent-accent cursor-pointer" /> Upload Audio File
            </label>
          </div>
          {audioMode === "url" ? (
            <input
              type="url"
              value={form.audioUrl}
              onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
              placeholder="https://link-to-audio.mp3..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium text-sm focus:border-accent focus:outline-none"
            />
          ) : (
            <div className="flex flex-col gap-2">
              <input
                type="file"
                accept="audio/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const url = await uploadFile(file, "audio");
                    setForm((prev) => ({ ...prev, audioUrl: url }));
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Audio upload failed");
                  }
                }}
                className="w-full cursor-pointer border-2 border-ink bg-paper-alt px-4 py-2.5 text-sm file:mr-4 file:border-2 file:border-ink file:bg-accent file:px-3 file:py-1 file:text-xs file:font-bold file:text-accent-contrast"
              />
              {form.audioUrl && !form.audioUrl.startsWith("http") && !form.audioUrl.startsWith("data:") && (
                <span className="text-xs font-bold text-success flex items-center gap-1">
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  Audio uploaded successfully
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="published"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
            className="h-5 w-5 border-2 border-ink accent-accent cursor-pointer"
          />
          <label htmlFor="published" className="text-sm font-bold text-ink cursor-pointer">
            Published (visible in marketplace)
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="press w-full border-2 border-ink bg-accent py-3.5 font-extrabold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
