"use client";

import Link from "next/link";
import { BookOpenText, BrainCircuit, Flame, History, ShieldCheck, Target, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

function NavCard({
  href,
  eyebrow,
  title,
  description,
  icon,
  tone = "default"
}: {
  href: "/" | "/foundations" | "/learn" | "/review" | "/exam" | "/exam/history" | "/exam-intel";
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  tone?: "default" | "dark" | "accent";
}) {
  const toneClass =
    tone === "dark"
      ? "border-ink/12 bg-ink text-white"
      : tone === "accent"
        ? "border-gold/25 bg-gold/12 text-ink"
        : "border-white/75 bg-white/88 text-ink";

  const iconClass =
    tone === "dark" ? "bg-white/10 text-white" : tone === "accent" ? "bg-white/70 text-ink" : "bg-ink/5 text-ink";

  const eyebrowClass = tone === "dark" ? "text-white/55" : "text-ink/42";
  const descriptionClass = tone === "dark" ? "text-white/72" : "text-ink/62";

  return (
    <Link className={`rounded-[1.55rem] border px-4 py-4 shadow-sm transition ${toneClass}`} href={href}>
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${iconClass}`}>{icon}</div>
      <div className={`mt-4 text-[0.7rem] tracking-[0.14em] ${eyebrowClass}`}>{eyebrow}</div>
      <div className="mt-2 font-display text-[1.2rem] leading-tight">{title}</div>
      <div className={`mt-2 text-sm leading-6 ${descriptionClass}`}>{description}</div>
    </Link>
  );
}

export function HomePurposeRouter() {
  return (
    <section className="rounded-[2rem] border border-white/78 bg-white/82 px-5 py-6 shadow-float">
      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">目的から選ぶ</div>
      <h2 className="mt-2 font-display text-[1.7rem] leading-tight text-ink">やりたいことから入る</h2>
      <p className="mt-3 text-sm leading-7 text-ink/66">
        迷ったらここから選べます。まず状況を見るのか、基礎から進めるのか、模試をやるのかを先に決める入口です。
      </p>

      <div className="mt-5 grid gap-3">
        <NavCard
          description="いまの進み具合、弱点、次にやることを見たい"
          eyebrow="HOME"
          href="/"
          icon={<BrainCircuit size={18} />}
          title="ダッシュボードを見る"
          tone="dark"
        />
        <div className="grid grid-cols-2 gap-3">
          <NavCard
            description="OSI、IP、VLAN などを読み物から学ぶ"
            eyebrow="LEARN"
            href="/foundations"
            icon={<BookOpenText size={18} />}
            title="基礎から学ぶ"
          />
          <NavCard
            description="問題を解きながら理解を深める"
            eyebrow="LEARN"
            href="/learn"
            icon={<Target size={18} />}
            title="演習に進む"
            tone="accent"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NavCard
            description="10秒クイズで忘れかけた用語を戻す"
            eyebrow="REVIEW"
            href="/review"
            icon={<Flame size={18} />}
            title="復習する"
          />
          <NavCard
            description="本番形式で確認する、履歴もここから"
            eyebrow="EXAM"
            href="/exam"
            icon={<ShieldCheck size={18} />}
            title="模試を始める"
          />
        </div>
      </div>
    </section>
  );
}

export function LearningShortcutStrip() {
  return (
    <section className="rounded-[1.85rem] border border-white/75 bg-white/88 px-4 py-4 shadow-panel">
      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">学習の中で選ぶ</div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        <NavCard
          description="読み物"
          eyebrow="FOUND"
          href="/foundations"
          icon={<BookOpenText size={16} />}
          title="基礎"
        />
        <NavCard
          description="問題演習"
          eyebrow="MISSION"
          href="/learn"
          icon={<Target size={16} />}
          title="ミッション"
          tone="accent"
        />
        <NavCard
          description="忘却対策"
          eyebrow="REVIEW"
          href="/review"
          icon={<Flame size={16} />}
          title="復習"
        />
      </div>
    </section>
  );
}

export function ExamShortcutStrip() {
  return (
    <section className="mt-5 rounded-[1.85rem] border border-white/75 bg-white/90 px-4 py-4 shadow-panel">
      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">試験の中で選ぶ</div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        <NavCard
          description="模試開始"
          eyebrow="RUN"
          href="/exam"
          icon={<ShieldCheck size={16} />}
          title="試験"
          tone="accent"
        />
        <NavCard
          description="結果一覧"
          eyebrow="HISTORY"
          href="/exam/history"
          icon={<History size={16} />}
          title="履歴"
        />
        <NavCard
          description="出やすさ"
          eyebrow="TREND"
          href="/exam-intel"
          icon={<TrendingUp size={16} />}
          title="傾向"
        />
      </div>
    </section>
  );
}
