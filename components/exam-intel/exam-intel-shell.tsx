"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  ExternalLink,
  Flame,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { networkPlusExamIntel } from "@/lib/exam-intel/network-plus-intel";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

function getScoreTone(score: number) {
  if (score >= 92) {
    return "bg-ink text-white";
  }

  if (score >= 88) {
    return "bg-gold/20 text-ink";
  }

  return "bg-[#4f8cff]/10 text-[#2f5fbb]";
}

function getTrendTone(signal: "new" | "rising" | "steady") {
  if (signal === "new") {
    return "bg-rose/10 text-rose";
  }

  if (signal === "rising") {
    return "bg-gold/20 text-ink";
  }

  return "bg-reef/12 text-reef";
}

function getTrendLabel(signal: "new" | "rising" | "steady") {
  if (signal === "new") {
    return "新規";
  }

  if (signal === "rising") {
    return "強化";
  }

  return "継続";
}

function getSourceTypeLabel(type: "official" | "community") {
  return type === "official" ? "公式" : "学習サイト";
}

export function ExamIntelShell() {
  return (
    <AuthGate loadingLabel="出題傾向を読み込み中..." loadingNote="最新の公開情報を整理しています。">
      {({ user, profile, signOut }) => (
        <ExamIntelWorkspace
          signOut={signOut}
          userLabel={profile?.display_name || user.email?.split("@")[0] || "Learner"}
        />
      )}
    </AuthGate>
  );
}

function ExamIntelWorkspace({
  userLabel,
  signOut
}: {
  userLabel: string;
  signOut: () => Promise<void>;
}) {
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
      <section className="pt-2">
        <div className="flex items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm"
            href="/"
          >
            <ArrowLeft size={15} />
            ホーム
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-full border border-white/70 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm">
              {userLabel}
            </div>
            <button
              className="rounded-full border border-white/70 bg-white/80 p-3 text-ink shadow-sm"
              disabled={isSigningOut}
              onClick={() => {
                setIsSigningOut(true);
                void runImpact(ImpactStyle.Light);
                void signOut().finally(() => setIsSigningOut(false));
              }}
              type="button"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 rounded-[2.2rem] border border-white/78 bg-white/72 px-5 py-6 shadow-float backdrop-blur-xl"
          initial={{ opacity: 0, y: 12 }}
        >
          <div className="text-[0.65rem] uppercase tracking-[0.3em] text-ink/42">Trend Map</div>
          <h1 className="mt-3 font-display text-[2.15rem] leading-[0.98] tracking-tight text-ink">
            Network+ の出題傾向
          </h1>
          <p className="mt-3 text-base leading-7 text-ink/74">
            実際の問題文を集めるのではなく、公式の公開情報と信頼できる学習情報から、何を優先して学ぶべきかを整理したページです。
          </p>
          <p className="mt-4 text-sm leading-7 text-ink/68">{networkPlusExamIntel.methodology}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">
              {networkPlusExamIntel.examCode}
            </span>
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">
              更新 {networkPlusExamIntel.updatedAt}
            </span>
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">
              公開情報ベース
            </span>
          </div>
        </motion.div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {networkPlusExamIntel.examFacts.map((fact, index) => (
          <motion.div
            key={fact.label}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[1.55rem] border border-white/75 bg-white/88 px-4 py-4 shadow-panel"
            initial={{ opacity: 0, y: 10 }}
            transition={{ delay: 0.03 * index, duration: 0.35 }}
          >
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{fact.label}</div>
            <div className="mt-2 font-display text-[1.2rem] leading-tight text-ink">{fact.value}</div>
          </motion.div>
        ))}
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-ink/5 p-3 text-ink">
            <Flame size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">優先度高</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">出やすいテーマ</div>
          </div>
        </div>

        <div className="mt-4 grid gap-4">
          {networkPlusExamIntel.frequentThemes.map((theme) => (
            <article key={theme.id} className="rounded-[1.55rem] border border-ink/10 bg-white px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display text-[1.18rem] leading-tight text-ink">{theme.title}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {theme.domains.map((domain) => (
                      <span key={domain} className="rounded-full bg-ink/5 px-3 py-1.5 text-xs text-ink/65">
                        {domain}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${getScoreTone(theme.score)}`}>
                  {theme.score}
                </div>
              </div>

              <p className="mt-4 text-sm leading-7 text-ink/74">{theme.summary}</p>
              <p className="mt-3 text-sm leading-7 text-ink/60">{theme.whyItShowsUp}</p>

              <div className="mt-4 rounded-[1.2rem] bg-ink/5 px-4 py-4">
                <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">重点学習</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {theme.studyFocus.map((item) => (
                    <span key={item} className="rounded-full bg-white px-3 py-1.5 text-sm text-ink shadow-sm">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-gold/20 p-3 text-ink">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">最近の変化</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">最近の傾向</div>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {networkPlusExamIntel.recentTrends.map((trend) => (
            <div key={trend.id} className="rounded-[1.45rem] border border-ink/10 bg-white px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="font-display text-[1.15rem] leading-tight text-ink">{trend.title}</div>
                <div className={`shrink-0 rounded-full px-3 py-1.5 text-xs tracking-[0.12em] ${getTrendTone(trend.signal)}`}>
                  {getTrendLabel(trend.signal)}
                </div>
              </div>
              <p className="mt-3 text-sm leading-7 text-ink/74">{trend.summary}</p>
              <p className="mt-3 text-sm leading-7 text-ink/60">{trend.examImpact}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-rose/10 p-3 text-ink">
            <Lock size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">扱わない範囲</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">やらないこと</div>
          </div>
        </div>

        <div className="mt-4 grid gap-2">
          {networkPlusExamIntel.restrictions.map((item) => (
            <div key={item} className="rounded-[1.2rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/74">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-[#4f8cff]/10 p-3 text-[#2f5fbb]">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">参考情報</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">使っている情報源</div>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {networkPlusExamIntel.sources.map((source) => (
            <a
              key={source.id}
              className="rounded-[1.35rem] border border-ink/10 bg-white px-4 py-4 shadow-sm"
              href={source.url}
              rel="noreferrer"
              target="_blank"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-ink">{source.label}</div>
                  <div className="mt-2 text-xs text-ink/55">
                    {getSourceTypeLabel(source.type)} ・ 確認日 {source.checkedAt}
                  </div>
                </div>
                <ExternalLink className="shrink-0 text-ink/45" size={16} />
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-ink/5 p-3 text-ink">
            <TrendingUp size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">活用方法</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">このアプリでの使い方</div>
          </div>
        </div>

        <div className="mt-4 grid gap-2">
          <div className="rounded-[1.2rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/74">
            1. 出やすいテーマを先に基礎教材へ反映して、初心者でも優先順位を見失わないようにする
          </div>
          <div className="rounded-[1.2rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/74">
            2. 模試と復習にこの傾向を重みとして入れて、落としやすい領域を先に補強する
          </div>
          <div className="rounded-[1.2rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/74">
            3. 傾向は更新するが、実際の問題文そのものは扱わない
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm"
            href="/foundations"
          >
            <BookOpenText size={16} />
            基礎学習へ
          </Link>
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
            href="/exam"
          >
            模試へ
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
