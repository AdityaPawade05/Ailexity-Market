"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type TxType = "DEPOSIT" | "WITHDRAWAL" | "PURCHASE_DEBIT" | "SALE_CREDIT" | "TRANSFER_OUT" | "TRANSFER_IN" | "REFUND_CREDIT" | "REFUND_DEBIT";

interface WalletTransaction {
  id: string;
  type: TxType;
  amount: number;
  description: string | null;
  createdAt: string;
}

interface TransactionDetail {
  transaction: WalletTransaction;
  purchase: {
    id: string;
    amount: number;
    commissionAmount: number;
    sellerEarning: number;
    createdAt: string;
    product: { id: string; title: string; type: string } | null;
    channel: { id: string; name: string } | null;
    buyer: { id: string; name: string; email: string };
    seller: { id: string; name: string; email: string };
  } | null;
}

const TX_LABELS: Record<TxType, string> = {
  DEPOSIT: "Top Up",
  WITHDRAWAL: "Withdrawal",
  PURCHASE_DEBIT: "Purchase",
  SALE_CREDIT: "Sale Received",
  TRANSFER_OUT: "Sent",
  TRANSFER_IN: "Received",
  REFUND_CREDIT: "Refund Received",
  REFUND_DEBIT: "Refund Issued",
};

const TX_COLOR: Record<TxType, string> = {
  DEPOSIT: "text-success",
  WITHDRAWAL: "text-danger",
  PURCHASE_DEBIT: "text-danger",
  SALE_CREDIT: "text-success",
  TRANSFER_OUT: "text-danger",
  TRANSFER_IN: "text-success",
  REFUND_CREDIT: "text-success",
  REFUND_DEBIT: "text-danger",
};

const TX_SIGN: Record<TxType, string> = {
  DEPOSIT: "+",
  WITHDRAWAL: "-",
  PURCHASE_DEBIT: "-",
  SALE_CREDIT: "+",
  TRANSFER_OUT: "-",
  TRANSFER_IN: "+",
  REFUND_CREDIT: "+",
  REFUND_DEBIT: "-",
};

