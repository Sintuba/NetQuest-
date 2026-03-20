"use client";

import { useState } from "react";
import type { StudyTopicBundle } from "@/domain/exam/types";
import { AnalysisSummary } from "@/components/analysis/analysis-summary";
import { QuestionCard } from "@/components/quiz/question-card";
import { ExplanationPanel } from "@/components/study/explanation-panel";

const tabs = [
  { id: "study", label: "学習" },
  { id: "question", label: "問題" },
  { id: "explanation", label: "解説" },
  { id: "analysis", label: "分析" }
] as const;

type TabId = (typeof tabs)[number]["id"];

export function StudyDetailTabs({ bundle }: { bundle: StudyTopicBundle }) {
  const [activeTab, setActiveTab] = useState<TabId>("study");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2 rounded-[1.2rem] bg-white/72 p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`rounded-[0.95rem] px-2 py-3 text-[0.8rem] font-medium transition ${
              activeTab === tab.id ? "bg-ink text-white" : "text-ink/56"
            }`}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "study" ? (
        <section className="space-y-5 rounded-[1.5rem] border border-white/80 bg-white/88 p-5 shadow-panel">
          <div>
            <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">学習</p>
            <h2 className="mt-3 text-[1.08rem] font-semibold text-ink">{bundle.topic.name}</h2>
            <p className="mt-3 text-sm leading-7 text-ink/66">{bundle.studyNote.oneLiner}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">要点</h3>
            <div className="mt-3 space-y-2">
              {bundle.studyNote.keyPoints.map((point) => (
                <p key={point} className="rounded-[1rem] bg-ink/4 px-4 py-3 text-sm leading-6 text-ink/66">
                  {point}
                </p>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">実務例</h3>
            <p className="mt-3 text-sm leading-7 text-ink/66">{bundle.studyNote.practicalExample}</p>
          </div>
          <details className="rounded-[1rem] bg-ink/4 px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-ink/70">補足を表示</summary>
            <p className="mt-3 text-sm leading-7 text-ink/66">{bundle.studyNote.supplemental}</p>
          </details>
        </section>
      ) : null}

      {activeTab === "question" ? (
        <QuestionCard
          choices={bundle.question.choices}
          correctAnswer={bundle.question.correctAnswer}
          hint={bundle.question.hint}
          question={bundle.question.question}
        />
      ) : null}

      {activeTab === "explanation" ? (
        <ExplanationPanel
          correctAnswer={bundle.question.correctAnswer}
          explanation={bundle.question.explanation}
          incorrectReasons={bundle.question.incorrectReasons}
          relatedTerms={bundle.question.relatedTerms}
        />
      ) : null}

      {activeTab === "analysis" ? (
        <AnalysisSummary
          correctRate={bundle.analysis.correctRate}
          nextStep={bundle.analysis.nextStep}
          weakKeywords={bundle.analysis.weakKeywords}
        />
      ) : null}
    </div>
  );
}
