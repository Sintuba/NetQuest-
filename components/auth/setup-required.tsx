export function SetupRequired() {
  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col justify-center pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="glass-panel rounded-[2rem] border border-white/75 px-5 py-6 shadow-panel">
        <div className="text-[0.65rem] uppercase tracking-[0.35em] text-ink/45">Configuration</div>
        <h1 className="mt-3 max-w-[17rem] font-display text-[2.45rem] leading-[1.02] tracking-tight text-ink">
          Supabase 設定を入れると始められます
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink/65">
          `.env.local` に `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` を入れると、認証と学習データの同期が有効になります。
        </p>
        <div className="mt-5 rounded-[1.5rem] bg-ink/5 px-4 py-4">
          <div className="rounded-[1.1rem] bg-ink px-4 py-3 text-sm text-white">NEXT_PUBLIC_SUPABASE_URL</div>
          <div className="mt-3 rounded-[1.1rem] bg-ink px-4 py-3 text-sm text-white">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-ink/52">
          値を保存したあとにアプリを再起動すると、認証画面へ進めます。
        </p>
      </div>
    </main>
  );
}
