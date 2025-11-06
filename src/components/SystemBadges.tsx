import { ProgrammeRecord } from "@/types/programme";
import { Badge } from "@/components/ui/badge";
import { deriveSystemStatus } from "@/lib/deriveStatus";

export function SystemBadges({ record }: { record: ProgrammeRecord }) {
    const d = deriveSystemStatus(record);

    return (
        <div className="flex items-center gap-2">
            {/* Type Approval (user) */}
            {record.user_status === "correct" && (
                <Badge className="bg-success text-success-foreground hover:bg-success/90">Type OK</Badge>
            )}
            {record.user_status === "false_positive" && (
                <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive/90">False Positive</Badge>
            )}

            {/* System: Reviewed */}
            {d.review === "reviewed" && (
                <Badge className="bg-status-verified text-white hover:bg-status-verified/90">Verified</Badge>
            )}

            {/* System: Corrected */}
            {d.change === "corrected" && (
                <Badge className="bg-info text-info-foreground hover:bg-info/90">Corrected</Badge>
            )}
        </div>
    );
}
