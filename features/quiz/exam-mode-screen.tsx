import Link from "next/link";
import type { Route } from "next";
import { ArrowRight } from "lucide-react";
import { MobilePage } from "@/components/layout/mobile-page";
import { getExamModeCards } from "@/lib/api/study-api";

export async function ExamModeScreen() {
  const cards = await getExamModeCards();

  return (
    <MobilePage
      eyebrow="Quick Quiz"
      subtitle="本番模試ではなく、短い 4 択を繰り返して苦手の再確認に使う入口です。"
      title="問題"
    >
      <div className="space-y-4">
        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <p className="text-[0.8rem] font-medium text-ink/58">試験モード導線</p>
          <h2 className="mt-2 text-[1.08rem] font-semibold text-ink">Objectives 単位で問題を再利用する構造</h2>
          <p className="mt-3 text-sm leading-7 text-ink/64">
            今回は本番化せず、将来の生成問題と蓄積問題を同じ UI で扱えるように、トピック単位の問題カードだけを並べています。
          </p>
        </section>

        {cards.map((bundle) => (
          <Link
            key={bundle.topic.id}
            className="rounded-[1.4rem] border border-white/80 bg-white/88 p-5 shadow-panel"
            href={`/learn/topic/${bundle.topic.id}` as Route}
          >
            <p className="text-[0.74rem] uppercase tracking-[0.18em] text-ink/42">{bundle.domain.name}</p>
            <h3 className="mt-2 text-[1rem] font-semibold text-ink">{bundle.topic.name}</h3>
            <p className="mt-3 text-sm leading-7 text-ink/64">{bundle.question.question}</p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-reef">
              問題へ進む
              <ArrowRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </MobilePage>
  );
}
