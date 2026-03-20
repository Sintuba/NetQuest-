import Link from "next/link";
import type { Route } from "next";

type TopicListItemProps = {
  href: Route;
  code: string;
  name: string;
  summary: string;
  statusLabel: string;
  progressRate: number;
};

export function TopicListItem({ href, code, name, summary, statusLabel, progressRate }: TopicListItemProps) {
  return (
    <Link className="glass-panel block rounded-[1.35rem] border border-white/80 p-4 shadow-panel" href={href}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-ink/42">{code}</p>
        <span className="rounded-full bg-ink/6 px-2.5 py-1 text-[0.72rem] font-medium text-ink/58">{statusLabel}</span>
      </div>
      <h3 className="mt-3 text-[1rem] font-semibold text-ink">{name}</h3>
      <p className="mt-2 text-[0.86rem] leading-6 text-ink/62">{summary}</p>
      <div className="mt-4">
        <div className="flex items-center justify-between text-[0.78rem] text-ink/50">
          <span>進捗</span>
          <span>{progressRate}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-ink/8">
          <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${progressRate}%` }} />
        </div>
      </div>
    </Link>
  );
}
