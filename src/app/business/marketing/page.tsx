"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const tabs = [
  "Overview",
  "Creatives",
  "Audiences",
  "Connections",
  "Discount codes",
  "Affiliate links",
  "Announcements",
];

type Product = { id: string; title: string };

type DiscountCodeRow = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxRedemptions: number | null;
  timesRedeemed: number;
  active: boolean;
  expiresAt: string | null;
  product: { id: string; title: string } | null;
};

type AffiliateLinkRow = {
  id: string;
  code: string;
  commissionRate: number;
  clicks: number;
  conversions: number;
  totalEarned: number;
  active: boolean;
  product: { id: string; title: string };
  affiliateUser: { id: string; name: string; email: string } | null;
};

type CampaignRow = {
  id: string;
  subject: string;
  message: string;
  recipientCount: number;
  createdAt: string;
};

type Creative = { id: string; name: string; assetUrl: string | null; createdAt: string };

type OverviewData = {
  grossRevenue: number;
  clicks: number;
  conversions: number;
  affiliateLinksCount: number;
  affiliateEarned: number;
  discountCodesCount: number;
  discountRedemptions: number;
  campaignsSent: number;
  campaignRecipients: number;
};

function MarketingContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState(() => {
    const fromUrl = searchParams.get("tab");
    return fromUrl && tabs.includes(fromUrl) ? fromUrl : "Overview";
  });

  const [isWaitlistApplied, setIsWaitlistApplied] = useState(false);
  const [campaignStatus, setCampaignStatus] = useState<"inactive" | "active" | "paused">("inactive");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [creatives, setCreatives] = useState<Creative[]>([]);
  const [creativeForm, setCreativeForm] = useState({ name: "", assetUrl: "" });
  const [audience, setAudience] = useState("All buyers");
  const [audienceCounts, setAudienceCounts] = useState<Record<string, number> | null>(null);
  const [connections, setConnections] = useState({ facebook: false, google: false, instagram: false });
  const [message, setMessage] = useState<string | null>(null);

  const [origin, setOrigin] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const [discountCodes, setDiscountCodes] = useState<DiscountCodeRow[]>([]);
  const [codeForm, setCodeForm] = useState({
    code: "",
    productId: "",
    type: "PERCENT" as "PERCENT" | "FIXED",
    value: "",
    maxRedemptions: "",
    expiresAt: "",
  });

  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLinkRow[]>([]);
  const [linkForm, setLinkForm] = useState({ productId: "", affiliateEmail: "", commissionRate: "10" });

  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [campaignForm, setCampaignForm] = useState({ subject: "", message: "" });
  const [followerCount, setFollowerCount] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  const showMessage = (value: string) => {
    setMessage(value);
    setTimeout(() => setMessage(null), 3000);
  };

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch("/api/my-products")
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  }, []);

  async function loadDiscountCodes() {
    const res = await fetch("/api/marketing/discount-codes");
    const data = await res.json();
    if (res.ok) setDiscountCodes(data.codes || []);
  }

  async function loadAffiliateLinks() {
    const res = await fetch("/api/marketing/affiliate-links");
    const data = await res.json();
    if (res.ok) setAffiliateLinks(data.links || []);
  }

  async function loadCampaigns() {
    const res = await fetch("/api/marketing/email-campaigns");
    const data = await res.json();
    if (res.ok) setCampaigns(data.campaigns || []);
  }

  async function loadOverview() {
    const res = await fetch("/api/marketing/overview");
    const data = await res.json();
    if (res.ok) setOverview(data);
  }

  async function loadCreatives() {
    const res = await fetch("/api/marketing/creatives");
    const data = await res.json();
    if (res.ok) setCreatives(data.creatives || []);
  }

  async function loadSettings() {
    const res = await fetch("/api/marketing/settings");
    const data = await res.json();
    if (res.ok) {
      setAudience(data.audiencePreset);
      setConnections({
        facebook: data.facebookConnected,
        google: data.googleConnected,
        instagram: data.instagramConnected,
      });
    }
  }

  async function loadAudienceCounts() {
    const res = await fetch("/api/marketing/audiences");
    const data = await res.json();
    if (res.ok) setAudienceCounts(data);
  }

  useEffect(() => {
    if (activeTab === "Overview") loadOverview();
    if (activeTab === "Creatives") loadCreatives();
    if (activeTab === "Audiences") {
      loadSettings();
      loadAudienceCounts();
    }
    if (activeTab === "Connections") loadSettings();
    if (activeTab === "Discount codes") loadDiscountCodes();
    if (activeTab === "Affiliate links") loadAffiliateLinks();
    if (activeTab === "Announcements") {
      loadCampaigns();
      if (user) {
        fetch(`/api/profiles/${user.id}`)
          .then((res) => res.json())
          .then((data) => setFollowerCount(data.stats?.followersCount ?? 0))
          .catch(() => setFollowerCount(null));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  async function handleCreateCode(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/marketing/discount-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: codeForm.code,
        productId: codeForm.productId || undefined,
        type: codeForm.type,
        value: Number(codeForm.value),
        maxRedemptions: codeForm.maxRedemptions || undefined,
        expiresAt: codeForm.expiresAt || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || "Failed to create discount code");
      return;
    }
    setCodeForm({ code: "", productId: "", type: "PERCENT", value: "", maxRedemptions: "", expiresAt: "" });
    showMessage(`Discount code ${data.code} created.`);
    loadDiscountCodes();
  }

  async function toggleCode(id: string, active: boolean) {
    await fetch(`/api/marketing/discount-codes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    loadDiscountCodes();
  }

  async function deleteCode(id: string) {
    await fetch(`/api/marketing/discount-codes/${id}`, { method: "DELETE" });
    loadDiscountCodes();
  }

  async function handleCreateLink(e: FormEvent) {
    e.preventDefault();
    if (!linkForm.productId) {
      showMessage("Choose a product first");
      return;
    }
    const res = await fetch("/api/marketing/affiliate-links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: linkForm.productId,
        affiliateEmail: linkForm.affiliateEmail || undefined,
        commissionRate: linkForm.commissionRate ? Number(linkForm.commissionRate) / 100 : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || "Failed to create affiliate link");
      return;
    }
    setLinkForm({ productId: "", affiliateEmail: "", commissionRate: "10" });
    showMessage("Affiliate link created.");
    loadAffiliateLinks();
  }

  async function toggleLink(id: string, active: boolean) {
    await fetch(`/api/marketing/affiliate-links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    loadAffiliateLinks();
  }

  async function deleteLink(id: string) {
    await fetch(`/api/marketing/affiliate-links/${id}`, { method: "DELETE" });
    loadAffiliateLinks();
  }

  async function handleSendCampaign(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/marketing/email-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaignForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showMessage(data.error || "Failed to send announcement");
        return;
      }
      setCampaignForm({ subject: "", message: "" });
      showMessage(`Announcement queued for ${data.campaign.recipientCount} followers.`);
      loadCampaigns();
    } finally {
      setSending(false);
    }
  }

  const handleApplyForWaitlist = () => {
    if (isWaitlistApplied) {
      showMessage("Already on waitlist!");
      return;
    }
    setIsWaitlistApplied(true);
    showMessage("Success! You are on the waitlist for Ailexity ads.");
  };

  const handleLaunchCampaign = () => {
    if (campaignStatus === "inactive" || campaignStatus === "paused") {
      setCampaignStatus("active");
      showMessage("Campaign launched and now live!");
      return;
    }

    setCampaignStatus("paused");
    showMessage("Campaign paused. Click launch to resume.");
  };

  async function handleAddCreative(e: FormEvent) {
    e.preventDefault();
    if (!creativeForm.name.trim()) return;
    const res = await fetch("/api/marketing/creatives", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: creativeForm.name,
        assetUrl: creativeForm.assetUrl || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || "Failed to add creative");
      return;
    }
    setCreativeForm({ name: "", assetUrl: "" });
    showMessage(`Added ${data.name}.`);
    loadCreatives();
  }

  async function deleteCreative(id: string, name: string) {
    await fetch(`/api/marketing/creatives/${id}`, { method: "DELETE" });
    showMessage(`${name} removed`);
    loadCreatives();
  }

  const connectionFieldMap = {
    facebook: "facebookConnected",
    google: "googleConnected",
    instagram: "instagramConnected",
  } as const;

  async function toggleConnection(key: keyof typeof connections) {
    const nextValue = !connections[key];
    setConnections((prev) => ({ ...prev, [key]: nextValue }));
    showMessage(`${key.charAt(0).toUpperCase() + key.slice(1)} connection ${nextValue ? "enabled" : "disabled"}`);
    await fetch("/api/marketing/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [connectionFieldMap[key]]: nextValue }),
    });
  }

  async function setAudiencePreset(option: string) {
    setAudience(option);
    showMessage(`Audience changed to ${option}.`);
    await fetch("/api/marketing/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audiencePreset: option }),
    });
  }

  return (
    <div className="p-8 font-sans w-full max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink mb-1">Ads</h1>
          <p className="text-sm text-muted max-w-xl">
            Reach millions through Ailexity ads. Target high intent users via search, discovery, and our other social surfaces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleApplyForWaitlist}
            className="border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt"
          >
            {isWaitlistApplied ? "Waitlist applied" : "+ Apply for waitlist"}
          </button>
          <button
            onClick={handleLaunchCampaign}
            className="press bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
          >
            {campaignStatus === "inactive" && "Launch campaign"}
            {campaignStatus === "active" && "Pause campaign"}
            {campaignStatus === "paused" && "Resume campaign"}
          </button>
          <span className="border-2 border-accent bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">
            Status: {campaignStatus === "inactive" ? "Not started" : campaignStatus === "active" ? "Live" : "Paused"}
          </span>
        </div>
      </div>

      <div className="mb-6 border-b-2 border-ink">
        <nav className="flex gap-2 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-bold ${activeTab === tab ? "border-b-2 border-accent text-ink" : "border-b-2 border-transparent text-muted hover:text-ink"}`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {message && (
        <div className="mb-4 border-2 border-success bg-paper-alt px-4 py-2 text-sm font-bold text-success">
          {message}
        </div>
      )}

      <section className="bg-paper border-2 border-ink p-6 shadow-[4px_4px_0_0_var(--ink)]">
        {activeTab === "Overview" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Overview</h2>
            <p className="text-sm text-muted mb-4">
              Real totals from your discount codes, affiliate links, and email campaigns.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="border-2 border-ink p-4">
                <div className="text-xs text-muted uppercase mb-1">Gross revenue</div>
                <div className="text-2xl font-bold text-ink font-mono tabular-nums">${(overview?.grossRevenue ?? 0).toFixed(2)}</div>
                <div className="text-xs text-muted mt-1">Attributed to discount codes &amp; affiliate links</div>
              </div>
              <div className="border-2 border-ink p-4">
                <div className="text-xs text-muted uppercase mb-1">Clicks</div>
                <div className="text-2xl font-bold text-ink font-mono tabular-nums">{overview?.clicks ?? 0}</div>
                <div className="text-xs text-muted mt-1">Across {overview?.affiliateLinksCount ?? 0} affiliate links</div>
              </div>
              <div className="border-2 border-ink p-4">
                <div className="text-xs text-muted uppercase mb-1">Conversions</div>
                <div className="text-2xl font-bold text-ink font-mono tabular-nums">{overview?.conversions ?? 0}</div>
                <div className="text-xs text-muted mt-1">{overview?.discountRedemptions ?? 0} discount redemptions</div>
              </div>
            </div>
            <button
              onClick={handleLaunchCampaign}
              className="press bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
            >
              {campaignStatus === "active" ? "Pause campaign in overview" : "Launch campaign in overview"}
            </button>
          </div>
        )}

        {activeTab === "Creatives" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Creatives</h2>
            <p className="text-sm text-muted">Upload assets and craft compelling ad copy for your products.</p>

            <form onSubmit={handleAddCreative} className="mt-4 flex flex-col sm:flex-row gap-2">
              <input
                required
                placeholder="Creative name (e.g. Hero Banner)"
                value={creativeForm.name}
                onChange={(e) => setCreativeForm((f) => ({ ...f, name: e.target.value }))}
                className="flex-1 border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <input
                placeholder="Asset URL (optional)"
                value={creativeForm.assetUrl}
                onChange={(e) => setCreativeForm((f) => ({ ...f, assetUrl: e.target.value }))}
                className="flex-1 border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-alt whitespace-nowrap"
              >
                + Add creative
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {creatives.length === 0 ? (
                <p className="text-sm text-muted">No creatives yet.</p>
              ) : (
                creatives.map((c) => (
                  <div key={c.id} className="flex items-center justify-between border-2 border-ink p-3">
                    <div>
                      <div className="font-medium text-ink">{c.name}</div>
                      {c.assetUrl && (
                        <a
                          href={c.assetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-accent hover:text-accent-hover hover:underline"
                        >
                          {c.assetUrl}
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => deleteCreative(c.id, c.name)}
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Audiences" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Audiences</h2>
            <p className="text-sm text-muted">Choose targeting rules for your campaign segments.</p>
            <div className="mt-3 space-y-2">
              {['All buyers', 'Repeat buyers', 'New visitors', 'High intent'].map((option) => (
                <button
                  key={option}
                  onClick={() => setAudiencePreset(option)}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${audience === option ? 'bg-ink text-paper font-semibold' : 'bg-paper text-ink border-2 border-ink hover:bg-paper-alt'}`}
                >
                  <span>{option}</span>
                  <span className={`text-xs font-mono tabular-nums ${audience === option ? 'text-paper/70' : 'text-muted'}`}>
                    {audienceCounts ? `${audienceCounts[option] ?? 0} buyer${audienceCounts[option] === 1 ? "" : "s"}` : ""}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-4">
              <span className="text-xs text-muted">Selected audience:</span> <span className="font-semibold text-ink">{audience}</span>
            </div>
          </div>
        )}

        {activeTab === "Connections" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Connections</h2>
            <p className="text-sm text-muted">Connect with partners and monitor campaign performance feeds.</p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.keys(connections).map((key) => {
                const k = key as keyof typeof connections;
                return (
                  <button
                    key={k}
                    onClick={() => toggleConnection(k)}
                    className={`px-3 py-2 text-sm font-semibold ${connections[k] ? 'border-2 border-success bg-paper-alt text-success' : 'border-2 border-ink bg-paper text-ink hover:bg-paper-alt'}`}
                  >
                    {k.charAt(0).toUpperCase() + k.slice(1)}: {connections[k] ? 'Connected' : 'Not connected'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "Discount codes" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Discount codes</h2>
            <p className="text-sm text-muted mb-4">
              Create coupon codes buyers can apply at checkout for a real price reduction.
            </p>

            <form onSubmit={handleCreateCode} className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              <input
                required
                placeholder="CODE"
                value={codeForm.code}
                onChange={(e) => setCodeForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm uppercase focus:border-accent focus:outline-none"
              />
              <select
                value={codeForm.productId}
                onChange={(e) => setCodeForm((f) => ({ ...f, productId: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="">All products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
              <select
                value={codeForm.type}
                onChange={(e) => setCodeForm((f) => ({ ...f, type: e.target.value as "PERCENT" | "FIXED" }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="PERCENT">Percent off</option>
                <option value="FIXED">Fixed amount off</option>
              </select>
              <input
                required
                type="number"
                min={1}
                placeholder={codeForm.type === "PERCENT" ? "% off (1-100)" : "$ off"}
                value={codeForm.value}
                onChange={(e) => setCodeForm((f) => ({ ...f, value: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <input
                type="number"
                min={1}
                placeholder="Max redemptions (optional)"
                value={codeForm.maxRedemptions}
                onChange={(e) => setCodeForm((f) => ({ ...f, maxRedemptions: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <input
                type="date"
                value={codeForm.expiresAt}
                onChange={(e) => setCodeForm((f) => ({ ...f, expiresAt: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="press col-span-2 sm:col-span-1 bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Create code
              </button>
            </form>

            {discountCodes.length === 0 ? (
              <p className="text-sm text-muted">No discount codes yet.</p>
            ) : (
              <div className="border-2 border-ink overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide bg-ink text-paper">
                      <th className="py-2 pl-3 pr-3">Code</th>
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Discount</th>
                      <th className="py-2 pr-3">Used</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {discountCodes.map((c) => (
                      <tr key={c.id} className="border-b border-ink/15">
                        <td className="py-2 pl-3 pr-3 font-mono">{c.code}</td>
                        <td className="py-2 pr-3">{c.product?.title || "All products"}</td>
                        <td className="py-2 pr-3 font-mono tabular-nums">
                          {c.type === "PERCENT" ? `${c.value}%` : `$${c.value.toFixed(2)}`}
                        </td>
                        <td className="py-2 pr-3 font-mono tabular-nums">
                          {c.timesRedeemed}{c.maxRedemptions !== null ? ` / ${c.maxRedemptions}` : ""}
                        </td>
                        <td className="py-2 pr-3">
                          <span className={c.active ? "border-2 border-success px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-success" : "border-2 border-ink/30 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-muted"}>
                            {c.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-right space-x-3">
                          <button onClick={() => toggleCode(c.id, c.active)} className="text-xs text-muted hover:text-ink">
                            {c.active ? "Deactivate" : "Activate"}
                          </button>
                          <button onClick={() => deleteCode(c.id)} className="text-xs text-danger hover:underline">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "Affiliate links" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Affiliate links</h2>
            <p className="text-sm text-muted mb-4">
              Generate a trackable link for a product. Optionally assign it to an Ailexity account to pay a commission on every sale it drives.
            </p>

            <form onSubmit={handleCreateLink} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <select
                value={linkForm.productId}
                onChange={(e) => setLinkForm((f) => ({ ...f, productId: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="">Choose product...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
              <input
                type="email"
                placeholder="Affiliate email (optional)"
                value={linkForm.affiliateEmail}
                onChange={(e) => setLinkForm((f) => ({ ...f, affiliateEmail: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <input
                type="number"
                min={1}
                max={100}
                placeholder="Commission %"
                value={linkForm.commissionRate}
                onChange={(e) => setLinkForm((f) => ({ ...f, commissionRate: e.target.value }))}
                className="border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="press bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Create link
              </button>
            </form>

            {affiliateLinks.length === 0 ? (
              <p className="text-sm text-muted">No affiliate links yet.</p>
            ) : (
              <div className="border-2 border-ink overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide bg-ink text-paper">
                      <th className="py-2 pl-3 pr-3">Link</th>
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Affiliate</th>
                      <th className="py-2 pr-3">Rate</th>
                      <th className="py-2 pr-3">Clicks</th>
                      <th className="py-2 pr-3">Sales</th>
                      <th className="py-2 pr-3">Earned</th>
                      <th className="py-2 pr-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {affiliateLinks.map((l) => {
                      const shareUrl = `${origin}/products/${l.product.id}?aff=${l.code}`;
                      return (
                        <tr key={l.id} className="border-b border-ink/15">
                          <td className="py-2 pl-3 pr-3">
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(shareUrl);
                                showMessage("Link copied!");
                              }}
                              className="font-mono text-xs text-accent hover:text-accent-hover hover:underline"
                              title={shareUrl}
                            >
                              {l.code}
                            </button>
                          </td>
                          <td className="py-2 pr-3">{l.product.title}</td>
                          <td className="py-2 pr-3">
                            {l.affiliateUser ? l.affiliateUser.name : "Tracking only"}
                          </td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{Math.round(l.commissionRate * 100)}%</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{l.clicks}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{l.conversions}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">${l.totalEarned.toFixed(2)}</td>
                          <td className="py-2 pr-3 text-right space-x-3">
                            <button onClick={() => toggleLink(l.id, l.active)} className="text-xs text-muted hover:text-ink">
                              {l.active ? "Deactivate" : "Activate"}
                            </button>
                            <button onClick={() => deleteLink(l.id)} className="text-xs text-danger hover:underline">
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "Announcements" && (
          <div>
            <h2 className="text-lg font-bold text-ink mb-3">Announcements</h2>
            <p className="text-sm text-muted mb-4">
              Send an email to everyone who follows you on Ailexity Market
              {followerCount !== null && ` (${followerCount} follower${followerCount === 1 ? "" : "s"})`}.
            </p>

            <form onSubmit={handleSendCampaign} className="space-y-3 mb-6">
              <input
                required
                placeholder="Subject"
                value={campaignForm.subject}
                onChange={(e) => setCampaignForm((f) => ({ ...f, subject: e.target.value }))}
                className="w-full border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <textarea
                required
                placeholder="Write your announcement..."
                value={campaignForm.message}
                onChange={(e) => setCampaignForm((f) => ({ ...f, message: e.target.value }))}
                rows={5}
                className="w-full border-2 border-ink bg-paper text-ink px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || followerCount === 0}
                className="press bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send to followers"}
              </button>
            </form>

            {campaigns.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-ink mb-2">Send history</h3>
                <div className="space-y-2">
                  {campaigns.map((c) => (
                    <div key={c.id} className="border-2 border-ink p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink">{c.subject}</span>
                        <span className="text-xs text-muted">
                          {new Date(c.createdAt).toLocaleDateString()} · {c.recipientCount} recipients
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function BusinessMarketingPage() {
  return (
    <Suspense fallback={null}>
      <MarketingContent />
    </Suspense>
  );
}
