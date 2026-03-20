"use client";

import Link from "next/link";
import type { Route } from "next";
import { BarChart3, BookOpenText, CircleHelp, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type AppSection = "home" | "study" | "quiz" | "progress";

function getCurrentSection(pathname: string): AppSection {
  if (pathname.startsWith("/learn")) {
    return "study";
  }

  if (pathname.startsWith("/exam")) {
    return "quiz";
  }

  if (pathname.startsWith("/progress")) {
    return "progress";
  }

  return "home";
}

function TabButton({
  href,
  label,
  active,
  icon
}: {
  href: Route;
  label: string;
  active: boolean;
  icon: ReactNode;
}) {
  return (
    <Link
      className={`flex min-h-[4.75rem] flex-col items-center justify-center rounded-[1.15rem] px-2 py-2.5 transition ${
        active ? "bg-ink text-white shadow-sm" : "bg-transparent text-ink/60"
      }`}
      href={href}
    >
      <div
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
          active ? "bg-white/12 text-white" : "bg-ink/5 text-ink/70"
        }`}
      >
        {icon}
      </div>
      <span className={`mt-2 text-[0.72rem] font-medium leading-none ${active ? "text-white" : "text-ink/64"}`}>{label}</span>
    </Link>
  );
}

export function AppTabBar() {
  const pathname = usePathname();
  const currentSection = getCurrentSection(pathname);

  return (
    <>
      <div aria-hidden="true" className="h-[calc(6.75rem+env(safe-area-inset-bottom))] shrink-0" />
      <div className="app-bottom-bar fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-4 pb-[calc(0.8rem+env(safe-area-inset-bottom))]">
        <div className="rounded-[1.5rem] border border-white/85 bg-white/92 p-2 shadow-float backdrop-blur-xl">
          <div className="grid grid-cols-4 gap-1.5">
            <TabButton active={currentSection === "home"} href={"/" as Route} icon={<Home size={17} />} label="ホーム" />
            <TabButton active={currentSection === "study"} href={"/learn" as Route} icon={<BookOpenText size={17} />} label="学習" />
            <TabButton active={currentSection === "quiz"} href={"/exam" as Route} icon={<CircleHelp size={17} />} label="問題" />
            <TabButton active={currentSection === "progress"} href={"/progress" as Route} icon={<BarChart3 size={17} />} label="進捗" />
          </div>
        </div>
      </div>
    </>
  );
}
