import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StarRating } from "./StarRating";
import { useAuth } from "@/context/AuthContext";
import { getProductTypeMeta } from "@/lib/product-types";

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  imageUrl: string | null;
  duration?: string | null;
  pages?: number | null;
  seller?: { id?: string; name: string } | null;
  _count?: { purchases: number };
  avgRating?: number | null;
  reviewCount?: number;
  isSaved?: boolean;
};

export function ProductCard({ product }: { product: Product }) {
  const { user, refreshWishlist } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState(!!product.isSaved);
  const [saving, setSaving] = useState(false);
  const isOwner = !!user && !!product.seller?.id && user.id === product.seller.id;

  const typeMeta = getProductTypeMeta(product.type);

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push("/login");
      return;
    }
    setSaving(true);
    try {
      if (saved) {
        await fetch(`/api/wishlist/${product.id}`, { method: "DELETE" });
        setSaved(false);
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        if (res.ok) setSaved(true);
      }
      await refreshWishlist();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Link
      href={`/products/${product.id}`}
      className="press group flex flex-col overflow-hidden border-2 border-ink bg-paper shadow-[3px_3px_0_0_var(--ink)] hover:shadow-[5px_5px_0_0_var(--accent)] transition-all"
    >
      <div className="relative aspect-video w-full overflow-hidden border-b-2 border-ink bg-paper-alt">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const parent = e.currentTarget.parentElement;
              if (parent) {
                const emoji = document.createElement("div");
                emoji.className = "flex h-full items-center justify-center bg-paper-alt text-4xl";
                emoji.textContent = typeMeta.icon;
                parent.appendChild(emoji);
              }
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-paper-alt text-4xl">
            {typeMeta.icon}
          </div>
        )}
        <span className="absolute left-2 top-2 border-2 border-ink bg-paper px-2 py-0.5 text-xs font-extrabold tracking-wide text-ink flex items-center gap-1 shadow-sm">
          <span>{typeMeta.icon}</span>
          <span className="truncate max-w-[140px]">{typeMeta.label}</span>
        </span>
        {!isOwner && (
          <button
            onClick={toggleSave}
            disabled={saving}
            title={saved ? "Remove from saved" : "Save for later"}
            className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center border-2 border-ink transition-colors disabled:opacity-50 ${
              saved ? "bg-accent text-accent-contrast" : "bg-paper text-ink hover:bg-paper-alt"
            }`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill={saved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 10-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}
        {product._count && product._count.purchases > 0 && (
          <span className={`absolute right-2 ${isOwner ? "top-2" : "top-11"} border-2 border-ink bg-danger px-2 py-0.5 text-xs font-extrabold text-danger-contrast`}>
            🔥 {product._count.purchases} Sold
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-semibold text-ink group-hover:text-accent">
          {product.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.description}</p>
        {product.seller && (
          <p className="mt-2 text-xs text-muted">by {product.seller.name}</p>
        )}
        {!!product.reviewCount && product.avgRating != null && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <StarRating value={product.avgRating} size={12} />
            <span className="text-xs text-muted">
              {product.avgRating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-mono text-lg font-bold tabular-nums text-accent">${product.price.toFixed(2)}</span>
          {product.duration && (
            <span className="text-xs text-muted">{product.duration}</span>
          )}
          {product.pages && (
            <span className="text-xs text-muted">{product.pages} pages</span>
          )}
        </div>
      </div>
    </Link>
  );
}
