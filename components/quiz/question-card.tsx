import { AnswerChoiceList } from "@/components/quiz/answer-choice-list";

type QuestionCardProps = {
  question: string;
  choices: string[];
  correctAnswer: string;
  hint: string;
};

export function QuestionCard({ question, choices, correctAnswer, hint }: QuestionCardProps) {
  return (
    <section className="space-y-4 rounded-[1.5rem] border border-white/80 bg-white/88 p-5 shadow-panel">
      <div>
        <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">問題</p>
        <p className="mt-3 text-[0.96rem] leading-7 text-ink">{question}</p>
      </div>
      <AnswerChoiceList choices={choices} correctAnswer={correctAnswer} />
      <button className="w-full rounded-[1rem] bg-ink px-4 py-3 text-sm font-semibold text-white">回答する</button>
      <details className="rounded-[1rem] bg-ink/4 px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-ink/70">ヒントを表示</summary>
        <p className="mt-3 text-sm leading-6 text-ink/62">{hint}</p>
      </details>
    </section>
  );
}
