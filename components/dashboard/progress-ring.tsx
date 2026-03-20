type ProgressRingProps = {
  value: number;
  label: string;
  caption: string;
};

export function ProgressRing({ value, label, caption }: ProgressRingProps) {
  const normalized = Math.min(100, Math.max(0, value));
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (normalized / 100) * circumference;

  return (
    <div className="relative flex h-44 w-44 items-center justify-center">
      <svg aria-hidden="true" className="h-full w-full -rotate-90" viewBox="0 0 180 180">
        <defs>
          <linearGradient id="readiness-ring" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#4f8cff" />
            <stop offset="55%" stopColor="#2dc7a1" />
            <stop offset="100%" stopColor="#ffcf5f" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" fill="none" r={radius} stroke="rgba(8, 17, 31, 0.09)" strokeWidth="12" />
        <circle
          cx="90"
          cy="90"
          fill="none"
          r={radius}
          stroke="url(#readiness-ring)"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeWidth="12"
        />
      </svg>

      <div className="absolute flex flex-col items-center text-center">
        <span className="font-display text-[0.68rem] uppercase tracking-[0.32em] text-ink/42">{label}</span>
        <span className="mt-1 font-display text-[3.35rem] font-semibold leading-none text-ink">{normalized}</span>
        <span className="mt-2 max-w-[9rem] text-sm leading-5 text-ink/58">{caption}</span>
      </div>
    </div>
  );
}
