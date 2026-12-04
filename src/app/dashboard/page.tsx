"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

type Product = {
  id: string;
  title: string;
  price: number;
  type: string;
  published: boolean;
  imageUrl: string | null;
  _count: { purchases: number };
};

type Stats = {
  totalRevenue: number;
  totalSales: number;
  productsLive: number;
  customers: number;
};
type Channel = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  followersCount: number;
  avatarUrl: string | null;
};

type Sale = {
  id: string;
  amount: number;
  createdAt: string;
  product?: { title: string; type: string } | null;
  channel?: { name: string; category: string } | null;
  buyer: { name: string; email: string };
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    if (!user) return;
    Promise.all([
      fetch("/api/my-products").then((r) => r.json()),
      fetch(`/api/channels?ownerId=${user.id}`).then((r) => r.json()),
      fetch("/api/dashboard/stats").then((r) => r.json()),
      fetch("/api/purchases?as=seller").then((r) => r.json()),
    ]).then(([prods, chans, s, salesData]) => {
      setProducts(prods);
      setChannels(Array.isArray(chans) ? chans : []);
      setStats(s);
      setSales(salesData);
    }).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
        return;
      }
    }
    if (user) {
      fetchData();
    }
  }, [user, authLoading, router, fetchData]);

  // Poll for live notifications every 15 seconds
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [user, fetchData]);

  async function togglePublish(id: string, published: boolean) {
    try {
      await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !published }),
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, published: !published } : p))
      );
      fetchData(); // Refresh stats
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== id));
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteChannel(id: string) {
    if (!confirm("Delete this community? This cannot be undone.")) return;
    try {
      await fetch(`/api/channels/${id}`, { method: "DELETE" });
      setChannels((prev) => prev.filter((c) => c.id !== id));
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  function isNewNotification(createdAt: string) {
    return new Date(createdAt).getTime() > now - 60 * 60 * 1000; // Last hour
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Business Dashboard</h1>
          <p className="mt-2 text-muted">Manage your products and communities</p>
        </div>
      </div>

      {/* Create Section */}
      <div className="mb-8 border-2 border-dashed border-accent bg-paper-alt p-6">
        <div className="flex flex-col flex-wrap lg:flex-nowrap lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Start a new business</h2>
            <p className="mt-1 text-sm text-muted">
              Create a digital product, SaaS tool, or community to start earning.
            </p>
          </div>
          <div className="flex gap-3">
             <Link
              href="/channel/new"
              className="press border-2 border-ink bg-paper px-6 py-3 font-bold text-ink hover:bg-paper-alt transition flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Create Community
            </Link>
            <Link
              href="/dashboard/new"
              className="press border-2 border-ink bg-accent px-6 py-3 font-bold text-accent-contrast hover:bg-accent-hover transition flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Create Product
            </Link>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse border-2 border-ink bg-paper-alt" />
            ))}
          </div>
          <div className="h-64 animate-pulse border-2 border-ink bg-paper-alt" />
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Total Revenue</p>
              <p className="mt-2 font-mono text-2xl font-bold text-accent tabular-nums">
                ${(stats?.totalRevenue ?? 0).toFixed(2)}
              </p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Total Sales</p>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular-nums">
                {stats?.totalSales ?? 0}
              </p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Products Live</p>
              <p className="mt-2 font-mono text-2xl font-bold text-success tabular-nums">
                {stats?.productsLive ?? 0}
              </p>
            </div>
            <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Customers</p>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular-nums">
                {stats?.customers ?? 0}
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Live Notifications */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] overflow-hidden">
                <div className="flex items-center justify-between border-b-2 border-ink bg-paper-alt px-4 py-3">
                  <h3 className="font-extrabold text-ink flex items-center gap-2 text-sm">
                    Live Notifications
                    <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-success" title="Live" />
                  </h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {sales.length === 0 ? (
                    <div className="p-6 text-center text-sm font-medium text-muted">
                      No sales yet. Share your products to get customers!
                    </div>
                  ) : (
                    <div className="divide-y divide-ink/15">
                      {sales.slice(0, 10).map((sale) => (
                        <div
                          key={sale.id}
                          className={`flex items-start gap-3 px-4 py-3 transition ${
                            isNewNotification(sale.createdAt) ? "bg-paper-alt" : ""
                          }`}
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-accent text-sm font-bold text-accent-contrast">
                            $
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-ink">
                              {sale.buyer.name} purchased
                            </p>
                            <p className="truncate text-xs text-muted">
                              {sale.product?.title || sale.channel?.name || "Access"}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {new Date(sale.createdAt).toLocaleString()}
                              {isNewNotification(sale.createdAt) && (
                                <span className="ml-2 border-2 border-ink bg-success px-1.5 py-0.5 text-[10px] font-extrabold text-success-contrast uppercase">
                                  New
                                </span>
                              )}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-sm font-bold text-accent tabular-nums">
                            ${sale.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Products + Sales */}
            <div className="lg:col-span-2 space-y-8">
              {/* My Businesses (Products + Channels) */}
              <div className="space-y-6">
                <div>
                  <h2 className="mb-4 text-lg font-extrabold text-ink">My Communities</h2>
                  {channels.length === 0 ? (
                    <div className="border-2 border-dashed border-ink bg-paper py-8 text-center">
                      <p className="text-muted text-sm font-medium">You haven&apos;t created any communities yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {channels.map((channel) => (
                        <div key={channel.id} className="flex items-center gap-4 border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)]">
                          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden border-2 border-ink bg-paper-alt flex items-center justify-center text-ink font-bold text-xl">
                            {channel.avatarUrl ? (
                              <img src={channel.avatarUrl} alt={channel.name} className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                            ) : channel.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-ink">{channel.name}</h3>
                            <p className="text-sm text-muted">
                              {channel.followersCount} members · {channel.category || "Community"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => deleteChannel(channel.id)} className="border-2 border-ink bg-danger px-3 py-1.5 text-xs font-bold text-danger-contrast hover:opacity-90 transition">
                              Delete
                            </button>
                            <Link href={`/business/home?type=community&id=${channel.id}`} className="press border-2 border-ink bg-accent px-4 py-1.5 text-xs font-bold text-accent-contrast hover:bg-accent-hover transition">
                              Dashboard
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="mb-4 text-lg font-extrabold text-ink">My Products</h2>
                  {products.length === 0 ? (
                    <div className="border-2 border-dashed border-ink bg-paper py-8 text-center">
                      <p className="text-muted text-sm font-medium">You haven&apos;t created any products yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {products.map((product) => (
                        <div key={product.id} className="flex items-center gap-4 border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)]">
                          <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden border-2 border-ink bg-paper-alt flex items-center justify-center text-ink font-bold text-xl">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xl">
                                {product.type === "saas" ? "💻" : product.type === "ebook" ? "📚" : "🎓"}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-ink">{product.title}</h3>
                            <p className="text-sm text-muted capitalize">
                              ${product.price.toFixed(2)} · {product._count.purchases} sales · {product.type}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`border-2 px-2 py-0.5 text-xs font-bold uppercase ${product.published ? "border-success bg-paper-alt text-success" : "border-ink bg-paper-alt text-muted"}`}>
                              {product.published ? "Live" : "Draft"}
                            </span>
                            <button onClick={() => togglePublish(product.id, product.published)} className="border-2 border-ink bg-paper-alt px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper transition">
                              {product.published ? "Unpublish" : "Publish"}
                            </button>
                            <Link href={`/dashboard/edit/${product.id}`} className="border-2 border-ink bg-paper-alt px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper transition">
                              Edit Details
                            </Link>
                            <button onClick={() => deleteProduct(product.id)} className="border-2 border-ink bg-danger px-3 py-1.5 text-xs font-bold text-danger-contrast hover:opacity-90 transition">
                              Delete
                            </button>
                            <Link href={`/business/home?type=product&id=${product.id}`} className="press border-2 border-ink bg-accent px-4 py-1.5 text-xs font-bold text-accent-contrast hover:bg-accent-hover transition">
                              Dashboard
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sales - Who Purchased */}
              <div>
                <h2 className="mb-4 text-lg font-extrabold text-ink">Sales History</h2>
                <div className="border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] overflow-hidden">
                  {sales.length === 0 ? (
                    <div className="p-8 text-center text-sm font-medium text-muted">
                      No purchases yet
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b-2 border-ink bg-ink text-paper text-left text-xs font-bold uppercase tracking-wider">
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Product</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink/15">
                          {sales.map((sale) => (
                            <tr key={sale.id} className="hover:bg-paper-alt transition text-sm">
                              <td className="px-4 py-3">
                                <p className="font-bold text-ink">{sale.buyer.name}</p>
                                <p className="text-xs text-muted">{sale.buyer.email}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-medium text-ink">{sale.product?.title || sale.channel?.name || "Item"}</p>
                                <span className="border border-ink bg-paper-alt px-1.5 py-0.5 text-[10px] font-bold capitalize text-muted">
                                  {sale.product?.type || "Community"}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono font-bold text-accent tabular-nums">
                                ${sale.amount.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-xs text-muted font-mono tabular-nums">
                                {new Date(sale.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
