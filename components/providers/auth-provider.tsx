"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type ProfileRecord = {
  user_id: string;
  display_name: string | null;
  exam_target_date: string | null;
  current_level: number;
  study_goal_minutes: number;
  daily_notification_enabled: boolean;
  review_notification_enabled: boolean;
};

type AuthStatus = "loading" | "ready" | "missing-env";

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function fallbackDisplayName(user: User) {
  const metadataName = user.user_metadata?.name;

  if (typeof metadataName === "string" && metadataName.trim()) {
    return metadataName.trim();
  }

  return user.email?.split("@")[0] ?? "Learner";
}

async function loadProfileForUser(user: User) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return null;
  }

  const query = supabase
    .from("profiles")
    .select(
      "user_id, display_name, exam_target_date, current_level, study_goal_minutes, daily_notification_enabled, review_notification_enabled"
    )
    .eq("user_id", user.id)
    .maybeSingle<ProfileRecord>();

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  if (data) {
    return data;
  }

  const seedProfile = {
    user_id: user.id,
    display_name: fallbackDisplayName(user)
  };

  const { error: upsertError } = await supabase.from("profiles").upsert(seedProfile, {
    onConflict: "user_id"
  });

  if (upsertError) {
    throw upsertError;
  }

  const { data: createdProfile, error: createdProfileError } = await supabase
    .from("profiles")
    .select(
      "user_id, display_name, exam_target_date, current_level, study_goal_minutes, daily_notification_enabled, review_notification_enabled"
    )
    .eq("user_id", user.id)
    .maybeSingle<ProfileRecord>();

  if (createdProfileError) {
    throw createdProfileError;
  }

  return createdProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setStatus("missing-env");
      setSession(null);
      setProfile(null);
      return;
    }

    let disposed = false;

    async function syncUserState(nextSession: Session | null) {
      if (!nextSession?.user) {
        startTransition(() => {
          setSession(null);
          setProfile(null);
          setStatus("ready");
        });
        return;
      }

      const nextProfile = await loadProfileForUser(nextSession.user);

      startTransition(() => {
        setSession(nextSession);
        setProfile(nextProfile);
        setStatus("ready");
      });
    }

    void supabase.auth.getSession().then(async ({ data }) => {
      if (disposed) {
        return;
      }

      try {
        await syncUserState(data.session);
      } catch {
        startTransition(() => {
          setSession(data.session);
          setProfile(null);
          setStatus("ready");
        });
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void syncUserState(nextSession);
    });

    return () => {
      disposed = true;
      subscription.unsubscribe();
    };
  }, []);

  async function refreshProfile() {
    if (!session?.user) {
      return;
    }

    const nextProfile = await loadProfileForUser(session.user);

    startTransition(() => {
      setProfile(nextProfile);
    });
  }

  async function signOut() {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        status,
        session,
        user: session?.user ?? null,
        profile,
        refreshProfile,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
