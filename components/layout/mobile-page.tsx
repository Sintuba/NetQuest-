import type { ReactNode } from "react";
import { AppTabBar } from "@/components/navigation/app-tab-bar";

type MobilePageProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
};

export function MobilePage({ title, subtitle, eyebrow, children }: MobilePageProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col">
      <div className="safe-top safe-x px-4 pb-5 pt-4">
        <header className="glass-panel rounded-[1.75rem] border border-white/75 px-5 py-5 shadow-panel">
          {eyebrow ? <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-ink/45">{eyebrow}</p> : null}
          <h1 className="mt-2 font-display text-[1.9rem] leading-none text-ink">{title}</h1>
          {subtitle ? <p className="mt-3 text-[0.92rem] leading-6 text-ink/62">{subtitle}</p> : null}
        </header>
      </div>

      <div className="safe-x flex-1 px-4 pb-3">{children}</div>
      <AppTabBar />
    </main>
  );
}
