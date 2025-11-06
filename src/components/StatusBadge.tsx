import { Status } from "@/types/programme";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, { label: string; variant: string }> = {
  unreviewed: { label: "Unreviewed", variant: "secondary" },
  verified: { label: "Verified", variant: "default" },
  corrected: { label: "Corrected", variant: "default" },
  unreachable: { label: "Unreachable", variant: "secondary" },
  needs_followup: { label: "Needs Follow-up", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  duplicate: { label: "Duplicate", variant: "secondary" },
  out_of_scope: { label: "Out of Scope", variant: "secondary" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  const colorClass = 
    status === "verified" ? "bg-success text-success-foreground hover:bg-success/90" :
    status === "needs_followup" ? "bg-warning text-warning-foreground hover:bg-warning/90" :
    status === "corrected" ? "bg-info text-info-foreground hover:bg-info/90" :
    status === "rejected" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" :
    status === "unreachable" ? "bg-status-unreachable text-white hover:bg-status-unreachable/90" :
    status === "duplicate" ? "bg-status-duplicate text-white hover:bg-status-duplicate/90" :
    status === "out_of_scope" ? "bg-status-outOfScope text-white hover:bg-status-outOfScope/90" :
    "bg-status-unreviewed text-white hover:bg-status-unreviewed/90";

  return (
    <Badge 
      variant={config.variant as any}
      className={`${colorClass} ${className}`}
    >
      {config.label}
    </Badge>
  );
}
