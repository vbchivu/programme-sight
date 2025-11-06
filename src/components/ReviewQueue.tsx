import { useState, useMemo, KeyboardEvent, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord, Status } from "@/types/programme";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, Search, ExternalLink } from "lucide-react";
import { ImportDialog } from "./ImportDialog";
import { toast } from "sonner";

export function ReviewQueue() {
  const navigate = useNavigate();
  const { records, exportRecords, exportRecordsCsv, bulkUpdateRecords } = useData();
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOrg, setFilterOrg] = useState<string>("all");
  const [filterCountry, setFilterCountry] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");

  const uniqueOrgs = useMemo(
    () => Array.from(new Set(records.map((r) => r.main_org_name))).sort(),
    [records]
  );
  const uniqueCountries = useMemo(
    () => Array.from(new Set(records.map((r) => r.main_org_country))).sort(),
    [records]
  );

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        searchTerm === "" ||
        record.study_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.main_org_name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesOrg = filterOrg === "all" || record.main_org_name === filterOrg;
      const matchesCountry = filterCountry === "all" || record.main_org_country === filterCountry;
      const matchesStatus = filterStatus === "all" || record.status === filterStatus;

      return matchesSearch && matchesOrg && matchesCountry && matchesStatus;
    });
  }, [records, searchTerm, filterOrg, filterCountry, filterStatus]);

  const handleSelectAll = () => {
    if (selectedRecords.size === filteredRecords.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(filteredRecords.map((r) => r.record_uid)));
    }
  };

  const handleSelectRecord = (recordUid: string) => {
    const next = new Set(selectedRecords);
    if (next.has(recordUid)) next.delete(recordUid);
    else next.add(recordUid);
    setSelectedRecords(next);
  };

  const handleBulkStatusUpdate = (status: Status) => {
    if (selectedRecords.size > 0) {
      bulkUpdateRecords(Array.from(selectedRecords), { status });
      toast.success(`${selectedRecords.size} records updated to ${status}`);
      setSelectedRecords(new Set());
    }
  };

  const onRowClick = (recordUid: string) => navigate(`/review/${recordUid}`);
  const onRowKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, recordUid: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(`/review/${recordUid}`);
    }
  };
  const stopRow = (e: MouseEvent) => e.stopPropagation();

  const exportSubset = () => filteredRecords;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Review Queue</span>
            <div className="flex gap-2">
              <ImportDialog />
              {/* <Button
                variant="outline"
                size="sm"
                onClick={() => exportRecords(exportSubset())}
                title="Export filtered records as JSON"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Export JSON
              </Button> */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportRecordsCsv(exportSubset())}
                title="Export filtered records as CSV"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search programmes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterOrg} onValueChange={setFilterOrg}>
              <SelectTrigger>
                <SelectValue placeholder="Organization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organizations</SelectItem>
                {uniqueOrgs.map((org) => (
                  <SelectItem key={org} value={org}>
                    {org}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterCountry} onValueChange={setFilterCountry}>
              <SelectTrigger>
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {uniqueCountries.map((country) => (
                  <SelectItem key={country} value={country}>
                    {country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as Status | "all")}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="unreviewed">Unreviewed</SelectItem>
                <SelectItem value="correct">Correct</SelectItem>
                <SelectItem value="false_positive">False Positive</SelectItem>
                <SelectItem value="broken_url">Broken URL</SelectItem>
                <SelectItem value="wrong_source">Wrong Source</SelectItem> {/* NEW */}
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          {selectedRecords.size > 0 && (
            <div className="mb-4 p-4 bg-muted rounded-lg flex items-center gap-4">
              <span className="text-sm font-medium">{selectedRecords.size} selected</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("broken_url" as Status)}
              >
                Mark Broken URL
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("false_positive" as Status)}
              >
                Mark False Positive
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("wrong_source" as Status)} // NEW
              >
                Mark Wrong Source
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("correct" as Status)}
              >
                Mark Correct
              </Button>
            </div>
          )}

          {/* Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedRecords.size === filteredRecords.length && filteredRecords.length > 0}
                      onCheckedChange={handleSelectAll}
                      onClick={stopRow}
                    />
                  </TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Study Name</TableHead>
                  <TableHead>Type / Degree</TableHead>
                  <TableHead>Intensity</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Programme&nbsp;URL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => {
                    const level = (record.types_ || "").toString().replace(/_/g, " ");
                    const degree = record.degree_type || "";
                    const intensity = (record.intensity || "").toString().replace(/_/g, " ");
                    const mode = (record.study_mode || "").toString().replace(/_/g, " ");

                    return (
                      <TableRow
                        key={record.record_uid}
                        className="cursor-pointer hover:bg-muted/50 focus-within:bg-muted/50"
                        onClick={() => onRowClick(record.record_uid)}
                        onKeyDown={(e) => onRowKeyDown(e, record.record_uid)}
                        tabIndex={0}
                        role="button"
                        aria-label={`Open review for ${record.study_name}`}
                      >
                        <TableCell onClick={stopRow}>
                          <Checkbox
                            checked={selectedRecords.has(record.record_uid)}
                            onCheckedChange={() => handleSelectRecord(record.record_uid)}
                          />
                        </TableCell>

                        <TableCell>
                          <div className="font-medium">{record.main_org_name}</div>
                          <div className="text-sm text-muted-foreground">{record.main_org_country}</div>
                        </TableCell>

                        <TableCell className="max-w-xs truncate">{record.study_name}</TableCell>

                        <TableCell>
                          <div className="font-medium">{degree || "—"}</div>
                          <div className="text-xs text-muted-foreground">{level || "—"}</div>
                        </TableCell>

                        <TableCell className="capitalize">{intensity || "—"}</TableCell>
                        <TableCell className="capitalize">{mode || "—"}</TableCell>

                        <TableCell>
                          <StatusBadge status={record.status} />
                        </TableCell>

                        <TableCell onClick={stopRow}>
                          {record.extracted_url ? (
                            <a
                              href={record.extracted_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline"
                              title="Open programme page"
                              onClick={stopRow}
                              aria-label={`Open programme URL for ${record.study_name}`}
                            >
                              <ExternalLink className="h-4 w-4" />
                              <span className="sr-only">Open</span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            Showing {filteredRecords.length} of {records.length} records
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
