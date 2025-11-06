import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord, Level, StudyMode, Intensity, Status } from "@/types/programme";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

export function ImportDialog() {
  const { importRecords } = useData();
  const [open, setOpen] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const asStatus = (v: any): Status =>
    v === "unreviewed" || v === "correct" || v === "false_positive" || v === "broken_url" ? v : "unreviewed";

  const asLevelOrNull = (v: any): Level | null =>
    v === "bachelor" || v === "master" || v === "other" ? v : null;

  const asModeOrNull = (v: any): StudyMode | null =>
    v === "on_campus" || v === "online" || v === "hybrid" ? v : null;

  const asIntensityOrNull = (v: any): Intensity | null =>
    v === "full_time" || v === "part_time" || v === "mixed" || v === "unknown" ? v : null;

  const asBoolOrNull = (v: any): boolean | null =>
    v === null || v === undefined || v === "" ? null : Boolean(v);

  const processFile = async () => {
    if (!file || !batchName.trim()) {
      toast.error("Please provide a batch name and select a file");
      return;
    }

    setIsProcessing(true);

    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          let rows: any[] = [];

          if (file.name.endsWith(".csv")) {
            const text = data as string;
            const lines = text.split("\n");
            const headers = lines[0].split(",").map((h) => h.trim());
            rows = lines
              .slice(1)
              .filter((line) => line.trim())
              .map((line) => {
                const values = line.split(",");
                const r: any = {};
                headers.forEach((header, index) => {
                  r[header] = values[index]?.trim() ?? "";
                });
                return r;
              });
          } else {
            const wb = XLSX.read(data as string, { type: "binary" });
            const sheet = wb.SheetNames[0];
            const ws = wb.Sheets[sheet];
            rows = XLSX.utils.sheet_to_json(ws);
          }

          const validRecords: ProgrammeRecord[] = rows.map((r, idx) => {
            const status = asStatus(r.status);

            // Tri-state flags; enforce null when unreviewed
            let title_ok = asBoolOrNull(r.title_ok);
            let degree_ok = asBoolOrNull(r.degree_ok);
            let study_mode_ok = asBoolOrNull(r.study_mode_ok);
            let intensity_ok = asBoolOrNull(r.intensity_ok);
            if (status === "unreviewed") {
              title_ok = degree_ok = study_mode_ok = intensity_ok = null;
            }

            // Finals are null unless explicitly provided
            const final_title = (r.final_title ?? null) as string | null;
            const final_level = asLevelOrNull(r.final_level ?? null);
            const final_degree_code = (r.final_degree_code ?? null) as string | null;
            const final_study_mode = asModeOrNull(r.final_study_mode ?? null);
            const final_intensity = asIntensityOrNull(r.final_intensity ?? null);
            const final_url = (r.final_url ?? null) as string | null;

            return {
              scrape_date: r.scrape_date || new Date().toISOString().split("T")[0],
              main_org_id: String(r.main_org_id || ""),
              main_org_name: String(r.main_org_name || ""),
              main_org_country: String(r.main_org_country || ""),
              study_department: String(r.study_department || ""),
              study_name: String(r.study_name || ""),
              study_id: String(r.study_id || ""),
              types_: String(r.types_ || ""),
              degree_type: String(r.degree_type || ""),
              study_mode: String(r.study_mode || ""),
              intensity: String(r.intensity || ""),
              source_url: String(r.source_url || ""),
              extracted_url: String(r.extracted_url || ""),

              auditor: String(r.auditor || ""),
              date_processed: String(r.date_processed || ""),
              status,

              id_if_already_in_db: String(r.id_if_already_in_db || ""),
              comments: String(r.comments || ""),

              title_ok,
              degree_ok,
              study_mode_ok,
              intensity_ok,

              final_title,
              final_level,
              final_degree_code,
              final_study_mode,
              final_intensity,
              final_url,

              http_status: String(r.http_status || ""),
              unreachable_reason_code: String(r.unreachable_reason_code || ""),

              assist_title_similarity: Number(r.assist_title_similarity) || 0,
              assist_degree_suggestion: String(r.assist_degree_suggestion || ""),
              assist_mode_suggestion: String(r.assist_mode_suggestion || ""),
              assist_intensity_suggestion: String(r.assist_intensity_suggestion || ""),

              record_uid: String(r.record_uid || `REC-IMPORT-${Date.now()}-${idx}`),
              batch_id: String(r.batch_id || ""),

              page_title: r.page_title ?? null,
              h1_text: r.h1_text ?? null,
              degree_hints: r.degree_hints ?? null,
              level_hints: r.level_hints ?? null,
              mode_hints: r.mode_hints ?? null,
              intensity_hints: r.intensity_hints ?? null,
              content_snippet: r.content_snippet ?? null,
            };
          });

          importRecords(validRecords, batchName);
          toast.success(`Imported ${validRecords.length} records`);
          setOpen(false);
          setBatchName("");
          setFile(null);
        } catch (err) {
          console.error("Error parsing file:", err);
          toast.error("Failed to parse file. Please check the format.");
        } finally {
          setIsProcessing(false);
        }
      };

      if (file.name.endsWith(".csv")) reader.readAsText(file);
      else reader.readAsBinaryString(file);
    } catch (err) {
      console.error("Error processing file:", err);
      toast.error("Failed to process file");
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileUp className="h-4 w-4 mr-2" />
          Import
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Programme Records</DialogTitle>
          <DialogDescription>Upload an Excel (.xlsx) or CSV file containing programme records.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="batch-name">Batch Name</Label>
            <Input id="batch-name" placeholder="e.g., January 2026 Import" value={batchName} onChange={(e) => setBatchName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="file">File</Label>
            <Input id="file" type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} />
            {file && <p className="text-sm text-muted-foreground">Selected: {file.name}</p>}
          </div>
          <Button onClick={processFile} disabled={!file || !batchName.trim() || isProcessing} className="w-full">
            <Upload className="h-4 w-4 mr-2" />
            {isProcessing ? "Processing..." : "Import Records"}
          </Button>
          {isProcessing && <p className="text-sm text-muted-foreground text-center animate-pulse">Reading and validating records...</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
