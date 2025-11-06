import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Zap, X as XIcon, ArrowRight } from "lucide-react";
import { pillGrey, pillGreen, pillOrange, pillOrangeStruck, acceptBtn, rejectBtn } from "@/lib/uiTokens";

type RowState = "raw" | "accepted" | "corrected" | "rejected";

export interface FieldValidationRowProps {
    label: string;
    rawValue: string;
    finalValue: string | null;
    state: RowState;
    onAccept: () => void;
    onReject: () => void;
    editor?: ReactNode; // input/select for final value
    helpText?: string;
    testId?: string;
}

export default function FieldValidationRow({
    label,
    rawValue,
    finalValue,
    state,
    onAccept,
    onReject,
    editor,
    helpText,
    testId,
}: FieldValidationRowProps) {
    const renderValue = () => {
        if (state === "corrected" && finalValue != null && finalValue !== rawValue) {
            return (
                <div className="flex items-center gap-2">
                    <span className={pillOrangeStruck}>{rawValue}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className={pillGreen}>{finalValue}</span>
                </div>
            );
        }
        if (state === "accepted") return <span className={pillGreen}>{rawValue}</span>;
        if (state === "rejected") return <span className={pillOrangeStruck}>{rawValue}</span>;
        return <span className={pillGrey}>{rawValue}</span>; // raw
    };

    return (
        <div className="space-y-2" data-testid={testId}>
            <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">{label}</Label>
                <div className="flex items-center gap-2">
                    <Button size="sm" className={acceptBtn} onClick={onAccept}>
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                    </Button>
                    <Button size="sm" className={rejectBtn} onClick={onReject}>
                        <XIcon className="h-3 w-3 mr-1" />
                        Reject
                    </Button>
                </div>
            </div>
            <div className="text-sm p-2 rounded bg-muted">
                {renderValue()}
            </div>
            {editor}
            {helpText && <div className="text-xs text-muted-foreground">{helpText}</div>}
        </div>
    );
}
