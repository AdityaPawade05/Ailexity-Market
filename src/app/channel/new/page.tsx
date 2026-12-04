"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

function CreateContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [creationType, setCreationType] = useState<"channel" | "community">(
    searchParams.get("type") === "community" ? "community" : "channel"
  );

  // Channel state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0");

  // Community state
  const [communityName, setCommunityName] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");
  const [communityCategory, setCommunityCategory] = useState("Business");
  const [communityAvatarUrl, setCommunityAvatarUrl] = useState("");
  const [communityCoverImageUrl, setCommunityCoverImageUrl] = useState("");

  // Community flow: "details" -> "integration"
  const [communityStep, setCommunityStep] = useState<"details" | "integration">("details");
  const [createdCommunityId, setCreatedCommunityId] = useState("");
  const [integration, setIntegration] = useState<"none" | "discord" | "telegram">("none");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (loading) return null;
  if (!user) {
    router.push("/login");
    return null;
  }

  async function handleChannelSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          coverImageUrl,
          avatarUrl,
          category: category || null,
          price,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create channel");
        return;
      }
      router.push(`/channel/${data.id}`);
    } catch {
      setError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCommunitySubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: communityName,
          description: communityDescription,
          category: communityCategory,
          avatarUrl: communityAvatarUrl,
          coverImageUrl: communityCoverImageUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create community");
      }

      const community = await res.json();
      setCreatedCommunityId(community.id);
      setCommunityStep("integration");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function finishIntegration() {
    if (integration === "none") {
      router.push(`/communities/${createdCommunityId}/manage`);
    } else {
      router.push(`/communities/${createdCommunityId}/integrations?setup=${integration}`);
    }
  }

  const showTabs = communityStep === "details";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-6">
      {/* Navigation & Header */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)] active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold text-ink tracking-tight">Create New</h1>
        <p className="mt-1 text-sm text-muted">
          Launch a paid/free broadcast channel or start a membership community.
        </p>
      </div>

      {/* Tabs */}
      {showTabs && (
        <div className="flex gap-2 border-2 border-ink bg-paper-alt p-1.5 shadow-[4px_4px_0_0_var(--ink)]">
          <button
            onClick={() => setCreationType("channel")}
            className={`flex-1 py-3 text-sm font-bold border-2 transition-all ${
              creationType === "channel"
                ? "bg-ink text-paper border-ink shadow-[2px_2px_0_0_var(--accent)]"
                : "bg-paper text-ink border-transparent hover:bg-paper-alt"
            }`}
          >
            💬 Create Broadcast Channel
          </button>
          <button
            onClick={() => setCreationType("community")}
            className={`flex-1 py-3 text-sm font-bold border-2 transition-all ${
              creationType === "community"
                ? "bg-ink text-paper border-ink shadow-[2px_2px_0_0_var(--accent)]"
                : "bg-paper text-ink border-transparent hover:bg-paper-alt"
            }`}
          >
            ✨ Create Community
          </button>
        </div>
      )}

      {/* Channel Form */}
      {creationType === "channel" && (
        <form
          onSubmit={handleChannelSubmit}
          className="space-y-5 border-2 border-ink bg-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--ink)]"
        >
          {error && (
            <div className="border-2 border-danger bg-danger-contrast p-3 text-sm font-bold text-danger">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Channel Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., Tech Insights & Market Signals"
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What will subscribers receive in this channel?"
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-bold focus:border-accent focus:outline-none"
              >
                <option value="">Select category (optional)</option>
                <option value="Technology">Technology</option>
                <option value="Business">Business</option>
                <option value="Education">Education</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Sports">Sports</option>
                <option value="Health">Health</option>
                <option value="Science">Science</option>
                <option value="Art">Art</option>
                <option value="Music">Music</option>
                <option value="Gaming">Gaming</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1">
                Entry Price (USD)
              </label>
              <p className="text-xs text-muted mb-1.5">Leave 0 for free access.</p>
              <div className="relative">
                <span className="absolute left-4 top-3 font-bold text-ink">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border-2 border-ink bg-paper py-3 pl-8 pr-4 text-ink font-bold focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Cover Image URL
            </label>
            <input
              type="url"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Avatar URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="press w-full border-2 border-ink bg-accent py-3.5 text-base font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-50"
          >
            {submitting ? "Creating Channel..." : "🚀 Create Channel"}
          </button>
        </form>
      )}

      {/* Community Flow — Step 1: details */}
      {creationType === "community" && communityStep === "details" && (
        <form
          onSubmit={handleCommunitySubmit}
          className="space-y-5 border-2 border-ink bg-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--ink)]"
        >
          {error && (
            <div className="border-2 border-danger bg-danger-contrast p-3 text-sm font-bold text-danger">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Community Name *
            </label>
            <input
              value={communityName}
              onChange={(e) => setCommunityName(e.target.value)}
              required
              placeholder="e.g., Advanced Trading & Mastermind"
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Description *
            </label>
            <textarea
              value={communityDescription}
              onChange={(e) => setCommunityDescription(e.target.value)}
              required
              rows={4}
              placeholder="What is your community about and what do members get?"
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={communityCategory}
              onChange={(e) => setCommunityCategory(e.target.value)}
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-bold focus:border-accent focus:outline-none"
            >
              <option value="Trading">Trading</option>
              <option value="Fitness">Fitness</option>
              <option value="Business">Business</option>
              <option value="AI Tools">AI Tools</option>
              <option value="Gaming">Gaming</option>
              <option value="Development">Development</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Avatar URL
            </label>
            <input
              type="url"
              value={communityAvatarUrl}
              onChange={(e) => setCommunityAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-ink uppercase tracking-wider mb-1.5">
              Cover Image URL
            </label>
            <input
              type="url"
              value={communityCoverImageUrl}
              onChange={(e) => setCommunityCoverImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full border-2 border-ink bg-paper px-4 py-3 text-ink font-medium focus:border-accent focus:outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="press w-full border-2 border-ink bg-accent py-3.5 text-base font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-50"
          >
            {submitting ? "Creating Community..." : "Next: Setup Integration →"}
          </button>
        </form>
      )}

      {/* Community Flow — Step 2: integration choice */}
      {creationType === "community" && communityStep === "integration" && (
        <div className="border-2 border-ink bg-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--ink)] space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-ink">Connect Your Community</h2>
            <p className="mt-1 text-sm text-muted">Choose how members gain access upon joining.</p>
          </div>

          <div className="space-y-4">
            {/* Discord */}
            <div
              onClick={() => setIntegration("discord")}
              className={`cursor-pointer border-2 border-ink p-5 transition-all ${
                integration === "discord"
                  ? "bg-accent/15 border-accent shadow-[4px_4px_0_0_var(--accent)]"
                  : "bg-paper hover:bg-paper-alt shadow-[3px_3px_0_0_var(--ink)]"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-indigo-500 text-xl font-bold text-white">
                  🤖
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-ink text-base">Discord Integration</h3>
                  <p className="mt-1 text-xs text-muted leading-relaxed">
                    Auto-assign roles to paid members for instant access to your private Discord server.
                  </p>
                </div>
                <input
                  type="radio"
                  name="integration"
                  checked={integration === "discord"}
                  onChange={() => setIntegration("discord")}
                  className="mt-1 h-5 w-5 accent-accent"
                />
              </div>
            </div>

            {/* Telegram */}
            <div
              onClick={() => setIntegration("telegram")}
              className={`cursor-pointer border-2 border-ink p-5 transition-all ${
                integration === "telegram"
                  ? "bg-accent/15 border-accent shadow-[4px_4px_0_0_var(--accent)]"
                  : "bg-paper hover:bg-paper-alt shadow-[3px_3px_0_0_var(--ink)]"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-sky-500 text-xl font-bold text-white">
                  💬
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-ink text-base">Telegram Integration</h3>
                  <p className="mt-1 text-xs text-muted leading-relaxed">
                    Automatically generate single-use invite links to add members into your private Telegram group.
                  </p>
                </div>
                <input
                  type="radio"
                  name="integration"
                  checked={integration === "telegram"}
                  onChange={() => setIntegration("telegram")}
                  className="mt-1 h-5 w-5 accent-accent"
                />
              </div>
            </div>

            {/* Skip */}
            <div
              onClick={() => setIntegration("none")}
              className={`cursor-pointer border-2 border-ink p-5 transition-all ${
                integration === "none"
                  ? "bg-paper-alt border-ink shadow-[4px_4px_0_0_var(--ink)]"
                  : "bg-paper hover:bg-paper-alt shadow-[3px_3px_0_0_var(--ink)]"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-paper-alt text-xl font-bold text-ink">
                  ⏭️
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-ink text-base">Skip for Now</h3>
                  <p className="mt-1 text-xs text-muted leading-relaxed">
                    You can set up Discord or Telegram integration later from your community management settings.
                  </p>
                </div>
                <input
                  type="radio"
                  name="integration"
                  checked={integration === "none"}
                  onChange={() => setIntegration("none")}
                  className="mt-1 h-5 w-5 accent-accent"
                />
              </div>
            </div>
          </div>

          <button
            onClick={finishIntegration}
            className="press w-full border-2 border-ink bg-accent py-3.5 text-base font-bold text-accent-contrast hover:bg-accent-hover"
          >
            {integration === "none" ? "Complete Setup" : "Setup Integration →"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={null}>
      <CreateContent />
    </Suspense>
  );
}
