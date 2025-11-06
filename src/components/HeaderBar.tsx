import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Keyboard } from "lucide-react";

export default function HeaderBar({
    studyName,
    orgName,
    country,
    index,
    total,
    canPrev,
    canNext,
    unsaved,
    onPrev,
    onNext,
    onSave,
    onBack,
    onToggleShortcuts,
}: {
    studyName: string;
    orgName: string;
    country: string;
    index: number;
    total: number;
    canPrev: boolean;
    canNext: boolean;
    unsaved: boolean;
    onPrev: () => void;
    onNext: () => void;
    onSave: () => void;
    onBack: () => void;
    onToggleShortcuts: () => void;
}) {
    return (
        <header className="border-b bg-card sticky top-0 z-10">
            <div className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" onClick={onBack}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Queue
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold">{studyName}</h1>
                            <p className="text-sm text-muted-foreground">
                                {orgName} • {country}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {unsaved && (
                            <Badge variant="outline" className="animate-fade-in">
                                Unsaved
                            </Badge>
                        )}
                        <Button variant="ghost" size="sm" onClick={onToggleShortcuts} aria-label="Keyboard Shortcuts">
                            <Keyboard className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={onPrev} disabled={!canPrev} aria-label="Previous">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            {index + 1} / {total}
                        </span>
                        <Button variant="outline" size="sm" onClick={onNext} disabled={!canNext} aria-label="Next">
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                        <Button onClick={onSave}>Save</Button>
                    </div>
                </div>
            </div>
        </header>
    );
}
