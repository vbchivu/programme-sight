import { deriveSystemStatus } from "@/lib/deriveStatus";
import { sampleRecords } from "@/lib/sampleData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DevTests() {
    const cases = [
        {
            name: "Sample records unchanged -> reviewed, unchanged -> legacy verified",
            run: () => {
                const d = deriveSystemStatus(sampleRecords[0]);
                return d.review === "reviewed" && d.change === "unchanged" && d.legacyStatus === "verified";
            },
        },
        {
            name: "Changing title should mark corrected",
            run: () => {
                const rec = { ...sampleRecords[0], final_title: sampleRecords[0].final_title + " X" };
                const d = deriveSystemStatus(rec);
                return d.change === "corrected" && d.corrections.includes("final_title");
            },
        },
    ];

    const results = cases.map((c) => ({ name: c.name, pass: c.run() }));

    return (
        <div className="container mx-auto px-6 py-8">
            <Card>
                <CardHeader><CardTitle>Derivation Tests</CardTitle></CardHeader>
                <CardContent>
                    <ul className="space-y-2">
                        {results.map((r, i) => (
                            <li key={i} className={`p-2 rounded ${r.pass ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                {r.pass ? "✅" : "❌"} {r.name}
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
