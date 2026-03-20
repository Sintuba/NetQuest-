import { Suspense } from "react";
import { ExamDetailShell } from "@/components/exam/exam-detail-shell";

export default function ExamHistoryDetailPage() {
  return (
    <Suspense fallback={null}>
      <ExamDetailShell />
    </Suspense>
  );
}
