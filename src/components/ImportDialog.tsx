import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord } from "@/types/programme";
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
          const data = e.target?.result;
          let records: Partial<ProgrammeRecord>[] = [];

          if (file.name.endsWith(".csv")) {
            // Parse CSV
            const text = data as string;
            const lines = text.split("\n");
            const headers = lines[0].split(",").map(h => h.trim());
            
            records = lines.slice(1).filter(line => line.trim()).map(line => {
              const values = line.split(",");
              const record: any = {};
              headers.forEach((header, index) => {
                record[header] = values[index]?.trim() || "";
              });
              return record;
            });
          } else {
            // Parse Excel
            const workbook = XLSX.read(data, { type: "binary" });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            records = XLSX.utils.sheet_to_json(worksheet);
          }

          // Transform and validate records
          const validRecords: ProgrammeRecord[] = records.map((r, idx) => ({
            scrape_date: r.scrape_date || new Date().toISOString().split("T")[0],
            main_org_id: r.main_org_id || "",
            main_org_name: r.main_org_name || "",
            main_org_country: r.main_org_country || "",
            study_department: r.study_department || "",
            study_name: r.study_name || "",
            study_id: r.study_id || "",
            types_: r.types_ || "",
            degree_type: r.degree_type || "",
            study_mode: r.study_mode || "",
            intensity: r.intensity || "",
            source_url: r.source_url || "",
            extracted_url: r.extracted_url || "",
            auditor: r.auditor || "",
            date_processed: r.date_processed || "",
            status: (r.status as any) || "unreviewed",
            id_if_already_in_db: r.id_if_already_in_db || "",
            comments: r.comments || "",
            title_ok: Boolean(r.title_ok),
            degree_ok: Boolean(r.degree_ok),
            study_mode_ok: Boolean(r.study_mode_ok),
            intensity_ok: Boolean(r.intensity_ok),
            final_title: r.final_title || r.study_name || "",
            final_level: (r.final_level as any) || "bachelor",
            final_degree_code: r.final_degree_code || r.degree_type || "",
            final_study_mode: (r.final_study_mode as any) || "on_campus",
            final_intensity: (r.final_intensity as any) || "full_time",
            final_url: r.final_url || r.extracted_url || "",
            http_status: r.http_status || "",
            unreachable_reason_code: r.unreachable_reason_code || "",
            assist_title_similarity: Number(r.assist_title_similarity) || 0,
            assist_degree_suggestion: r.assist_degree_suggestion || "",
            assist_mode_suggestion: r.assist_mode_suggestion || "",
            assist_intensity_suggestion: r.assist_intensity_suggestion || "",
            record_uid: r.record_uid || `REC-IMPORT-${Date.now()}-${idx}`,
            batch_id: r.batch_id || "",
          }));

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
              placeholder="e.g., January 2024 Import"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="file">File</Label>
            <Input
              id="file"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
            {file && (
              <p className="text-sm text-muted-foreground">
                Selected: {file.name}
              </p>
            )}
          </div>
          <Button
            onClick={processFile}
            disabled={!file || !batchName.trim() || isProcessing}
            className="w-full"
          >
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
