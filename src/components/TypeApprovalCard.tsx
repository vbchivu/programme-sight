import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Status } from "@/types/programme";

export default function TypeApprovalCard({
    status,
    onChangeStatus,
    onSave,
}: {
    status: Status;
    onChangeStatus: (s: Status) => void;
    onSave: () => void;
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Status Approval</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    {/* <Label>User Status</Label> */}
                    <Select value={status} onValueChange={(v) => onChangeStatus(v as Status)}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="unreviewed">Unreviewed</SelectItem>
                            <SelectItem value="correct">Correct</SelectItem>
                            <SelectItem value="false_positive">False Positive</SelectItem>
                            <SelectItem value="broken_url">Broken URL</SelectItem>
                            <SelectItem value="wrong_source">Wrong Source</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <Button className="w-full" onClick={onSave}>Save</Button>
            </CardContent>
        </Card>
    );
}
