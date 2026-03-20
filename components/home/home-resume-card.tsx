import Link from "next/link";
import type { Route } from "next";
import { ChevronRight } from "lucide-react";

type HomeResumeCardProps = {
  topicName: string;
  domainName: string;
  summary: string;
  href: Route;
  progressLabel: string;
};

export function HomeResumeCard({ topicName, domainName, summary, href, progressLabel }: HomeResumeCardProps) {
  return (
    <Link className="glass-panel block rounded-[1.5rem] border border-white/80 p-5 shadow-panel" href={href}>
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink/42">学習再開</p>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[1.1rem] font-semibold leading-6 text-ink">{topicName}</h2>
          <p className="mt-1 text-[0.82rem] text-ink/52">{domainName}</p>
        </div>
        <ChevronRight className="mt-1 shrink-0 text-ink/36" size={18} />
      </div>
      <p className="mt-3 text-[0.9rem] leading-6 text-ink/65">{summary}</p>
      <div className="mt-4 inline-flex rounded-full bg-reef/10 px-3 py-1 text-[0.78rem] font-medium text-reef">{progressLabel}</div>
    </Link>
  );
}
