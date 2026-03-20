type AnalysisSummaryProps = {
  correctRate: number;
  weakKeywords: string[];
  nextStep: string;
};

export function AnalysisSummary({ correctRate, weakKeywords, nextStep }: AnalysisSummaryProps) {
  return (
    <section className="space-y-5 rounded-[1.5rem] border border-white/80 bg-white/88 p-5 shadow-panel">
      <div>
        <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">分析</p>
        <div className="mt-3 rounded-[1.15rem] bg-reef/8 p-4">
          <p className="text-[0.8rem] text-ink/52">正答率</p>
          <p className="mt-2 text-[1.8rem] font-semibold leading-none text-ink">{correctRate}%</p>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-ink">苦手キーワード</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {weakKeywords.map((keyword) => (
            <span key={keyword} className="rounded-full bg-amber-100 px-3 py-1 text-[0.75rem] font-medium text-amber-700">
              {keyword}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-ink">次にやるべき内容</h4>
        <p className="mt-3 text-sm leading-7 text-ink/66">{nextStep}</p>
      </div>
    </section>
  );
}
