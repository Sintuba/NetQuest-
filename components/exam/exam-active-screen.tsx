"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Flag, TriangleAlert } from "lucide-react";
import type { ExamMode, ExamQuestionState } from "@/lib/exam/types";

function hasAnswer(question: ExamQuestionState) {
  return question.answerText.trim().length > 0 || question.selectedOptionIds.length > 0;
}

export function ExamActiveScreen({
  mode,
  timerLabel,
  questions,
  currentIndex,
  currentQuestion,
  answeredCount,
  flaggedCount,
  error,
  isSubmitting,
  isReviewingCurrent,
  onJumpToQuestion,
  onToggleFlag,
  onToggleOption,
  onUpdateAnswerText,
  onUpdateConfidence,
  onUpdateSelfScore,
  onPrev,
  onReviewOrNext,
  onSubmit
}: {
  mode: ExamMode;
  timerLabel: string;
  questions: ExamQuestionState[];
  currentIndex: number;
  currentQuestion: ExamQuestionState | null;
  answeredCount: number;
  flaggedCount: number;
  error: string | null;
  isSubmitting: boolean;
  isReviewingCurrent: boolean;
  onJumpToQuestion: (index: number) => void;
  onToggleFlag: () => void;
  onToggleOption: (optionId: string) => void;
  onUpdateAnswerText: (value: string) => void;
  onUpdateConfidence: (value: number) => void;
  onUpdateSelfScore: (value: number) => void;
  onPrev: () => void;
  onReviewOrNext: () => void;
  onSubmit: () => void;
}) {
  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <motion.section animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 14 }} transition={{ duration: 0.35 }}>
        <div className="flex items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>
          <div className="rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm">
            {mode === "timed" ? "Timed Exam" : "Explain Mode"}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="rounded-[1.8rem] border border-white/75 bg-white/88 px-4 py-4 shadow-panel">
            <div className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Question</div>
            <div className="mt-2 flex items-end justify-between gap-3 sm:block">
              <div className="font-display text-3xl text-ink">
                {currentIndex + 1} / {questions.length}
              </div>
              <div className="text-sm text-ink/62 sm:mt-2">回答済み {answeredCount} / フラグ {flaggedCount}</div>
            </div>
          </div>
          <div className="rounded-[1.8rem] border border-white/75 bg-ink px-4 py-4 text-white shadow-panel sm:min-w-[8.5rem] sm:text-right">
            <div className="text-[0.65rem] uppercase tracking-[0.28em] text-white/55">
              {mode === "timed" ? "Remaining" : "Elapsed"}
            </div>
            <div className="mt-2 font-display text-3xl">{timerLabel}</div>
          </div>
        </div>
      </motion.section>

      <section className="mt-5 grid gap-4">
        <div className="flex flex-wrap gap-2">
          {questions.map((question, index) => (
            <button
              key={question.itemId}
              className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm transition ${
                index === currentIndex
                  ? "border-ink bg-ink text-white"
                  : question.result
                    ? "border-reef/30 bg-reef/10 text-ink"
                    : hasAnswer(question)
                      ? "border-gold/40 bg-gold/20 text-ink"
                      : "border-ink/10 bg-white text-ink/55"
              }`}
              onClick={() => onJumpToQuestion(index)}
              type="button"
            >
              {index + 1}
            </button>
          ))}
        </div>

        {error ? (
          <div className="rounded-[1.5rem] border border-rose/20 bg-rose/10 px-4 py-4 text-sm leading-6 text-rose">
            {error}
          </div>
        ) : null}

        {currentQuestion ? (
          <div className="rounded-[2rem] border border-white/75 bg-white/90 px-5 py-6 shadow-float">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
              <div>
                <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">
                  {currentQuestion.mission.domainLabel}
                </div>
                <h1 className="mt-2 font-display text-3xl leading-tight text-ink">{currentQuestion.mission.title}</h1>
              </div>
              <button
                className={`rounded-full border px-4 py-2 text-sm ${
                  currentQuestion.flagged
                    ? "border-gold/30 bg-gold/20 text-ink"
                    : "border-ink/10 bg-white text-ink/62"
                }`}
                onClick={onToggleFlag}
                type="button"
              >
                <span className="inline-flex items-center gap-2">
                  <Flag size={14} />
                  {currentQuestion.flagged ? "Flagged" : "Flag"}
                </span>
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-ink/72">{currentQuestion.mission.scenarioBody}</p>

            {currentQuestion.mission.options.length > 0 ? (
              <div className="mt-5 grid gap-3">
                {currentQuestion.mission.options.map((option) => {
                  const active = currentQuestion.selectedOptionIds.includes(option.id);

                  return (
                    <button
                      key={option.id}
                      className={`rounded-[1.4rem] border px-4 py-4 text-left transition ${
                        active ? "border-ink bg-ink/5 text-ink" : "border-ink/10 bg-white text-ink/75"
                      }`}
                      onClick={() => onToggleOption(option.id)}
                      type="button"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${
                            active ? "bg-ink text-white" : "bg-ink/5 text-ink/55"
                          }`}
                        >
                          {option.label}
                        </div>
                        <div className="flex-1 text-sm leading-7">{option.body}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {currentQuestion.mission.missionType !== "multiple_choice" ? (
              <div className="mt-5">
                <div className="text-[0.65rem] uppercase tracking-[0.24em] text-ink/45">Your Reasoning</div>
                <textarea
                  className="mt-3 min-h-32 w-full rounded-[1.5rem] border border-ink/10 bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition focus:border-reef"
                  onChange={(event) => onUpdateAnswerText(event.target.value)}
                  placeholder="切り分けの順番と、最後に確認する設定を短く書いてください。"
                  value={currentQuestion.answerText}
                />
              </div>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.4rem] bg-ink/5 px-4 py-4">
                <div className="text-xs uppercase tracking-[0.22em] text-ink/45">Confidence</div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((value) => (
                    <button
                      key={value}
                      className={`rounded-full px-3 py-2 text-sm ${
                        currentQuestion.confidenceLevel === value ? "bg-ink text-white" : "bg-white text-ink/62"
                      }`}
                      onClick={() => onUpdateConfidence(value)}
                      type="button"
                    >
                      {value === 1 ? "低" : value === 2 ? "中" : "高"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[1.4rem] bg-ink/5 px-4 py-4">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-ink/45">
                  <span>Self Score</span>
                  <span>{currentQuestion.selfScore}</span>
                </div>
                <input
                  className="mt-4 h-2 w-full accent-[#4f8cff]"
                  max="100"
                  min="0"
                  onChange={(event) => onUpdateSelfScore(Number(event.target.value))}
                  step="5"
                  type="range"
                  value={currentQuestion.selfScore}
                />
              </div>
            </div>

            {mode === "untimed" && currentQuestion.result ? (
              <div className="mt-5 rounded-[1.6rem] border border-reef/20 bg-reef/10 px-4 py-4">
                <div className="flex items-center gap-2 text-sm text-ink">
                  {currentQuestion.result.isCorrect ? <BadgeCheck size={16} /> : <TriangleAlert size={16} />}
                  <span>Final Score {currentQuestion.result.finalScore}</span>
                </div>
                <p className="mt-3 text-sm leading-7 text-ink/72">{currentQuestion.result.reasoningSummary}</p>
                <div className="mt-3 rounded-[1.2rem] bg-white/85 px-3 py-3 text-sm leading-6 text-ink/72">
                  {currentQuestion.result.whyItMatters}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <div aria-hidden="true" className="h-[8.75rem] shrink-0" />

      <div className="app-bottom-bar fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="rounded-[1.75rem] bg-ink px-3 py-3 shadow-float">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[0.85fr,1fr,1fr] sm:gap-3">
            <button
              className="rounded-[1.2rem] bg-white/10 px-4 py-4 text-sm text-white"
              disabled={currentIndex === 0 || isSubmitting}
              onClick={onPrev}
              type="button"
            >
              戻る
            </button>
            <button
              className="rounded-[1.2rem] bg-white/10 px-4 py-4 text-sm leading-tight text-white"
              disabled={isSubmitting || isReviewingCurrent}
              onClick={onReviewOrNext}
              type="button"
            >
              {mode === "untimed"
                ? isReviewingCurrent
                  ? "採点中..."
                  : currentQuestion?.result
                    ? currentIndex === questions.length - 1
                      ? "提出へ"
                      : "次へ"
                    : "採点して次へ"
                : currentIndex === questions.length - 1
                  ? "最後を確認"
                  : "次へ"}
            </button>
            <button
              className="col-span-2 rounded-[1.2rem] bg-white px-4 py-4 text-sm font-medium text-ink sm:col-span-1"
              disabled={isSubmitting}
              onClick={onSubmit}
              type="button"
            >
              {isSubmitting ? "提出中..." : "提出する"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-white/58">
            <span>{mode === "timed" ? "途中採点なし" : "その場で解説あり"}</span>
            <span>
              {answeredCount}/{questions.length} answered
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
