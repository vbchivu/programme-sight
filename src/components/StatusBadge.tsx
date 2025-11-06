import { Status } from "@/types/programme";
import { cn } from "@/lib/utils";
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Link2,
} from "lucide-react";

interface StatusBadgeProps {
  status: Status | "correct" | "false_positive" | "broken_url" | "wrong_source";
  className?: string;
}

/**
 * Uniform pill with consistent icon sizing & color using design tokens.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const map: Record<
    string,
    {
      label: string;
      icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
      className: string;
    }
  > = {
    unreviewed: {
      label: "Unreviewed",
      icon: HelpCircle,
      className: "bg-muted text-muted-foreground border-muted-foreground/20",
    },
    correct: {
      label: "Correct",
      icon: CheckCircle2,
      className:
        "bg-success/10 text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
    },
    false_positive: {
      label: "False Positive",
      icon: XCircle,
      className:
        "bg-warning/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30",
    },
    broken_url: {
      label: "Broken URL",
      icon: AlertTriangle,
      className:
        "bg-destructive/10 text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/30",
    },
    // NEW
    wrong_source: {
      label: "Wrong Source",
      icon: Link2,
      className:
        "bg-info/10 text-[hsl(var(--info))] border-[hsl(var(--info))]/30",
    },

    // Legacy/system statuses (still renderable)
    verified: {
      label: "Verified",
      icon: CheckCircle2,
      className:
        "bg-success/10 text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
    },
    corrected: {
      label: "Corrected",
      icon: AlertTriangle,
      className:
        "bg-warning/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30",
    },
    unreachable: {
      label: "Unreachable",
      icon: AlertTriangle,
      className: "bg-muted text-muted-foreground border-muted-foreground/20",
    },
    needs_followup: {
      label: "Needs Follow-up",
      icon: AlertTriangle,
      className:
        "bg-warning/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30",
    },
    rejected: {
      label: "Rejected",
      icon: XCircle,
      className:
        "bg-destructive/10 text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/30",
    },
    duplicate: {
      label: "Duplicate",
      icon: AlertTriangle,
      className: "bg-muted text-muted-foreground border-muted-foreground/20",
    },
    out_of_scope: {
      label: "Out of Scope",
      icon: AlertTriangle,
      className: "bg-muted text-muted-foreground border-muted-foreground/20",
    },
  };

  const cfg = map[status] ?? map["unreviewed"];
  const Icon = cfg.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-6 px-2 rounded-full border text-xs font-medium",
        "whitespace-nowrap select-none",
        cfg.className,
        className
      )}
      aria-label={`Status: ${cfg.label}`}
      title={cfg.label}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}
