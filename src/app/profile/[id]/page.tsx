"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { VerifiedBadge } from "@/components/profile/VerifiedBadge";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { FollowListModal } from "@/components/profile/FollowListModal";

type Profile = {
  id: string;
  name: string;
  role: string;
  avatar: string | null;
  coverImageUrl: string | null;
  bio: string | null;
  location: string | null;
  username: string | null;
  createdAt: string;
};

type ProfileStatsData = {
  earned: number;
  totalSales: number;
  followersCount: number;
  followingCount: number;
  channelsCount: number;
  postsCount: number;
  joinedAt: string;
};

type Viewer = { following: boolean };

type ProductItem = {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  imageUrl: string | null;
  published: boolean;
  purchasesCount: number;
  createdAt: string;
  seller: { id: string; name: string };
};

type ChannelItem = {
  id: string;
  name: string;
  description: string | null;
  coverImageUrl: string | null;
  avatarUrl: string | null;
  createdAt: string;
  owner: { id: string; name: string; avatar: string | null };
  followersCount: number;
  following: boolean;
  postsCount: number | null;
};

function toHandle(name: string) {
  return name.replace(/\s/g, "").toLowerCase();
}

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();

  const profileId = String(params.id || "");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<ProfileStatsData | null>(null);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [tab, setTab] = useState<"products" | "communities" | "about">("products");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [ownedChannels, setOwnedChannels] = useState<ChannelItem[]>([]);
  const [joinedChannels, setJoinedChannels] = useState<ChannelItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [followModal, setFollowModal] = useState<"followers" | "following" | null>(null);
  const [followProcessing, setFollowProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handle = useMemo(() => {
    if (!profile) return "";
    return profile.username || toHandle(profile.name);
  }, [profile]);

  const isVerified = profile?.role === "admin" || products.length > 0;
  const canCreateChannel = !!user && user.id === profileId;

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (!profileId) return;

    setDataLoading(true);
    fetch(`/api/profiles/${profileId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load profile");
        return r.json();
      })
      .then((data) => {
        if (data.error) {
          router.push("/");
          return;
        }
        setProfile(data.profile);
        setStats(data.stats);
        setViewer(data.viewer);
        setProducts(Array.isArray(data.products) ? data.products : []);
        setOwnedChannels(Array.isArray(data.ownedChannels) ? data.ownedChannels : []);
        setJoinedChannels(Array.isArray(data.joinedChannels) ? data.joinedChannels : []);
      })
      .catch(() => router.push("/"))
      .finally(() => setDataLoading(false));
  }, [loading, user, profileId, router]);

  async function toggleProfileFollow() {
    if (!user || user.id === profileId || followProcessing) return;
    setFollowProcessing(true);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: profileId }),
      });
      if (res.ok) {
        const data = await res.json();
        setViewer((prev) => ({ following: data.following ?? !prev?.following }));
        setStats((prev) =>
          prev
            ? {
                ...prev,
                followersCount: data.following
                  ? prev.followersCount + 1
                  : Math.max(0, prev.followersCount - 1),
              }
            : prev
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFollowProcessing(false);
    }
  }

  function handleShareProfile() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading || !user) return null;

  if (!profile || !stats || !viewer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-4">
        <div className="h-48 animate-pulse border-2 border-ink/20 bg-paper-alt" />
      </div>
    );
  }

  const isSelf = user.id === profileId;
  const allChannels = [...ownedChannels, ...joinedChannels.filter((jc) => !ownedChannels.find((oc) => oc.id === jc.id))];

  const roleLabel =
    profile.role === "admin"
      ? "Admin"
      : products.length > 0
        ? "Creator"
        : "Member";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      {/* Profile Hero Box */}
      <div className="border-2 border-ink bg-paper p-6 sm:p-8 shadow-[6px_6px_0_0_var(--ink)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden border-2 border-ink bg-accent text-3xl font-black text-accent-contrast shadow-[3px_3px_0_0_var(--ink)]">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt=""
                  className="h-full w-full object-cover"
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                />
              ) : (
                profile.name.charAt(0)
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-success ring-2 ring-paper" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-ink leading-tight">{profile.name}</h1>
              {isVerified && <VerifiedBadge size={20} />}
            </div>
            <p className="text-sm font-semibold text-muted mt-0.5">@{handle}</p>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="border-2 border-ink bg-accent/20 px-2.5 py-0.5 text-xs font-bold text-ink uppercase tracking-wider">
                {roleLabel}
              </span>
              {profile.location && (
                <span className="text-xs font-semibold text-muted">📍 {profile.location}</span>
              )}
              <span className="text-xs font-semibold text-muted">
                🗓️ Joined {new Date(stats.joinedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              </span>
            </div>
          </div>
        </div>

        {profile.bio && (
          <div className="mt-4 border-t-2 border-ink/15 pt-4">
            <p className="text-sm font-medium text-ink leading-relaxed whitespace-pre-line">
              {profile.bio}
            </p>
          </div>
        )}

        {/* Stats & Actions Row */}
        <div className="mt-6 border-t-2 border-ink pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <ProfileStats
            productsCount={products.length}
            followersCount={stats.followersCount}
            followingCount={stats.followingCount}
            onProductsClick={() => setTab("products")}
            onFollowersClick={() => setFollowModal("followers")}
            onFollowingClick={() => setFollowModal("following")}
          />

          <div className="flex gap-2">
            {isSelf ? (
              <>
                <Link
                  href="/profile"
                  className="press border-2 border-ink bg-accent px-4 py-2 text-xs font-bold text-accent-contrast hover:bg-accent-hover"
                >
                  Edit Profile
                </Link>
                <button
                  onClick={handleShareProfile}
                  className="border-2 border-ink bg-paper px-4 py-2 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)]"
                >
                  {copied ? "✓ Copied!" : "Share Profile"}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={toggleProfileFollow}
                  disabled={followProcessing}
                  className={`press border-2 border-ink px-4 py-2 text-xs font-bold transition-all ${
                    viewer.following
                      ? "bg-paper-alt text-ink hover:bg-paper"
                      : "bg-accent text-accent-contrast hover:bg-accent-hover"
                  }`}
                >
                  {followProcessing ? "..." : viewer.following ? "Following" : "Follow"}
                </button>
                <Link
                  href={`/messages/${profileId}`}
                  className="border-2 border-ink bg-paper px-4 py-2 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)]"
                >
                  Message
                </Link>
                <button
                  onClick={handleShareProfile}
                  className="border-2 border-ink bg-paper px-3 py-2 text-xs font-bold text-ink hover:bg-paper-alt shadow-[2px_2px_0_0_var(--ink)]"
                >
                  {copied ? "✓" : "🔗"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-2 border-ink bg-paper-alt p-1.5 shadow-[4px_4px_0_0_var(--ink)]">
        {([
          ["products", "📦", "Products"],
          ["communities", "👥", "Communities"],
          ["about", "ℹ️", "About"],
        ] as const).map(([key, icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-2.5 text-xs font-extrabold uppercase tracking-wider border-2 transition-all ${
              tab === key
                ? "bg-ink text-paper border-ink shadow-[2px_2px_0_0_var(--accent)]"
                : "bg-paper text-ink border-transparent hover:bg-paper-alt"
            }`}
          >
            <span className="mr-1.5">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[250px]">
        {dataLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse border-2 border-ink/20 bg-paper-alt" />
            ))}
          </div>
        ) : tab === "products" ? (
          products.length === 0 ? (
            <div className="border-2 border-dashed border-ink/30 bg-paper-alt p-12 text-center">
              <div className="text-4xl mb-2">📦</div>
              <h3 className="text-lg font-bold text-ink">No Products Published</h3>
              <p className="mt-1 text-sm text-muted">
                This user has not published any digital products yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  className="group border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)] hover:shadow-[6px_6px_0_0_var(--accent)] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-video w-full overflow-hidden border-2 border-ink bg-accent/10 mb-3 relative">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          crossOrigin="anonymous"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-3xl">
                          {p.type === "ebook" ? "📚" : "🎓"}
                        </div>
                      )}
                      <span className="absolute top-2 right-2 border-2 border-ink bg-accent px-2 py-0.5 text-[10px] font-black uppercase text-accent-contrast">
                        ${p.price.toFixed(2)}
                      </span>
                    </div>

                    <h4 className="font-bold text-ink text-base group-hover:text-accent transition-colors line-clamp-1">
                      {p.title}
                    </h4>
                    <p className="mt-1 text-xs text-muted line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-ink/15 flex items-center justify-between text-xs font-bold text-ink">
                    <span className="capitalize text-muted">{p.type}</span>
                    <span className="text-accent group-hover:translate-x-0.5 transition-transform">
                      View &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : tab === "communities" ? (
          allChannels.length === 0 ? (
            <div className="border-2 border-dashed border-ink/30 bg-paper-alt p-12 text-center">
              <div className="text-4xl mb-2">👥</div>
              <h3 className="text-lg font-bold text-ink">No Communities</h3>
              <p className="mt-1 text-sm text-muted">No community activity yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {allChannels.map((c) => (
                <Link
                  key={c.id}
                  href={`/channel/${c.id}`}
                  className="flex items-center gap-4 border-2 border-ink bg-paper p-4 shadow-[3px_3px_0_0_var(--ink)] hover:bg-paper-alt transition-colors group"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-ink bg-accent text-xl font-bold text-accent-contrast overflow-hidden">
                    {c.coverImageUrl || c.avatarUrl ? (
                      <img src={c.coverImageUrl || c.avatarUrl || ""} alt="" className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                    ) : (
                      "👥"
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-ink text-base group-hover:text-accent transition-colors truncate">
                      {c.name}
                    </h4>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {c.description || "No description provided"}
                    </p>
                    <p className="text-[11px] text-muted font-semibold mt-1">
                      {c.followersCount} members
                    </p>
                  </div>
                  <span className="text-xs font-bold text-accent group-hover:translate-x-1 transition-transform">
                    &rarr;
                  </span>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="border-2 border-ink bg-paper p-6 space-y-4 shadow-[4px_4px_0_0_var(--ink)]">
            <div>
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-1">Bio</h3>
              <p className="text-sm font-medium text-ink whitespace-pre-line leading-relaxed">
                {profile.bio || "No bio available."}
              </p>
            </div>

            <div className="border-t border-ink/15 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="font-bold text-muted uppercase tracking-wider block mb-0.5">Location</span>
                <span className="font-bold text-ink">{profile.location || "—"}</span>
              </div>
              <div>
                <span className="font-bold text-muted uppercase tracking-wider block mb-0.5">Role</span>
                <span className="font-bold text-ink capitalize">{profile.role}</span>
              </div>
              <div>
                <span className="font-bold text-muted uppercase tracking-wider block mb-0.5">Member Since</span>
                <span className="font-bold text-ink">
                  {new Date(stats.joinedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              {stats.totalSales > 0 && (
                <div>
                  <span className="font-bold text-muted uppercase tracking-wider block mb-0.5">Total Sales</span>
                  <span className="font-bold text-ink">{stats.totalSales}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {followModal && (
        <FollowListModal
          isOpen={!!followModal}
          onClose={() => setFollowModal(null)}
          profileId={profileId}
          type={followModal}
        />
      )}
    </div>
  );
}
