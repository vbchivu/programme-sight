import { useState } from "react";
import { useData } from "@/hooks/useData";
import { ProgrammeRecord, Status, Level, StudyMode, Intensity } from "@/types/programme";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

const allowedStatuses: Status[] = ["unreviewed", "correct", "false_positive", "broken_url", "wrong_source"];

function parseBoolOrNull(v: any): boolean | null {
  if (v === undefined || v === null || v === "") return null;
  const s = String(v).trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(s)) return true;
  if (["false", "0", "no", "n"].includes(s)) return false;
  return null;
}

function parseOrNull<T = string>(v: any): T | null {
  return v === undefined || v === null || v === "" ? null : (v as T);
}

export function ImportDialog() {
  const { importRecords } = useData();
  const [open, setOpen] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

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
            const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
            const headers = lines[0].split(",").map((h) => h.trim());
            rows = lines.slice(1).map((line) => {
              const values = line.split(",");
              const r: any = {};
              headers.forEach((h, i) => (r[h] = values[i]?.trim() ?? ""));
              return r;
            });
          } else {
            const workbook = XLSX.read(data, { type: "binary" });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            rows = XLSX.utils.sheet_to_json(worksheet);
          }

          const validRecords: ProgrammeRecord[] = rows.map((r, idx) => {
            const statusRaw = String(r.status || "unreviewed").trim().toLowerCase();
            const status: Status = (allowedStatuses as string[]).includes(statusRaw) ? (statusRaw as Status) : "unreviewed";

            const title_ok = parseBoolOrNull(r.title_ok);
            const degree_ok = parseBoolOrNull(r.degree_ok);
            const study_mode_ok = parseBoolOrNull(r.study_mode_ok);
            const intensity_ok = parseBoolOrNull(r.intensity_ok);

            return {
              scrape_date: r.scrape_date || new Date().toISOString().split("T")[0],
              main_org_id: String(r.main_org_id ?? ""),
              main_org_name: r.main_org_name || "",
              main_org_country: r.main_org_country || "",
              study_department: r.study_department || "",
              study_name: r.study_name || "",
              study_id: String(r.study_id ?? ""),
              types_: r.types_ || "",
              degree_type: r.degree_type || "",
              study_mode: r.study_mode || "",
              intensity: r.intensity || "",
              source_url: r.source_url || "",
              extracted_url: r.extracted_url || "",
              auditor: r.auditor || "",
              date_processed: r.date_processed || "",

              status,

              id_if_already_in_db: r.id_if_already_in_db || "",
              comments: r.comments || "",

              title_ok,
              degree_ok,
              study_mode_ok,
              intensity_ok,

              final_title: parseOrNull<string>(r.final_title),
              final_level: parseOrNull<Level>(r.final_level),
              final_degree_code: parseOrNull<string>(r.final_degree_code),
              final_study_mode: parseOrNull<StudyMode>(r.final_study_mode),
              final_intensity: parseOrNull<Intensity>(r.final_intensity),

              http_status: r.http_status || "",
              unreachable_reason_code: r.unreachable_reason_code || "",

              assist_title_similarity: Number(r.assist_title_similarity) || 0,
              assist_degree_suggestion: r.assist_degree_suggestion || "",
              assist_mode_suggestion: r.assist_mode_suggestion || "",
              assist_intensity_suggestion: r.assist_intensity_suggestion || "",

              page_title: parseOrNull<string>(r.page_title),
              h1_text: parseOrNull<string>(r.h1_text),
              degree_hints: r.degree_hints ?? null,
              level_hints: r.level_hints ?? null,
              mode_hints: r.mode_hints ?? null,
              intensity_hints: r.intensity_hints ?? null,
              content_snippet: parseOrNull<string>(r.content_snippet),

              record_uid: r.record_uid || `REC-IMPORT-${Date.now()}-${idx}`,
              batch_id: r.batch_id || "",
            };
          });

          importRecords(validRecords, batchName);
          toast.success(`Imported ${validRecords.length} records`);
          setOpen(false);
          setBatchName("");
          setFile(null);
        } catch (error) {
          console.error("Error parsing file:", error);
          toast.error("Failed to parse file. Please check the format.");
        } finally {
          setIsProcessing(false);
        }
      };

      if (file.name.endsWith(".csv")) {
        reader.readAsText(file);
      } else {
        reader.readAsBinaryString(file);
      }
    } catch (error) {
      console.error("Error processing file:", error);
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
          <DialogDescription>
            Upload an Excel (.xlsx) or CSV file containing programme records.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="batch-name">Batch Name</Label>
            <Input
              id="batch-name"
              placeholder="e.g., January 2025 Import"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
            />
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
          {isProcessing && (
            <p className="text-sm text-muted-foreground text-center animate-pulse">
              Reading and validating records...
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
