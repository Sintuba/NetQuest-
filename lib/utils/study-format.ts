import type { ProgressStatus } from "@/domain/progress/types";

export function getProgressStatusLabel(status: ProgressStatus) {
  switch (status) {
    case "not_started":
      return "未着手";
    case "in_progress":
      return "学習中";
    case "review_needed":
      return "要復習";
    case "completed":
      return "完了";
    default:
      return status;
  }
}
