"use client";

import { useState, useRef, useEffect } from "react";

type User = { id: string; name: string; avatar: string | null; bio?: string | null };

export function UserHoverCard({
  user,
  children,
  className = "relative inline-block",
  align = "left",
}: {
  user: User;
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !user.id) return;
    fetch(`/api/follow?userId=${user.id}`)
      .then((r) => r.json())
      .then((data) => setFollowing(data.following));
  }, [open, user.id]);

  async function handleFollow(e: React.MouseEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (res.ok) setFollowing(data.following);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={className}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      ref={cardRef}
    >
      {children}
      {open && (
        <div
          className={`absolute top-full z-50 mt-2 w-72 overflow-hidden border-2 border-ink bg-paper shadow-[6px_6px_0_0_var(--ink)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ minHeight: 140 }}
        >
          <div className="h-16 bg-accent" />
          <div className="relative px-4 pb-4">
            <div className="-mt-8 flex items-end gap-3">
              <div className="flex h-16 w-16 shrink-0 overflow-hidden border-4 border-paper bg-accent">
                {user.avatar ? (

                  <img src={user.avatar} alt="" className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-accent-contrast">
                    {user.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1 pb-1">
                <p className="font-semibold text-ink">{user.name}</p>
                {user.bio && (
                  <p className="mt-0.5 truncate text-xs text-muted">{user.bio}</p>
                )}
              </div>
            </div>
            <button
              onClick={handleFollow}
              disabled={loading}
              className={`mt-4 w-full border-2 border-ink py-2 text-sm font-bold ${following ? "bg-paper-alt text-ink" : "bg-accent text-accent-contrast hover:bg-accent-hover"
                }`}
            >
              {following ? "Following" : "Follow"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
