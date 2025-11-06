import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export type SimilarProgramme = {
    id: string;
    title: string;
    degree: string;
    level: string;
    url: string;
    similarity: number;
};

export default function SimilarProgrammeList({
    items,
    onUseId,
}: {
    items: SimilarProgramme[];
    onUseId: (id: string) => void;
}) {
    return (
        <div className="space-y-2">
            {items.map((s) => (
                <div
                    key={s.id}
                    className="border rounded-lg p-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between bg-card/50"
                >
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate">{s.title}</span>
                            <Badge variant="secondary">{s.degree}</Badge>
                            <Badge variant="secondary" className="capitalize">
                                {s.level}
                            </Badge>
                            <Badge variant="outline">{s.similarity}%</Badge>
                        </div>
                        <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline break-all"
                        >
                            {s.url} <ExternalLink className="inline h-3 w-3" />
                        </a>
                        <div className="text-xs text-muted-foreground mt-1">ID: {s.id}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <Button size="sm" onClick={() => onUseId(s.id)}>
                            Use ID
                        </Button>
                    </div>
                </div>
            ))}
            {items.length === 0 && (
                <div className="text-sm text-muted-foreground">No suggestions available.</div>
            )}
        </div>
    );
}
