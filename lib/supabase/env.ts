export type SupabasePublicEnv = {
  url: string;
  anonKey: string;
};

function cleanEnvValue(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey) {
    return null;
  }

  return {
    url,
    anonKey
  };
}

export function isSupabaseConfigured() {
  return getSupabasePublicEnv() !== null;
}

