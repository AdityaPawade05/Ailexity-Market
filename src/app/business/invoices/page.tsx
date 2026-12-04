"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSearchParams } from "next/navigation";

type Invoice = {
  id: string;
  amount: number;
  status: string;
  dueDate: string;
  description: string | null;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  product?: { title: string };
};

function InvoicesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId") || searchParams.get("id") || "";
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    customerName: "",
    customerEmail: "",
    description: "",
    dueDate: "",
  });

  const fetchInvoices = useCallback(() => {
    if (user) {
      const url = productId
        ? `/api/invoices?productId=${productId}`
        : "/api/invoices";

      fetch(url)
        .then(async (r) => {
          if (!r.ok) {
            const error = await r.text();
            throw new Error(error || `Request failed with status ${r.status}`);
          }
          return r.json();
        })
        .then((s) => setInvoices(Array.isArray(s) ? s : []))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, productId]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          productId: productId || null,
        }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchInvoices();
        setFormData({ amount: "", customerName: "", customerEmail: "", description: "", dueDate: "" });
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-8 font-sans w-full max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Invoices</h1>
          <p className="text-sm text-muted mt-1">Manage and send invoices to your customers.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="press flex items-center gap-2 border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast hover:bg-accent-hover transition"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Create invoice
        </button>
      </div>

      <div className="border-2 border-ink bg-paper overflow-x-auto shadow-[4px_4px_0_0_var(--ink)]">
        <div className="grid grid-cols-6 border-b border-ink bg-ink px-4 py-3 text-xs font-bold text-paper uppercase tracking-wide">
          <div className="col-span-1">Invoice ID</div>
          <div className="col-span-1">Customer</div>
          <div className="col-span-1">Amount</div>
          <div className="col-span-1">Due Date</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1">Created</div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
             <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent mx-auto" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center text-muted">No invoices found.</div>
        ) : (
          invoices.map((inv) => (
            <div key={inv.id} className="grid grid-cols-6 border-b border-ink/15 px-4 py-3 text-sm hover:bg-paper-alt transition">
              <div className="col-span-1 font-mono text-muted text-xs">#{inv.id.slice(-8)}</div>
              <div className="col-span-1">
                <div className="font-medium text-ink">{inv.customerName}</div>
                <div className="text-xs text-muted">{inv.customerEmail}</div>
              </div>
              <div className="col-span-1 font-mono font-semibold tabular-nums text-ink">${inv.amount.toFixed(2)}</div>
              <div className="col-span-1 font-mono tabular-nums text-muted">{new Date(inv.dueDate).toLocaleDateString()}</div>
              <div className="col-span-1">
                <span className={`border-2 px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${
                  inv.status === "paid" ? "border-success text-success" : "border-accent text-accent"
                }`}>
                  {inv.status}
                </span>
              </div>
              <div className="col-span-1 font-mono tabular-nums text-muted">{new Date(inv.createdAt).toLocaleDateString()}</div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--ink)]">
            <h2 className="text-xl font-extrabold text-ink mb-4">Create New Invoice</h2>
            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink">Customer Name</label>
                <input
                  required
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                  className="mt-1 w-full border-2 border-ink bg-paper p-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink">Customer Email</label>
                <input
                  required
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({...formData, customerEmail: e.target.value})}
                  className="mt-1 w-full border-2 border-ink bg-paper p-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink">Amount (USD)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="mt-1 w-full border-2 border-ink bg-paper p-2 text-sm font-mono tabular-nums text-ink outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink">Due Date</label>
                <input
                  required
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  className="mt-1 w-full border-2 border-ink bg-paper p-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="mt-1 w-full border-2 border-ink bg-paper p-2 text-sm text-ink outline-none focus:border-accent"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 border-2 border-ink bg-paper py-2 text-sm font-semibold text-ink hover:bg-paper-alt"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="press flex-1 border-2 border-ink bg-accent py-2 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={null}>
      <InvoicesContent />
    </Suspense>
  );
}
