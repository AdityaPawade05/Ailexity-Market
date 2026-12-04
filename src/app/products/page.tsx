"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import {
  PRODUCT_CATEGORIES,
  UNIQUE_PRODUCT_TYPE_OPTIONS,
  getProductTypeMeta,
  getCategoryMeta,
} from "@/lib/product-types";

type Filters = { search: string; minPrice: string; maxPrice: string };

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

const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function FilterForm({
  initial,
  sort,
  onSortChange,
  onSubmit,
}: {
  initial: Filters;
  sort: string;
  onSortChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSubmit: (filters: Filters) => void;
}) {
  const [filters, setFilters] = useState(initial);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(filters);
      }}
      className="mt-4 flex flex-wrap gap-2"
    >
      <div className="relative min-w-[220px] flex-1">
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="Search tools, systems, courses, assets..."
          className="w-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-medium text-ink outline-none focus:border-accent shadow-[2px_2px_0_0_var(--ink)]"
        />
      </div>
      <input
        type="number"
        min="0"
        step="0.01"
        value={filters.minPrice}
        onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
        placeholder="Min $"
        className="w-24 border-2 border-ink bg-paper px-3 py-2.5 text-sm font-mono font-bold text-ink outline-none focus:border-accent shadow-[2px_2px_0_0_var(--ink)]"
      />
      <input
        type="number"
        min="0"
        step="0.01"
        value={filters.maxPrice}
        onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
        placeholder="Max $"
        className="w-24 border-2 border-ink bg-paper px-3 py-2.5 text-sm font-mono font-bold text-ink outline-none focus:border-accent shadow-[2px_2px_0_0_var(--ink)]"
      />
      <select
        value={sort}
        onChange={onSortChange}
        className="border-2 border-ink bg-paper px-3 py-2.5 text-sm font-bold text-ink outline-none focus:border-accent shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="press border-2 border-ink bg-accent px-5 py-2.5 text-sm font-extrabold text-accent-contrast shadow-[2px_2px_0_0_var(--ink)]"
      >
        Search
      </button>
    </form>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const category = searchParams.get("category") || "";
  const type = searchParams.get("type") || "";
  const search = searchParams.get("search") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "popular";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (type) params.set("type", type);
    if (search) params.set("search", search);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "popular") params.set("sort", sort);

    fetch(`/api/products?${params}`)
      .then((res) => res.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [category, type, search, minPrice, maxPrice, sort]);

  function buildParams(overrides: Partial<Filters & { category: string; type: string; sort: string }>) {
    const params = new URLSearchParams();
    const values = { category, type, search, minPrice, maxPrice, sort, ...overrides };
    if (values.category) params.set("category", values.category);
    if (values.type) params.set("type", values.type);
    if (values.search) params.set("search", values.search);
    if (values.minPrice) params.set("minPrice", values.minPrice);
    if (values.maxPrice) params.set("maxPrice", values.maxPrice);
    if (values.sort && values.sort !== "popular") params.set("sort", values.sort);
    return params;
  }

  function handleCategorySelect(catId: string) {
    if (catId === category) {
      // Clear category
      router.push(`/products?${buildParams({ category: "", type: "" })}`);
    } else {
      router.push(`/products?${buildParams({ category: catId, type: "" })}`);
    }
  }

  function handleTypeSelect(typeVal: string) {
    if (typeVal === type) {
      // Clear type
      router.push(`/products?${buildParams({ type: "" })}`);
    } else {
      router.push(`/products?${buildParams({ type: typeVal })}`);
    }
  }

  function handleFilterSubmit(filters: Filters) {
    router.push(
      `/products?${buildParams({
        search: filters.search.trim(),
        minPrice: filters.minPrice.trim(),
        maxPrice: filters.maxPrice.trim(),
      })}`
    );
  }

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    router.push(`/products?${buildParams({ sort: e.target.value })}`);
  }

  const activeCategoryMeta = getCategoryMeta(category);
  const activeTypeMeta = type ? getProductTypeMeta(type) : null;

  // Types to show in the sub-pills
  const availableSubtypes = category
    ? UNIQUE_PRODUCT_TYPE_OPTIONS.filter((t) => t.categoryId === category)
    : UNIQUE_PRODUCT_TYPE_OPTIONS;

  return (
    <>
      {/* ── Page Title & Active Category Header ── */}
      <div className="mb-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-ink flex items-center gap-2.5">
              <span>{activeTypeMeta ? activeTypeMeta.icon : activeCategoryMeta ? activeCategoryMeta.icon : "✨"}</span>
              <span>
                {activeTypeMeta
                  ? activeTypeMeta.label
                  : activeCategoryMeta
                  ? activeCategoryMeta.name
                  : "Digital Marketplace"}
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-muted font-medium max-w-3xl">
              {activeTypeMeta
                ? activeTypeMeta.description
                : activeCategoryMeta
                ? activeCategoryMeta.description
                : "Explore niche automation tools, practical business systems, focused learning products, creator assets, and expert coaching."}
            </p>
          </div>
        </div>

        {/* ── Category Filter Bar ── */}
        <div className="mt-6 border-2 border-ink bg-paper p-2 shadow-[4px_4px_0_0_var(--ink)]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
            <button
              onClick={() => handleCategorySelect("")}
              className={`press whitespace-nowrap border-2 border-ink px-3 py-1.5 font-extrabold transition-colors ${
                !category && !type
                  ? "bg-accent text-accent-contrast"
                  : "bg-paper text-ink hover:bg-paper-alt"
              }`}
            >
              🔥 All Products
            </button>
            {PRODUCT_CATEGORIES.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`press whitespace-nowrap border-2 border-ink px-3 py-1.5 font-extrabold transition-colors flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-accent text-accent-contrast"
                      : "bg-paper text-ink hover:bg-paper-alt"
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* ── Sub-type Pills ── */}
          <div className="mt-2.5 border-t border-ink/15 pt-2 flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
            <span className="font-extrabold text-muted uppercase text-[10px] tracking-wider px-1 shrink-0">
              Filter By Type:
            </span>
            {availableSubtypes.map((sub) => {
              const isSelected = type === sub.value;
              return (
                <button
                  key={sub.value}
                  onClick={() => handleTypeSelect(sub.value)}
                  className={`whitespace-nowrap border border-ink px-2.5 py-1 font-bold transition-all ${
                    isSelected
                      ? "bg-ink text-paper"
                      : "bg-paper-alt text-ink hover:border-accent hover:text-accent"
                  }`}
                >
                  {sub.icon} {sub.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Price Filter Controls */}
        <FilterForm
          key={`${category}|${type}|${search}|${minPrice}|${maxPrice}`}
          initial={{ search, minPrice, maxPrice }}
          sort={sort}
          onSortChange={handleSortChange}
          onSubmit={handleFilterSubmit}
        />
      </div>

      {/* ── Product Grid ── */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 animate-pulse border-2 border-ink/20 bg-paper-alt" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border-2 border-dashed border-ink/30 bg-paper-alt py-16 text-center shadow-[4px_4px_0_0_var(--ink)]">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-base font-extrabold text-ink">No products found in this category</p>
          <p className="mt-1 text-sm text-muted">Try adjusting your filters or search terms.</p>
          {(category || type || search || minPrice || maxPrice) && (
            <button
              onClick={() => router.push("/products")}
              className="press mt-4 border-2 border-ink bg-accent px-4 py-2 text-xs font-extrabold text-accent-contrast"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <>
            <div className="mb-8">
              <div className="h-9 w-48 animate-pulse bg-paper-alt" />
              <div className="mt-2 h-5 w-96 animate-pulse bg-paper-alt" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 animate-pulse border-2 border-ink/20 bg-paper-alt" />
              ))}
            </div>
          </>
        }
      >
        <ProductsContent />
      </Suspense>
    </div>
  );
}