function BalancesContent() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type") || "product";
  const id = searchParams.get("id") || searchParams.get("productId") || "";

  const { walletBalance, refreshWallet: refreshWalletContext } = useAuth();
  const balance = walletBalance ?? 0;
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchedEntity, setFetchedEntity] = useState<{ id?: string; title?: string; name?: string } | null>(null);
  const [activeTab, setActiveTab] = useState("Balances");

  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [sendRecipient, setSendRecipient] = useState("");
  const [sendNote, setSendNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const [selectedTx, setSelectedTx] = useState<TransactionDetail | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);

  const showMessage = (text: string, ok = true) => {
    setMessage({ text, ok });
    setTimeout(() => setMessage(null), 3500);
  };

  const refreshWallet = useCallback(async () => {
    try {
      const [, txRes] = await Promise.all([
        refreshWalletContext(),
        fetch("/api/wallet/transactions"),
      ]);
      if (txRes.ok) {
        setTransactions(await txRes.json());
      }
    } finally {
      setLoading(false);
    }
  }, [refreshWalletContext]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  useEffect(() => {
    if (!id) return setFetchedEntity(null);
    const apiUrl = type === "community" ? `/api/channels/${id}` : `/api/products/${id}`;
    fetch(apiUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setFetchedEntity(d?.channel ?? d))
      .catch(console.error);
  }, [id, type]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowDepositModal(false);
        setShowWithdrawModal(false);
        setShowSendModal(false);
        setShowOptionsMenu(false);
        setSelectedTx(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return showMessage("Please enter a valid amount.", false);
    setActionLoading(true);
    try {
      const res = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) return showMessage(data.error || "Deposit failed.", false);
      setDepositAmount("");
      setShowDepositModal(false);
      showMessage(`Deposited $${amount.toFixed(2)} successfully.`);
      refreshWallet();
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) return showMessage("Please enter a valid amount.", false);
    setActionLoading(true);
    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) return showMessage(data.error || "Withdrawal failed.", false);
      setWithdrawAmount("");
      setShowWithdrawModal(false);
      showMessage(`Withdrew $${amount.toFixed(2)} successfully.`);
      refreshWallet();
    } finally {
      setActionLoading(false);
    }
  };

  const handleSend = async () => {
    const amount = parseFloat(sendAmount);
    if (!amount || amount <= 0) return showMessage("Please enter a valid amount.", false);
    if (!sendRecipient.trim()) return showMessage("Please enter a recipient email.", false);
    setActionLoading(true);
    try {
      const res = await fetch("/api/wallet/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientEmail: sendRecipient.trim(), amount, note: sendNote }),
      });
      const data = await res.json();
      if (!res.ok) return showMessage(data.error || "Transfer failed.", false);
      setSendAmount("");
      setSendRecipient("");
      setSendNote("");
      setShowSendModal(false);
      showMessage(`Sent $${amount.toFixed(2)} to ${sendRecipient.trim()}.`);
      refreshWallet();
    } finally {
      setActionLoading(false);
    }
  };

  const openReceipt = async (txId: string) => {
    setReceiptLoading(true);
    setSelectedTx(null);
    try {
      const res = await fetch(`/api/wallet/transactions/${txId}`);
      if (res.ok) {
        setSelectedTx(await res.json());
      }
    } finally {
      setReceiptLoading(false);
    }
  };

  const entityTitle = fetchedEntity ? fetchedEntity.title || fetchedEntity.name : "";
  const pageTitle = fetchedEntity ? `Balances — ${entityTitle}` : "Balances";

  const withdrawals = transactions.filter((t) => t.type === "WITHDRAWAL");
  const deposits = transactions.filter((t) => t.type === "DEPOSIT");
  const transfers = transactions.filter((t) => t.type === "TRANSFER_OUT" || t.type === "TRANSFER_IN");

  return (
    <div className="p-8 font-sans w-full max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-ink">{pageTitle}</h1>
        <p className="text-sm text-muted mt-1">
          {fetchedEntity
            ? `Financial balances for ${entityTitle}.`
            : "Your wallet — deposit funds, buy products, and collect earnings."}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-sm font-semibold text-muted">Total balance</h2>
              <div className="font-mono text-3xl font-extrabold tabular-nums text-ink flex items-baseline gap-2">
                ${balance.toFixed(2)}{" "}
                <span className="text-xl text-muted font-medium">USD</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDepositModal(true)}
                className="flex items-center gap-2 border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Deposit
              </button>
              <button
                onClick={() => setShowWithdrawModal(true)}
                className="flex items-center gap-2 border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Withdraw
              </button>
              <button
                onClick={() => setShowSendModal(true)}
                className="flex items-center gap-2 border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
                Send
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                  className="border-2 border-ink bg-paper p-2 text-ink hover:bg-paper-alt transition"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
                {showOptionsMenu && (
                  <div className="absolute right-0 mt-2 w-48 border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] z-10">
                    <button className="w-full px-4 py-2 text-left text-sm text-ink hover:bg-paper-alt">Contact support</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6 flex gap-6 border-b border-ink/15">
            {["Balances", "All activity", "Transfers", "Withdrawals", "Top ups"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "border-b-2 border-accent text-ink"
                    : "border-b-2 border-transparent text-muted hover:text-ink"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {message && (
            <div
              className={`mb-4 border-2 px-4 py-2 text-sm font-bold ${
                message.ok
                  ? "border-success bg-paper-alt text-success"
                  : "border-danger bg-danger-contrast text-danger"
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="space-y-4">
            {activeTab === "Balances" && (
              <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
                <h3 className="text-lg font-bold text-ink mb-1">Cash</h3>
                <p className="text-sm text-muted mb-4">
                  Available to spend on products or to withdraw.
                </p>
                <div className="flex items-center justify-between py-4 border-t border-ink/15">
                  <span className="text-sm font-medium text-muted">Available balance</span>
                  <span className="font-mono text-xl font-bold tabular-nums text-ink">${balance.toFixed(2)}</span>
                </div>
                <div className="mt-4 bg-paper-alt border-2 border-accent p-4 text-sm text-ink">
                  <strong className="text-accent">How it works:</strong> Deposit funds to your wallet, then use them to purchase products. When you make a sale, 90% of the price is credited to your wallet instantly. Ailexity takes a 10% platform fee.
                </div>
              </div>
            )}

            {activeTab === "All activity" && (
              <TransactionList transactions={transactions} emptyLabel="No activity yet." onSelect={openReceipt} />
            )}

            {activeTab === "Transfers" && (
              <TransactionList transactions={transfers} emptyLabel="No transfers yet." onSelect={openReceipt} />
            )}

            {activeTab === "Withdrawals" && (
              <TransactionList transactions={withdrawals} emptyLabel="No withdrawals yet." onSelect={openReceipt} />
            )}

            {activeTab === "Top ups" && (
              <TransactionList transactions={deposits} emptyLabel="No top-ups yet." onSelect={openReceipt} />
            )}
          </div>
        </>
      )}

      {/* Deposit Modal */}
      {showDepositModal && (
        <Modal title="Deposit Funds" onClose={() => setShowDepositModal(false)}>
          <input
            type="number"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="Enter amount (USD)"
            className="w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-mono tabular-nums text-ink focus:border-accent focus:outline-none mb-4"
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowDepositModal(false)} className="px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
              Cancel
            </button>
            <button
              onClick={handleDeposit}
              disabled={actionLoading}
              className="press border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {actionLoading ? "Processing..." : "Deposit"}
            </button>
          </div>
        </Modal>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <Modal title="Withdraw Funds" onClose={() => setShowWithdrawModal(false)}>
          <p className="text-sm text-muted mb-3">Available: <strong className="font-mono tabular-nums text-ink">${balance.toFixed(2)}</strong></p>
          <input
            type="number"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="Enter amount (USD)"
            className="w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-mono tabular-nums text-ink focus:border-accent focus:outline-none mb-4"
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowWithdrawModal(false)} className="px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
              Cancel
            </button>
            <button
              onClick={handleWithdraw}
              disabled={actionLoading}
              className="press border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {actionLoading ? "Processing..." : "Withdraw"}
            </button>
          </div>
        </Modal>
      )}

      {/* Send Modal */}
      {showSendModal && (
        <Modal title="Send Money" onClose={() => setShowSendModal(false)}>
          <p className="text-sm text-muted mb-3">Available: <strong className="font-mono tabular-nums text-ink">${balance.toFixed(2)}</strong></p>
          <input
            type="email"
            value={sendRecipient}
            onChange={(e) => setSendRecipient(e.target.value)}
            placeholder="Recipient's email"
            className="w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none mb-3"
            autoFocus
          />
          <input
            type="number"
            value={sendAmount}
            onChange={(e) => setSendAmount(e.target.value)}
            placeholder="Enter amount (USD)"
            className="w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-mono tabular-nums text-ink focus:border-accent focus:outline-none mb-3"
          />
          <input
            type="text"
            value={sendNote}
            onChange={(e) => setSendNote(e.target.value)}
            placeholder="Add a note (optional)"
            className="w-full border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none mb-4"
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowSendModal(false)} className="px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={actionLoading}
              className="press border-2 border-ink bg-accent px-4 py-2 text-sm font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {actionLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </Modal>
      )}

      {/* Receipt Modal */}
      {(receiptLoading || selectedTx) && (
        <Modal title="Transaction Receipt" onClose={() => setSelectedTx(null)}>
          {receiptLoading ? (
            <div className="h-32 animate-pulse bg-paper-alt" />
          ) : selectedTx ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Type</span>
                <span className="font-medium text-ink">{TX_LABELS[selectedTx.transaction.type] ?? selectedTx.transaction.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Amount</span>
                <span className={`font-mono font-semibold tabular-nums ${TX_COLOR[selectedTx.transaction.type]}`}>
                  {TX_SIGN[selectedTx.transaction.type]}${selectedTx.transaction.amount.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Date</span>
                <span className="text-ink">{new Date(selectedTx.transaction.createdAt).toLocaleString()}</span>
              </div>
              {selectedTx.transaction.description && (
                <div>
                  <span className="text-muted">Description</span>
                  <p className="mt-1 text-ink">{selectedTx.transaction.description}</p>
                </div>
              )}
              {selectedTx.purchase && (
                <>
                  <hr className="border-ink/15" />
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Item</span>
                    <span className="font-medium text-ink">
                      {selectedTx.purchase.product?.title ?? selectedTx.purchase.channel?.name ?? "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Buyer</span>
                    <span className="text-ink">{selectedTx.purchase.buyer.name} ({selectedTx.purchase.buyer.email})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Seller</span>
                    <span className="text-ink">{selectedTx.purchase.seller.name} ({selectedTx.purchase.seller.email})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Total price</span>
                    <span className="font-mono tabular-nums text-ink">${selectedTx.purchase.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Platform fee (10%)</span>
                    <span className="font-mono tabular-nums text-ink">${selectedTx.purchase.commissionAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Seller earning</span>
                    <span className="font-mono tabular-nums text-ink">${selectedTx.purchase.sellerEarning.toFixed(2)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedTx(null)} className="border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt">
                  Close
                </button>
              </div>
            </div>
          ) : null}
        </Modal>
      )}
    </div>
  );
}

function TransactionList({
  transactions,
  emptyLabel,
  onSelect,
}: {
  transactions: WalletTransaction[];
  emptyLabel: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_var(--ink)]">
      {transactions.length === 0 ? (
        <div className="text-center text-sm text-muted py-8">{emptyLabel}</div>
      ) : (
        <ul className="divide-y divide-ink/15">
          {transactions.map((tx) => (
            <li
              key={tx.id}
              onClick={() => onSelect?.(tx.id)}
              className={`flex items-center justify-between py-3 ${onSelect ? "cursor-pointer hover:bg-paper-alt -mx-2 px-2 transition" : ""}`}
            >
              <div>
                <p className="text-sm font-medium text-ink">
                  {TX_LABELS[tx.type as TxType] ?? tx.type}
                </p>
                {tx.description && (
                  <p className="text-xs text-muted mt-0.5">{tx.description}</p>
                )}
                <p className="text-xs text-muted mt-0.5">
                  {new Date(tx.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <span className={`font-mono text-sm font-semibold tabular-nums ${TX_COLOR[tx.type as TxType] ?? "text-ink"}`}>
                {TX_SIGN[tx.type as TxType]}${tx.amount.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm border-2 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted hover:text-ink"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function BalancesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </div>
      }
    >
      <BalancesContent />
    </Suspense>
  );
}
