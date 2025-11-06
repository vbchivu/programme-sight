import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AcceptButton, RejectButton } from "@/components/AcceptRejectButtons";
import { cn } from "@/lib/utils";
import { Intensity, StudyMode } from "@/types/programme";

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

export default function FieldValidationCard(props: {
    // Title
    titleRaw: string;
    titleFinal: string | null;
    titleState: RowVisualState;
    onAcceptTitle: () => void;
    onRejectTitle: () => void;
    onChangeTitleFinal: (v: string | null) => void;

    // Mode
    modeRaw: string; // raw scraped
    modeFinal: StudyMode | null;
    modeState: RowVisualState;
    onAcceptMode: () => void;
    onRejectMode: () => void;
    onChangeModeFinal: (v: StudyMode | null) => void;

    // Intensity
    intensityRaw: string; // raw scraped
    intensityFinal: Intensity | null;
    intensityState: RowVisualState;
    onAcceptIntensity: () => void;
    onRejectIntensity: () => void;
    onChangeIntensityFinal: (v: Intensity | null) => void;
}) {
    const {
        titleRaw, titleFinal, titleState, onAcceptTitle, onRejectTitle, onChangeTitleFinal,
        modeRaw, modeFinal, modeState, onAcceptMode, onRejectMode, onChangeModeFinal,
        intensityRaw, intensityFinal, intensityState, onAcceptIntensity, onRejectIntensity, onChangeIntensityFinal,
    } = props;

    const showTitleDiff = !!titleFinal && titleFinal !== titleRaw;
    const showModeDiff = !!modeFinal && modeFinal !== modeRaw;
    const showIntensityDiff = !!intensityFinal && intensityFinal !== intensityRaw;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Programme Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Title</Label>
                        <div className="flex gap-2">
                            <AcceptButton aria-label="Accept title" onClick={onAcceptTitle} />
                            <RejectButton aria-label="Reject title" onClick={onRejectTitle} />
                        </div>
                    </div>

                    <div className={cn("text-sm p-2 rounded border", stateClass(titleState))}>
                        {!showTitleDiff ? (
                            <span className="text-muted-foreground">{titleRaw || "—"}</span>
                        ) : (
                            <span>
                                <span className="diff-old mr-2">{titleRaw || "—"}</span>
                                <span aria-hidden="true" className="mx-1">→</span>
                                <span className="diff-new">{titleFinal}</span>
                            </span>
                        )}
                    </div>

                    <Input
                        value={titleFinal ?? ""}
                        onChange={(e) => onChangeTitleFinal(e.target.value ? e.target.value : null)}
                        placeholder="Set corrected title (optional)"
                    />
                </div>

                {/* Study Mode */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Study Mode</Label>
                        <div className="flex gap-2">
                            <AcceptButton aria-label="Accept study mode" onClick={onAcceptMode} />
                            <RejectButton aria-label="Reject study mode" onClick={onRejectMode} />
                        </div>
                    </div>

                    <div className={cn("text-sm p-2 rounded border capitalize", stateClass(modeState))}>
                        {!showModeDiff ? (
                            <span className="text-muted-foreground">{modeRaw || "—"}</span>
                        ) : (
                            <span>
                                <span className="diff-old mr-2">{modeRaw || "—"}</span>
                                <span aria-hidden="true" className="mx-1">→</span>
                                <span className="diff-new">{modeFinal}</span>
                            </span>
                        )}
                    </div>

                    <Select
                        value={modeFinal ?? undefined}
                        onValueChange={(v) => onChangeModeFinal((v as StudyMode) || null)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Set corrected mode (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="on_campus">On Campus</SelectItem>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Intensity */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Intensity</Label>
                        <div className="flex gap-2">
                            <AcceptButton aria-label="Accept intensity" onClick={onAcceptIntensity} />
                            <RejectButton aria-label="Reject intensity" onClick={onRejectIntensity} />
                        </div>
                    </div>

                    <div className={cn("text-sm p-2 rounded border capitalize", stateClass(intensityState))}>
                        {!showIntensityDiff ? (
                            <span className="text-muted-foreground">{intensityRaw || "—"}</span>
                        ) : (
                            <span>
                                <span className="diff-old mr-2">{intensityRaw || "—"}</span>
                                <span aria-hidden="true" className="mx-1">→</span>
                                <span className="diff-new">{intensityFinal}</span>
                            </span>
                        )}
                    </div>

                    <Select
                        value={intensityFinal ?? undefined}
                        onValueChange={(v) => onChangeIntensityFinal((v as any) || null)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Set corrected intensity (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="full_time">Full Time</SelectItem>
                            <SelectItem value="part_time">Part Time</SelectItem>
                            <SelectItem value="mixed">Mixed</SelectItem>
                            <SelectItem value="unknown">Unknown</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}
