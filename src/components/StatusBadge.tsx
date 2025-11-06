import { Status } from "@/types/programme";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  const map: Record<Status, { label: string; cls: string }> = {
    unreviewed: { label: "Unreviewed", cls: "bg-muted text-foreground/80" },
    correct: { label: "Correct", cls: "bg-success text-success-foreground" },
    false_positive: { label: "False Positive", cls: "bg-destructive text-destructive-foreground" },
    broken_url: { label: "Broken URL", cls: "bg-status-unreachable text-white" },
    wrong_source: { label: "Wrong Source", cls: "bg-warning text-warning-foreground" },
  };

  const cfg = map[status] || map.unreviewed;
  return <Badge className={`${cfg.cls} ${className}`}>{cfg.label}</Badge>;
}
