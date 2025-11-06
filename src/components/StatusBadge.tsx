import { Status } from "@/types/programme";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

/**
 * Minimal, explicit mapping for the simplified statuses.
 */
const labelMap: Record<Status, string> = {
  unreviewed: "Unreviewed",
  correct: "Correct",
  false_positive: "False Positive",
  broken_url: "Broken URL",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Color choices: keep consistent with your theme tokens
  const colorClass =
    status === "correct"
      ? "bg-success text-success-foreground hover:bg-success/90"
      : status === "false_positive"
        ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
        : status === "broken_url"
          ? "bg-warning text-warning-foreground hover:bg-warning/90"
          : "bg-status-unreviewed text-white hover:bg-status-unreviewed/90";

  return (
    <Badge variant="secondary" className={`${colorClass} ${className ?? ""}`}>
      {labelMap[status]}
    </Badge>
  );
}
