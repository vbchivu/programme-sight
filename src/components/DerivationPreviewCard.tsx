import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { pillGrey, pillGreen, pillOrangeStruck } from "@/lib/uiTokens";
import { Level, StudyMode, Intensity, Status } from "@/types/programme";

type Row = {
    label: string;
    rawValue: string;
    finalValue: string | Level | StudyMode | Intensity | null;
    accepted: boolean; // ok == true
    rejected: boolean; // ok == false
};

export default function DerivationPreviewCard({
    status,
    rows,
}: {
    status: Status;
    rows: Row[];
}) {
    const renderRow = (r: Row) => {
        const isChanged = r.finalValue != null && String(r.finalValue) !== String(r.rawValue);
        if (isChanged) {
            return (
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-[140px] text-muted-foreground">{r.label}</div>
                    <div className="flex items-center gap-2">
                        <span className={pillOrangeStruck}>{String(r.rawValue)}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        <span className={pillGreen}>{String(r.finalValue)}</span>
                    </div>
                </div>
            );
        }

        const cls = r.accepted ? pillGreen : r.rejected ? pillOrangeStruck : pillGrey;
        return (
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-[140px] text-muted-foreground">{r.label}</div>
                <div className={cls}>{String(r.rawValue)}</div>
            </div>
        );
    };

    return (
        <Card className="animate-fade-in">
            <CardHeader>
                <CardTitle>Preview </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant="secondary">{status}</Badge>
                </div>
                <div className="space-y-2">{rows.map((r, i) => <div key={i}>{renderRow(r)}</div>)}</div>
            </CardContent>
        </Card>
    );
}
