type AnswerChoiceListProps = {
  choices: string[];
  correctAnswer: string;
};

export function AnswerChoiceList({ choices, correctAnswer }: AnswerChoiceListProps) {
  return (
    <div className="space-y-3">
      {choices.map((choice, index) => {
        const isCorrect = choice === correctAnswer;

        return (
          <label
            key={choice}
            className={`block rounded-[1.15rem] border p-4 text-sm leading-6 ${
              isCorrect ? "border-emerald-300 bg-emerald-50/90 text-ink" : "border-ink/10 bg-white/80 text-ink/74"
            }`}
          >
            <div className="flex gap-3">
              <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-ink/8 text-[0.72rem] font-semibold text-ink/60">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{choice}</span>
            </div>
          </label>
        );
      })}
    </div>
  );
}
