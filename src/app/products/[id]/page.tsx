"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { StarRating } from "@/components/StarRating";
import { getVideoEmbedInfo } from "@/lib/video";
import { getProductTypeMeta, getCategoryMeta } from "@/lib/product-types";

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  imageUrl: string | null;
  fileUrl: string | null;
  duration?: string | null;
  pages?: number | null;
  courseContent?: string | null;
  published: boolean;
  seller?: { id: string; name: string } | null;
};

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { id: string; name: string; avatar: string | null };
};

function ProductContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, walletBalance, refreshWallet, refreshCart, refreshWishlist } = useAuth();

  const refId = searchParams.get("ref");
  const affCode = searchParams.get("aff");
  const [origin, setOrigin] = useState("");
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState("");
  const [inCart, setInCart] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<"idle" | "checking" | "applied" | "invalid">(
    "idle"
  );
  const [couponError, setCouponError] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);

  const [activeVideoUrl, setActiveVideoUrl] = useState<string>("");
  const [activeVideoTitle, setActiveVideoTitle] = useState<string>("");

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then((res) => {
        setOrigin(window.location.origin);
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data: Product) => {
        setProduct(data);
        if (data.courseContent) {
          try {
            const raw = typeof data.courseContent === "string" ? JSON.parse(data.courseContent) : data.courseContent;
            if (Array.isArray(raw) && raw.length > 0 && raw[0].videoUrl) {
              setActiveVideoUrl(raw[0].videoUrl);
              setActiveVideoTitle(raw[0].title || "Lesson 1");
            }
          } catch {}
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  // One-shot click beacon for a shared affiliate link — best-effort, never
  // blocks rendering or the purchase flow.
  useEffect(() => {
    if (!affCode) return;
    fetch("/api/marketing/affiliate-links/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: affCode }),
    }).catch(() => {});
  }, [affCode]);

  useEffect(() => {
    if (!user || !product) return;
    fetch("/api/cart")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items)) {
          setInCart(data.items.some((i: { productId: string }) => i.productId === product.id));
        }
      })
      .catch(() => {});
    fetch("/api/wishlist")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items)) {
          setInWishlist(data.items.some((i: { productId: string }) => i.productId === product.id));
        }
      })
      .catch(() => {});
  }, [user, product]);

  async function handleToggleWishlist() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!product) return;
    setTogglingWishlist(true);
    try {
      if (inWishlist) {
        await fetch(`/api/wishlist/${product.id}`, { method: "DELETE" });
        setInWishlist(false);
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        if (res.ok) setInWishlist(true);
      }
      await refreshWishlist();
    } finally {
      setTogglingWishlist(false);
    }
  }

  async function handleAddToCart() {
    if (!user) {
      router.push("/login");
      return;
    }
    setError("");
    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add to cart");
        return;
      }
      setInCart(true);
      await refreshCart();
    } catch {
      setError("Something went wrong");
    } finally {
      setAddingToCart(false);
    }
  }

  async function loadReviews() {
    if (!product) return;
    const res = await fetch(`/api/products/${product.id}/reviews`);
    const data = await res.json();
    if (res.ok) {
      setReviews(data.reviews || []);
      setAvgRating(data.average);
      setReviewCount(data.count || 0);
    }
  }

  useEffect(() => {
    if (product) loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  const myReview = user ? reviews.find((r) => r.user.id === user.id) : undefined;

  useEffect(() => {
    if (myReview) {
      setReviewForm({ rating: myReview.rating, comment: myReview.comment || "" });
    }
  }, [myReview]);

  async function handleSubmitReview() {
    if (!product) return;
    setReviewError("");
    setSubmittingReview(true);
    try {
      const res = myReview
        ? await fetch(`/api/reviews/${myReview.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reviewForm),
          })
        : await fetch(`/api/products/${product.id}/reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reviewForm),
          });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Failed to save review");
        return;
      }
      setShowReviewForm(false);
      await loadReviews();
    } catch {
      setReviewError("Something went wrong");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview() {
    if (!myReview) return;
    if (!confirm("Delete your review?")) return;
    await fetch(`/api/reviews/${myReview.id}`, { method: "DELETE" });
    await loadReviews();
  }

  async function handleApplyCoupon() {
    if (!couponInput.trim() || !product) return;
    setCouponStatus("checking");
    setCouponError("");
    try {
      const res = await fetch("/api/marketing/discount-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, code: couponInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponStatus("invalid");
        setCouponError(data.error || "Invalid code");
        setDiscountedPrice(null);
        return;
      }
      setCouponStatus("applied");
      setDiscountedPrice(data.discountedPrice);
    } catch {
      setCouponStatus("invalid");
      setCouponError("Something went wrong");
      setDiscountedPrice(null);
    }
  }

  async function handlePurchaseClick() {
    if (!user) {
      router.push("/login");
      return;
    }
    setError("");
    setPurchasing(true);
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product?.id,
          paymentMethod: "free",
          referredBy: refId,
          discountCode: couponStatus === "applied" ? couponInput.trim() : undefined,
          affiliateCode: affCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Purchase failed");
        setPurchasing(false);
        return;
      }
      await refreshWallet();
      router.push("/library");
    } catch {
      setError("Something went wrong");
      setPurchasing(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-96 animate-pulse border-2 border-ink/20 bg-paper-alt" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h2 className="text-xl font-semibold text-ink">Product not found</h2>
        <Link href="/products" className="mt-4 inline-block text-accent hover:text-accent-hover">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === product.seller?.id;
  const isAdmin = user?.role === "admin";
  const typeMeta = getProductTypeMeta(product.type);
  const categoryMeta = getCategoryMeta(typeMeta.categoryId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="lg:w-1/2">
          <div className="relative aspect-video overflow-hidden border-2 border-ink bg-paper-alt shadow-[4px_4px_0_0_var(--ink)]">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-paper-alt text-6xl">
                {typeMeta.icon}
              </div>
            )}
          </div>
        </div>
        <div className="lg:w-1/2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold tracking-wide text-ink flex items-center gap-1.5 shadow-[2px_2px_0_0_var(--ink)]">
              <span>{typeMeta.icon}</span>
              <span>{typeMeta.label}</span>
            </span>
            <span className="border border-ink/30 bg-paper-alt px-2.5 py-1 text-xs font-bold text-muted">
              {typeMeta.category}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-ink">{product.title}</h1>
          {product.seller && (
            <p className="mt-2 text-muted font-medium">by {product.seller.name}</p>
          )}
          {reviewCount > 0 && avgRating !== null && (
            <a href="#reviews" className="mt-2 flex items-center gap-2">
              <StarRating value={avgRating} size={16} />
              <span className="text-sm text-muted">
                {avgRating.toFixed(1)} · {reviewCount} review{reviewCount === 1 ? "" : "s"}
              </span>
            </a>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-muted">
            <span className="border border-ink/20 px-2 py-0.5 bg-paper">
              📦 Delivery: {typeMeta.deliveryType}
            </span>
            {product.duration && <span>⏱ {product.duration}</span>}
            {product.pages && <span>📄 {product.pages} pages</span>}
          </div>
          <p className="mt-5 text-muted leading-relaxed whitespace-pre-wrap">{product.description}</p>

          {typeMeta.conditionalNotice && (
            <div className="mt-4 border-2 border-warning bg-warning-contrast p-3 text-xs text-ink font-bold">
              {typeMeta.conditionalNotice}
            </div>
          )}
          <div className="mt-8 flex items-center gap-4">
            {discountedPrice !== null ? (
              <>
                <span className="font-mono text-3xl font-extrabold tabular-nums text-accent">
                  ${discountedPrice.toFixed(2)}
                </span>
                <span className="font-mono text-lg text-muted line-through">
                  ${product.price.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="font-mono text-3xl font-extrabold tabular-nums text-accent">
                ${product.price.toFixed(2)}
              </span>
            )}
            {!product.published && (
              <span className="border-2 border-ink bg-paper-alt px-2 py-1 text-xs font-bold uppercase text-ink">
                Draft
              </span>
            )}
          </div>

          {user && product.published && !isOwner && !isAdmin && (
            <div className="mt-4 flex items-center gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  setCouponStatus("idle");
                  setDiscountedPrice(null);
                }}
                placeholder="Discount code"
                className="w-40 border-2 border-ink bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
              <button
                onClick={handleApplyCoupon}
                disabled={couponStatus === "checking" || !couponInput.trim()}
                className="border-2 border-ink bg-paper px-4 py-2 text-sm font-bold text-ink hover:bg-paper-alt disabled:opacity-50"
              >
                {couponStatus === "checking" ? "Checking..." : "Apply"}
              </button>
              {couponStatus === "applied" && (
                <span className="text-sm text-success">Applied!</span>
              )}
              {couponStatus === "invalid" && (
                <span className="text-sm text-danger">{couponError}</span>
              )}
            </div>
          )}

          {user && product.published && (
            <div className="mt-6 border-2 border-accent bg-paper-alt p-4">
              <p className="text-sm font-bold text-ink">🎁 Share &amp; Earn!</p>
              <p className="mt-1 text-xs text-muted">Recommend this {product.type} to others using your unique link below. For every 10 people who purchase from your link, you earn a free book!</p>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${origin}/products/${product.id}?ref=${user.id}`}
                  className="flex-1 border-2 border-ink bg-paper px-3 py-2 text-xs text-ink outline-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${origin}/products/${product.id}?ref=${user.id}`);
                    alert("Link copied!");
                  }}
                  className="border-2 border-ink bg-accent px-4 py-2 text-xs font-bold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 border-2 border-danger bg-danger-contrast p-3 text-sm text-danger">{error}</div>
          )}

          {!isOwner && !isAdmin && user && product.published && walletBalance !== null && walletBalance < (discountedPrice ?? product.price) && (
            <div className="mt-4 border-2 border-accent bg-paper-alt p-3 text-sm text-ink">
              ⚠️ Your wallet balance (${walletBalance.toFixed(2)}) is below the price of this item.{" "}
              <Link href="/business/balances" className="font-bold text-accent underline hover:text-accent-hover">
                Top up your wallet
              </Link>{" "}
              to complete this purchase.
            </div>
          )}

          {(isOwner || isAdmin) ? (
            <Link
              href="/dashboard"
              className="mt-6 inline-block border-2 border-ink bg-paper-alt px-6 py-3 font-bold text-ink hover:bg-paper"
            >
              Manage in Dashboard
            </Link>
          ) : product.published ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={handlePurchaseClick}
                disabled={purchasing}
                className="press border-2 border-ink bg-accent py-4 px-8 font-bold text-accent-contrast disabled:opacity-50"
              >
                {purchasing ? "Processing..." : "Buy Now"}
              </button>
              {inCart ? (
                <Link
                  href="/cart"
                  className="border-2 border-accent bg-paper-alt py-4 px-8 font-bold text-accent hover:bg-paper"
                >
                  In Cart — View Cart
                </Link>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="press border-2 border-ink bg-paper py-4 px-8 font-bold text-ink disabled:opacity-50"
                >
                  {addingToCart ? "Adding..." : "Add to Cart"}
                </button>
              )}
              <button
                onClick={handleToggleWishlist}
                disabled={togglingWishlist}
                title={inWishlist ? "Remove from saved" : "Save for later"}
                className="flex items-center justify-center border-2 border-ink bg-paper p-4 text-ink transition-colors hover:bg-paper-alt disabled:opacity-50"
              >
                <svg
                  className={`h-5 w-5 ${inWishlist ? "text-danger" : ""}`}
                  viewBox="0 0 24 24"
                  fill={inWishlist ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 10-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Course Video Player & Curriculum Explorer */}
      {(() => {
        let parsedCourseModules: { title: string; videoUrl: string }[] = [];
        if (product.courseContent) {
          try {
            const raw = typeof product.courseContent === "string" ? JSON.parse(product.courseContent) : product.courseContent;
            if (Array.isArray(raw)) parsedCourseModules = raw;
          } catch {}
        }

        if (product.type !== "course" || parsedCourseModules.length === 0) return null;

        return (
          <div className="mt-12 border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_var(--ink)]">
            <div className="flex items-center justify-between border-b-2 border-ink pb-4 mb-6">
              <div>
                <span className="border-2 border-ink bg-accent px-2.5 py-0.5 text-xs font-black text-accent-contrast uppercase">
                  Course Video Curriculum
                </span>
                <h2 className="text-2xl font-extrabold text-ink mt-2">
                  {parsedCourseModules.length} Video Lecture{parsedCourseModules.length === 1 ? "" : "s"} Included
                </h2>
              </div>
            </div>

            {/* Video Player */}
            <div className="space-y-4">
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
                <div className="border-2 border-ink bg-paper-alt p-6 text-center text-sm font-bold text-ink">
                  Select a video lecture below to start watching
                </div>
              )}

              {/* Module List */}
              <div className="space-y-2.5 mt-4">
                {parsedCourseModules.map((module: any, idx: number) => {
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
        );
      })()}

      {/* Reviews */}
      <div id="reviews" className="mt-16 border-t-2 border-ink pt-10">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-2xl font-extrabold text-ink">
            Reviews {reviewCount > 0 && <span className="font-normal text-muted">({reviewCount})</span>}
          </h2>
          {avgRating !== null && (
            <div className="flex items-center gap-2">
              <StarRating value={avgRating} size={18} />
              <span className="font-bold text-ink">{avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {user && !isOwner && (
          <div className="mt-6 border-2 border-ink bg-paper p-4">
            {!showReviewForm && !myReview && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="press border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast"
              >
                Write a review
              </button>
            )}

            {myReview && !showReviewForm && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">You reviewed this product.</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowReviewForm(true)} className="text-sm font-bold text-accent hover:underline">
                    Edit
                  </button>
                  <button onClick={handleDeleteReview} className="text-sm font-bold text-danger hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            )}

            {showReviewForm && (
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Your rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                      className="p-0.5"
                      aria-label={`${n} star${n === 1 ? "" : "s"}`}
                    >
                      <svg width={24} height={24} viewBox="0 0 20 20" fill={n <= reviewForm.rating ? "#f59e0b" : "#e4e4e7"}>
                        <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.77l-5.21 2.75 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
                      </svg>
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Share your thoughts about this product (optional)"
                  rows={3}
                  className="mt-3 w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
                {reviewError && <p className="mt-2 text-sm text-danger">{reviewError}</p>}
                <div className="mt-3 flex gap-3">
                  <button
                    onClick={handleSubmitReview}
                    disabled={submittingReview}
                    className="press border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast disabled:opacity-50"
                  >
                    {submittingReview ? "Saving..." : myReview ? "Update review" : "Submit review"}
                  </button>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className="border-2 border-ink bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-paper-alt"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-muted">No reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="border-2 border-ink bg-paper p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-accent text-xs font-bold text-accent-contrast">
                    {r.user.avatar ? (
                      <img src={r.user.avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      r.user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{r.user.name}</p>
                    <div className="flex items-center gap-2">
                      <StarRating value={r.rating} size={13} />
                      <span className="text-xs text-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                {r.comment && <p className="mt-3 text-sm text-muted">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </div>
      }
    >
      <ProductContent />
    </Suspense>
  );
}
