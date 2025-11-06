import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import SimilarProgrammeList, { SimilarProgramme } from "@/components/SimilarProgrammeList";

export default function ReviewNotesCard({
    comments,
    onChangeComments,
    dbId,
    onChangeDbId,
    suggestions,
    onUseId,
}: {
    comments: string;
    onChangeComments: (v: string) => void;
    dbId: string;
    onChangeDbId: (v: string) => void;
    suggestions: SimilarProgramme[];
    onUseId: (id: string) => void;
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Review Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="comments">Comments</Label>
                    <Textarea
                        id="comments"
                        value={comments}
                        onChange={(e) => onChangeComments(e.target.value)}
                        placeholder="Add review comments..."
                        rows={4}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="db_id">ID if already in DB</Label>
                    <Input
                        id="db_id"
                        value={dbId}
                        onChange={(e) => onChangeDbId(e.target.value)}
                        placeholder="Paste or choose an existing programme ID"
                    />
                </div>

                <div className="space-y-2">
                    <Label>Possible matches (simulated)</Label>
                    <SimilarProgrammeList items={suggestions} onUseId={onUseId} />
                </div>
            </CardContent>
        </Card>
    );
}
