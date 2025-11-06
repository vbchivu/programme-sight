import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AcceptButton, RejectButton } from "@/components/AcceptRejectButtons";
import { cn } from "@/lib/utils";
import { Level } from "@/types/programme";

type RowVisualState = "raw" | "accepted" | "corrected" | "rejected";

function stateClass(s: RowVisualState) {
    switch (s) {
        case "accepted":
            return "state-accepted";
        case "corrected":
            return "state-corrected";
        case "rejected":
            return "state-rejected";
        default:
            return "state-raw";
    }
}

export default function TypeDegreeCard(props: {
    // Level (Type)
    levelRaw: string;
    levelFinal: Level | null;
    levelState: RowVisualState;
    onAcceptLevel: () => void;
    onRejectLevel: () => void;
    onChangeLevelFinal: (v: Level | null) => void;

    // Degree abbrev
    degreeRaw: string;
    degreeFinal: string | null;
    degreeState: RowVisualState;
    onAcceptDegree: () => void;
    onRejectDegree: () => void;
    onChangeDegreeFinal: (v: string | null) => void;
}) {
    const {
        levelRaw, levelFinal, levelState, onAcceptLevel, onRejectLevel, onChangeLevelFinal,
        degreeRaw, degreeFinal, degreeState, onAcceptDegree, onRejectDegree, onChangeDegreeFinal,
    } = props;

    const showLevelDiff = !!levelFinal && levelFinal !== levelRaw;
    const showDegreeDiff = !!degreeFinal && degreeFinal.toUpperCase() !== degreeRaw.toUpperCase();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Programme Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">

                {/* Type (Level) */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Type </Label>
                        <div className="flex gap-2">
                            <AcceptButton aria-label="Accept level (type)" onClick={onAcceptLevel} />
                            <RejectButton aria-label="Reject level (type)" onClick={onRejectLevel} />
                        </div>
                    </div>

                    <div className={cn("text-sm p-2 rounded border", stateClass(levelState))}>
                        {!showLevelDiff ? (
                            <span className="text-muted-foreground">{levelRaw}</span>
                        ) : (
                            <span>
                                <span className="diff-old mr-2">{levelRaw}</span>
                                <span aria-hidden="true" className="mx-1">→</span>
                                <span className="diff-new">{levelFinal}</span>
                            </span>
                        )}
                    </div>

                    <Select
                        value={levelFinal ?? undefined}
                        onValueChange={(v) => onChangeLevelFinal((v as Level) || null)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Set corrected level (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="bachelor">Bachelor</SelectItem>
                            <SelectItem value="master">Master</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Degree abbreviation */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Degree</Label>
                        <div className="flex gap-2">
                            <AcceptButton aria-label="Accept degree abbreviation" onClick={onAcceptDegree} />
                            <RejectButton aria-label="Reject degree abbreviation" onClick={onRejectDegree} />
                        </div>
                    </div>

                    <div className={cn("text-sm p-2 rounded border", stateClass(degreeState))}>
                        {!showDegreeDiff ? (
                            <span className="text-muted-foreground">{degreeRaw || "—"}</span>
                        ) : (
                            <span>
                                <span className="diff-old mr-2">{degreeRaw || "—"}</span>
                                <span aria-hidden="true" className="mx-1">→</span>
                                <span className="diff-new">{degreeFinal}</span>
                            </span>
                        )}
                    </div>

                    <Input
                        value={degreeFinal ?? ""}
                        onChange={(e) => onChangeDegreeFinal(e.target.value ? e.target.value : null)}
                        placeholder="Set corrected degree abbreviation (optional)"
                    />
                </div>
            </CardContent>
        </Card>
    );
}
