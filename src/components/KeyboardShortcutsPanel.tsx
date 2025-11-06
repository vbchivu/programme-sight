import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HelpCircle } from "lucide-react";

export default function KeyboardShortcutsPanel({ open }: { open: boolean }) {
    if (!open) return null;
    return (
        <Card className="mb-6 border-primary">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Keyboard Shortcuts
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div>
                    <Badge variant="secondary">J</Badge> Next • <Badge variant="secondary">K</Badge> Prev
                </div>
                <div>
                    <Badge variant="secondary">T</Badge> Accept Title • <Badge variant="secondary">L</Badge> Accept Level
                </div>
                <div>
                    <Badge variant="secondary">D</Badge> Accept Degree • <Badge variant="secondary">M</Badge> Accept Mode •{" "}
                    <Badge variant="secondary">I</Badge> Accept Intensity
                </div>
                <div>
                    <Badge variant="secondary">Shift+ T/D/L/M/I</Badge> Reject field
                </div>
                <div>
                    <Badge variant="secondary">S</Badge> Save • <Badge variant="secondary">⌘/Ctrl+S</Badge> Save
                </div>
            </CardContent>
        </Card>
    );
}
