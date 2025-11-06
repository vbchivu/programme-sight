import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord, UserStatus } from "@/types/programme";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import {
  coerceBool,
  coerceStatus,
  normalizeIntensity,
  normalizeLevel,
  normalizeStudyMode,
} from "@/lib/normalizers";

export function ImportDialog() {
  const { importRecords } = useData();
  const [open, setOpen] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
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
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json<Partial<ProgrammeRecord>>(worksheet);

          const validRecords: ProgrammeRecord[] = rows.map((r, idx) => {
            const rawStudyMode = String(r.study_mode ?? "");
            const rawIntensity = String(r.intensity ?? "");
            const rawTypes = String(r.types_ ?? "");
            const userStatus = (r as any).user_status as UserStatus | undefined;

            return {
              scrape_date: r.scrape_date || new Date().toISOString().split("T")[0],
              main_org_id: String(r.main_org_id ?? ""),
              main_org_name: r.main_org_name || "",
              main_org_country: r.main_org_country || "",
              study_department: r.study_department || "",
              study_name: r.study_name || "",
              study_id: String(r.study_id ?? ""),
              types_: rawTypes,
              degree_type: r.degree_type || "",
              study_mode: rawStudyMode,
              intensity: rawIntensity,
              source_url: r.source_url || "",
              extracted_url: r.extracted_url || "",
              auditor: r.auditor || "",
              date_processed: r.date_processed || "",

              // legacy UI status; will be mirrored from system_status later but seed to something legal
              status: coerceStatus(r.status),

              id_if_already_in_db: r.id_if_already_in_db || "",
              comments: r.comments || "",

              title_ok: coerceBool(r.title_ok),
              degree_ok: coerceBool(r.degree_ok),
              study_mode_ok: coerceBool(r.study_mode_ok),
              intensity_ok: coerceBool(r.intensity_ok),

              final_title: r.final_title || r.study_name || "",
              final_level: (r.final_level as any) || normalizeLevel(rawTypes),
              final_degree_code: r.final_degree_code || r.degree_type || "",
              final_study_mode: (r.final_study_mode as any) || normalizeStudyMode(rawStudyMode),
              final_intensity: (r.final_intensity as any) || normalizeIntensity(rawIntensity),
              final_url: r.final_url || r.extracted_url || "",

              http_status: r.http_status || "",
              unreachable_reason_code: r.unreachable_reason_code || "",

              assist_title_similarity: Number(r.assist_title_similarity) || 0,
              assist_degree_suggestion: r.assist_degree_suggestion || "",
              assist_mode_suggestion: r.assist_mode_suggestion || "",
              assist_intensity_suggestion: r.assist_intensity_suggestion || "",

              // new statuses
              user_status: userStatus ?? null,
              user_status_set_by: r.user_status_set_by || "",
              user_status_set_at: r.user_status_set_at || "",
              user_notes: r.user_notes || "",

              system_status: (r as any).system_status || "unreviewed",
              system_status_reason: (r as any).system_status_reason || "",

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

      // Robust for both CSV and XLSX
      reader.readAsArrayBuffer(file);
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
          <DialogDescription>Upload an Excel (.xlsx) or CSV file containing programme records.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="batch-name">Batch Name</Label>
            <Input
              id="batch-name"
              placeholder="e.g., January 2024 Import"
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
            <p className="text-sm text-muted-foreground text-center animate-pulse">Reading and validating records...</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
