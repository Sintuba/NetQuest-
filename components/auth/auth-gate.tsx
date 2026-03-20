"use client";

import type { User } from "@supabase/supabase-js";
import { AuthCard } from "@/components/auth/auth-card";
import { SetupRequired } from "@/components/auth/setup-required";
import { useAuth, type ProfileRecord } from "@/components/providers/auth-provider";

type AuthGateRenderProps = {
  user: User;
  profile: ProfileRecord | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export function AuthGate({
  children,
  loadingLabel = "セッションを確認しています",
  loadingNote = "認証状態とプロフィールを読み込み中です"
}: {
  children: (props: AuthGateRenderProps) => React.ReactNode;
  loadingLabel?: string;
  loadingNote?: string;
}) {
  const { status, user, profile, signOut, refreshProfile } = useAuth();

  if (status === "loading") {
    return (
      <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md items-center justify-center">
        <div className="glass-panel rounded-[2rem] border border-white/75 px-6 py-6 text-center shadow-panel">
          <div className="text-[0.65rem] uppercase tracking-[0.32em] text-ink/45">Syncing</div>
          <div className="mt-3 font-display text-3xl text-ink">{loadingLabel}</div>
          <div className="mt-3 text-sm leading-6 text-ink/60">{loadingNote}</div>
        </div>
      </main>
    );
  }

  if (status === "missing-env") {
    return <SetupRequired />;
  }

  if (!user) {
    return <AuthCard />;
  }

  return <>{children({ user, profile, signOut, refreshProfile })}</>;
}
