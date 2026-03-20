"use client";

import { BookOpenText, CheckCircle2, LockKeyhole, Route } from "lucide-react";
import type { FoundationModule } from "@/lib/curriculum/catalog";
import type { FoundationProgress } from "@/lib/curriculum/progress";
import type { MissionVocabularyCard } from "@/lib/missions/types";

type FoundationJourneyProps = {
  lessons: FoundationModule[];
  progress: FoundationProgress;
  activeLesson: FoundationModule | null;
  vocabulary: MissionVocabularyCard[];
  answerOutline: string[];
  canOpenMission: boolean;
  onCompleteLesson: (lessonId: FoundationModule["id"]) => void;
};

function TagRow({ tags, tone = "default" }: { tags: string[]; tone?: "default" | "help" }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className={`rounded-full px-3 py-1.5 text-xs ${
            tone === "help" ? "bg-gold/18 text-ink" : "bg-[#4f8cff]/10 text-[#2f5fbb]"
          }`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function FoundationJourney({
  lessons,
  progress,
  activeLesson,
  vocabulary,
  answerOutline,
  canOpenMission,
  onCompleteLesson
}: FoundationJourneyProps) {
  const completedCount = lessons.filter((lesson) => Boolean(progress[lesson.id])).length;
  const requiredVocabulary = vocabulary.filter((entry) => entry.isRequired).slice(0, 4);
  const progressRate = lessons.length === 0 ? 100 : Math.round((completedCount / lessons.length) * 100);

  return (
    <div className="rounded-[2rem] border border-white/78 bg-white/88 px-5 py-6 shadow-panel">
      <div className="flex items-start gap-3">
        <div className="rounded-2xl bg-gold/20 p-3 text-ink">
          <Route size={18} />
        </div>
        <div className="min-w-0">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">基礎から問題へ</div>
          <h2 className="mt-2 font-display text-[1.7rem] leading-tight text-ink">
            {canOpenMission ? "基礎がそろいました" : "順番に土台をそろえる"}
          </h2>
        </div>
      </div>

      <div className="mt-5 rounded-[1.5rem] bg-ink/5 px-4 py-4">
        <div className="flex items-center justify-between gap-3 text-sm text-ink/62">
          <span>
            {completedCount} / {lessons.length} 完了
          </span>
          <span>{progressRate}%</span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-white/85">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-[#4f8cff] via-[#2dc7a1] to-[#ffcf5f]"
            style={{ width: `${Math.max(progressRate, canOpenMission ? 100 : 10)}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {lessons.map((lesson, index) => {
          const isCompleted = Boolean(progress[lesson.id]);
          const isActive = activeLesson?.id === lesson.id;

          return (
            <div
              key={lesson.id}
              className={`rounded-full px-3 py-2 text-sm ${
                isCompleted
                  ? "bg-reef/12 text-ink"
                  : isActive
                    ? "bg-gold/20 text-ink"
                    : "bg-ink/5 text-ink/55"
              }`}
            >
              {index + 1}. {lesson.shortLabel} {isCompleted ? "完了" : isActive ? "今ここ" : "待機"}
            </div>
          );
        })}
      </div>

      {activeLesson ? (
        <div className="mt-4 rounded-[1.6rem] border border-ink/10 bg-white px-4 py-4 shadow-sm">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">今やる基礎</div>
          <h3 className="mt-2 font-display text-[1.35rem] text-ink">{activeLesson.title}</h3>
          <TagRow tags={activeLesson.examCoverageTags} />
          <TagRow tags={activeLesson.helpTags} tone="help" />
          <p className="mt-3 text-sm leading-7 text-ink/72">{activeLesson.summary}</p>

          <div className="mt-4 grid gap-2">
            {activeLesson.checkpoints.map((checkpoint) => (
              <div key={checkpoint} className="rounded-[1.1rem] bg-ink/5 px-3 py-3 text-sm leading-6 text-ink/74">
                {checkpoint}
              </div>
            ))}
          </div>

          <button
            className="mt-4 inline-flex items-center rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm transition hover:bg-ink/90"
            onClick={() => onCompleteLesson(activeLesson.id)}
            type="button"
          >
            この基礎を完了する
          </button>
        </div>
      ) : (
        <div className="mt-4 rounded-[1.6rem] border border-reef/15 bg-reef/10 px-4 py-4 text-sm leading-7 text-ink/76">
          基礎はすべて完了です。この下に問題が開いているので、確認の順番を思い出しながら解けます。
        </div>
      )}

      {requiredVocabulary.length > 0 ? (
        <div className="mt-4 rounded-[1.6rem] bg-white px-4 py-4 shadow-sm">
          <div className="flex items-center gap-2 text-[0.72rem] tracking-[0.12em] text-ink/42">
            <BookOpenText size={14} />
            <span>先に見ておく用語</span>
          </div>
          <div className="mt-3 grid gap-3">
            {requiredVocabulary.map((entry) => (
              <div key={entry.vocabularyId} className="rounded-[1.15rem] bg-ink/5 px-3 py-3">
                <div className="font-display text-lg text-ink">{entry.label}</div>
                <div className="mt-1 text-sm leading-6 text-ink/68">{entry.definition}</div>
                {entry.examTips ? <div className="mt-2 text-xs leading-6 text-ink/52">試験ポイント: {entry.examTips}</div> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 rounded-[1.6rem] bg-ink/5 px-4 py-4">
        <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">問題に入ったらこの順で見る</div>
        <div className="mt-3 grid gap-2">
          {answerOutline.map((line) => (
            <div key={line} className="rounded-[1.15rem] bg-white px-3 py-3 text-sm leading-6 text-ink/74">
              {line}
            </div>
          ))}
        </div>
      </div>

      <div
        className={`mt-4 flex items-start gap-3 rounded-[1.5rem] px-4 py-4 text-sm leading-7 ${
          canOpenMission ? "bg-reef/10 text-ink" : "bg-gold/18 text-ink"
        }`}
      >
        {canOpenMission ? (
          <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
        ) : (
          <LockKeyhole className="mt-0.5 shrink-0" size={18} />
        )}
        <p>
          {canOpenMission
            ? "基礎がそろったので、ここから下の実践問題に進めます。"
            : "基礎が終わるまでは実践問題は開きません。まずは今の基礎を終えてから下へ進みます。"}
        </p>
      </div>
    </div>
  );
}
