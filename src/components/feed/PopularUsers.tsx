"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserHoverCard } from "./UserHoverCard";

type User = {
  id: string;
  name: string;
  avatar: string | null;
  bio: string | null;
  following: boolean;
  followersCount: number;
  productsCount: number;
};

export function PopularUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users/popular")
      .then((r) => r.json())
      .then((data) => setUsers(Array.isArray(data) ? data.slice(0, 4) : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)]">
        <h3 className="font-bold text-ink">Popular users</h3>
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 animate-pulse bg-paper-alt border border-ink/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)]">
      <div className="flex items-center justify-between pb-2 border-b border-ink/15">
        <h3 className="font-bold text-ink">Popular users</h3>
        <Link href="/search?tab=users" className="text-xs font-bold text-accent hover:text-accent-hover hover:underline">
          See all
        </Link>
      </div>

      <div className="mt-3 space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between gap-2.5 p-2 hover:bg-paper-alt transition-colors"
          >
            <UserHoverCard user={user} className="relative min-w-0 flex-1" align="right">
              <div className="flex cursor-pointer items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden border-2 border-ink bg-accent text-sm font-bold text-accent-contrast">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt=""
                        className="h-full w-full object-cover"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-paper" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink leading-tight">{user.name}</p>
                  <p className="truncate text-xs text-muted leading-tight mt-0.5">
                    {user.bio || `${user.productsCount} products · ${user.followersCount} followers`}
                  </p>
                </div>
              </div>
            </UserHoverCard>
            <FollowButton userId={user.id} initialFollowing={user.following} />
          </div>
        ))}
      </div>
    </div>
  );
}

function FollowButton({ userId, initialFollowing }: { userId: string; initialFollowing: boolean }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (res.ok) setFollowing(data.following);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`shrink-0 border-2 border-ink px-2.5 py-1 text-xs font-bold transition-colors ${
        following ? "bg-paper-alt text-ink hover:bg-paper" : "bg-accent text-accent-contrast hover:bg-accent-hover"
      }`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
