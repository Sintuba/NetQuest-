import Link from "next/link";
import type { Route } from "next";
import { AlertCircle } from "lucide-react";

type WeakTopicCardProps = {
  topicName: string;
  reason: string;
  href: Route;
};

export function WeakTopicCard({ topicName, reason, href }: WeakTopicCardProps) {
  return (
    <Link className="rounded-[1.35rem] border border-amber-200 bg-amber-50/90 p-4 shadow-panel" href={href}>
      <div className="flex items-center gap-2 text-[0.78rem] font-semibold text-amber-700">
        <AlertCircle size={16} />
        苦手分野
      </div>
      <h3 className="mt-3 text-[1rem] font-semibold text-ink">{topicName}</h3>
      <p className="mt-2 text-[0.85rem] leading-6 text-ink/62">{reason}</p>
    </Link>
  );
}
