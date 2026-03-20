type ExplanationPanelProps = {
  correctAnswer: string;
  explanation: string;
  incorrectReasons: string[];
  relatedTerms: string[];
};

export function ExplanationPanel({
  correctAnswer,
  explanation,
  incorrectReasons,
  relatedTerms
}: ExplanationPanelProps) {
  return (
    <section className="space-y-5 rounded-[1.5rem] border border-white/80 bg-white/88 p-5 shadow-panel">
      <div>
        <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">解説</p>
        <h3 className="mt-3 text-[1rem] font-semibold text-ink">正解: {correctAnswer}</h3>
        <p className="mt-3 text-sm leading-7 text-ink/68">{explanation}</p>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-ink">誤答理由</h4>
        <div className="mt-3 space-y-2">
          {incorrectReasons.map((reason) => (
            <p key={reason} className="rounded-[1rem] bg-ink/4 px-4 py-3 text-sm leading-6 text-ink/62">
              {reason}
            </p>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-ink">関連用語</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {relatedTerms.map((term) => (
            <span key={term} className="rounded-full bg-reef/10 px-3 py-1 text-[0.75rem] font-medium text-reef">
              {term}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
