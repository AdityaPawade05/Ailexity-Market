"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { CreatePost } from "./CreatePost";
import { PostCard } from "./PostCard";
import { PopularUsers } from "./PopularUsers";
import { TrendingArticles } from "./TrendingArticles";

type Post = {
  id: string;
  content: string;
  imageUrl: string | null;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
  createdAt: string;
  author: { id: string; name: string; avatar: string | null; bio: string | null };
  liked: boolean;
  likesCount: number;
  commentsCount: number;
};

export function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<"all" | "following">("all");
  const [loading, setLoading] = useState(true);

  const fetchFeed = useCallback(() => {
    fetch(`/api/feed?filter=${filter}`)
      .then((res) => res.json())
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  function handleNewPost(post: Post) {
    setPosts((prev) => [post, ...prev]);
  }

  function handleDeletePost(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1">
        {/* Feed Header */}
        <div className="mb-6 border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_var(--ink)]">
          <div className="flex items-center gap-2 border-b border-ink/15 pb-4">
            <span className="inline-flex h-2 w-2 rounded-full bg-success" />
            <h2 className="font-bold text-ink">Feed</h2>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`border-2 border-ink px-4 py-2 text-sm font-bold ${
                filter === "all" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-paper-alt"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter("following")}
              className={`border-2 border-ink px-4 py-2 text-sm font-bold ${
                filter === "following" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-paper-alt"
              }`}
            >
              Following
            </button>
          </div>
        </div>

        {/* Create Post */}
        <CreatePost onPost={handleNewPost} />

        {/* Posts Feed */}
        {loading ? (
          <div className="mt-6 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse border-2 border-ink/20 bg-paper-alt" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="mt-6 border-2 border-dashed border-ink/30 bg-paper-alt py-16 text-center">
            <p className="text-ink">
              {filter === "following"
                ? "Follow users to see their posts here."
                : "No posts yet. Be the first to share!"}
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user?.id}
                onDelete={handleDeletePost}
                onUpdate={fetchFeed}
              />
            ))}
          </div>
        )}
      </div>

      {/* Right Sidebar - Popular Users & Trending Articles */}
      <aside className="sticky top-24 hidden w-72 shrink-0 space-y-5 xl:block">
        <PopularUsers />
        <TrendingArticles />
      </aside>
    </div>
  );
}
