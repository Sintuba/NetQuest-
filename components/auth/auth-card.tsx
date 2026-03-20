"use client";

import { useState } from "react";
import { Mail, ShieldCheck, Smartphone } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

export function AuthCard() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [pendingAction, setPendingAction] = useState<"send" | "verify" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setError("Supabase の公開キーが未設定です。");
      return;
    }

    if (!email.trim()) {
      setError("メールアドレスを入力してください。");
      return;
    }

    setPendingAction("send");
    setError(null);
    setMessage(null);

    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true
      }
    });

    if (signInError) {
      setPendingAction(null);
      setError(signInError.message);
      return;
    }

    await runImpact(ImpactStyle.Light);
    setPendingAction(null);
    setStep("code");
    setMessage("認証コードを送信しました。メールに届いたコードをそのまま入力してください。");
  }

  async function verifyCode() {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setError("Supabase の公開キーが未設定です。");
      return;
    }

    if (!code.trim()) {
      setError("認証コードを入力してください。");
      return;
    }

    setPendingAction("verify");
    setError(null);
    setMessage(null);

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email"
    });

    if (verifyError) {
      setPendingAction(null);
      setError(verifyError.message);
      return;
    }

    await runImpact(ImpactStyle.Medium);
    setPendingAction(null);
    setMessage("認証に成功しました。学習データを同期しています。");
  }

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <section className="pt-4">
        <div className="glass-panel rounded-[2.2rem] border border-white/75 px-5 py-6 shadow-float">
          <div className="inline-flex rounded-full border border-ink/10 bg-white/75 px-3 py-1 text-[0.65rem] uppercase tracking-[0.35em] text-ink/55 shadow-sm">
            NetQuest+ Access
          </div>
          <h1 className="mt-5 max-w-full whitespace-nowrap font-display text-[clamp(2.1rem,8vw,2.6rem)] leading-[0.94] tracking-tight text-ink">
            Network＋学習
          </h1>
          <p className="mt-4 max-w-[19rem] text-sm leading-7 text-ink/65">
            実務トラブルを解く学習記録を、モバイル前提で安全に同期します。まずはメール認証でセッションを始めましょう。
          </p>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="glass-panel rounded-[2rem] border border-white/75 px-5 py-6 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-reef/15 p-3 text-reef">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Email OTP</p>
              <h2 className="mt-1 font-display text-2xl text-ink">
                {step === "email" ? "コードを受け取る" : "認証コードを入力"}
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Email</span>
              <input
                autoCapitalize="none"
                autoComplete="email"
                className="rounded-2xl border border-ink/10 bg-white px-4 py-4 text-base text-ink outline-none transition focus:border-reef"
                inputMode="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                type="email"
                value={email}
              />
            </label>

            {step === "code" ? (
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Code</span>
                <input
                  autoComplete="one-time-code"
                  className="rounded-2xl border border-ink/10 bg-white px-4 py-4 text-[1.8rem] tracking-[0.18em] text-ink outline-none transition focus:border-reef"
                  inputMode="numeric"
                  maxLength={8}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  placeholder="12345678"
                  value={code}
                />
              </label>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-[1.4rem] border border-rose/20 bg-rose/10 px-4 py-3 text-sm leading-6 text-rose">
              {error}
            </div>
          ) : null}
          {message ? (
            <div className="mt-4 rounded-[1.4rem] border border-reef/15 bg-reef/10 px-4 py-3 text-sm leading-6 text-ink">
              {message}
            </div>
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            {step === "email" ? (
              <button
                className="rounded-[1.4rem] bg-ink px-5 py-4 text-sm font-medium text-white shadow-panel"
                disabled={pendingAction !== null}
                onClick={sendCode}
                type="button"
              >
                {pendingAction === "send" ? "送信中..." : "コードを送る"}
              </button>
            ) : (
              <>
                <button
                  className="rounded-[1.4rem] bg-ink px-5 py-4 text-sm font-medium text-white shadow-panel"
                  disabled={pendingAction !== null}
                  onClick={verifyCode}
                  type="button"
                >
                  {pendingAction === "verify" ? "認証中..." : "認証する"}
                </button>
                <button
                  className="rounded-[1.4rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
                  disabled={pendingAction !== null}
                  onClick={sendCode}
                  type="button"
                >
                  再送
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-3">
          <div className="rounded-[1.8rem] border border-ink/10 bg-white/80 px-5 py-5 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gold/20 p-3 text-ink">
                <ShieldCheck size={18} />
              </div>
              <div>
                <div className="font-display text-xl text-ink">公開キーだけを端末に配置</div>
                <div className="mt-1 text-sm leading-6 text-ink/60">
                  Gemini 本体や管理権限は Supabase Edge Functions 側に置き、API キーは端末へ出しません。
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-ink/10 bg-white/80 px-5 py-5 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-ember/10 p-3 text-ember">
                <Smartphone size={18} />
              </div>
              <div>
                <div className="font-display text-xl text-ink">スマホ前提の認証</div>
                <div className="mt-1 text-sm leading-6 text-ink/60">
                  まずはメール OTP で始め、必要になったら Apple / Google ログインへ広げられる構成です。
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
