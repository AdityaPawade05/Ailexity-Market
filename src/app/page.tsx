"use client";

import { useAuth } from "@/context/AuthContext";
import { FeedPage } from "@/components/feed/FeedPage";
import { FeedLayout } from "@/components/feed/FeedLayout";
import { LandingPage } from "@/components/landing/LandingPage";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="home-page">
      <FeedLayout>
        <FeedPage />
      </FeedLayout>
    </div>
  );
}
