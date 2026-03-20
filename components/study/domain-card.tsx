import Link from "next/link";
import type { Route } from "next";
import { ChevronRight } from "lucide-react";

type DomainCardProps = {
  href: Route;
  code: string;
  name: string;
  topicCount: number;
  progressRate: number;
  statusLabel: string;
  description: string;
};

export function DomainCard({ href, code, name, topicCount, progressRate, statusLabel, description }: DomainCardProps) {
  return (
    <Link className="glass-panel block rounded-[1.5rem] border border-white/80 p-5 shadow-panel" href={href}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-ink/42">{code}</p>
          <h2 className="mt-2 text-[1.05rem] font-semibold leading-6 text-ink">{name}</h2>
        </div>
        <ChevronRight className="mt-1 shrink-0 text-ink/30" size={18} />
      </div>
      <p className="mt-3 text-[0.88rem] leading-6 text-ink/62">{description}</p>
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-[0.8rem] text-ink/56">
          <span>{topicCount} topics</span>
          <span>{statusLabel}</span>
        </div>
        <div className="h-2 rounded-full bg-ink/8">
          <div className="h-2 rounded-full bg-reef" style={{ width: `${progressRate}%` }} />
        </div>
        <p className="text-[0.8rem] font-medium text-reef">{progressRate}% complete</p>
      </div>
    </Link>
  );
}
