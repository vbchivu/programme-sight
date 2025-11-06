import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/hooks/useData";
import { ProgrammeRecord, Status } from "@/types/programme";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, Search } from "lucide-react";
import { toast } from "sonner";

export function ReviewQueue() {
  const navigate = useNavigate();
  const { records, exportRecords, bulkUpdateRecords } = useData();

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
    return records.filter((r) => {
      const matchesSearch =
        !searchTerm ||
        r.study_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.main_org_name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesOrg = filterOrg === "all" || r.main_org_name === filterOrg;
      const matchesCountry = filterCountry === "all" || r.main_org_country === filterCountry;
      const matchesStatus = filterStatus === "all" || r.status === filterStatus;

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
    next.has(recordUid) ? next.delete(recordUid) : next.add(recordUid);
    setSelectedRecords(next);
  };

  const handleBulkStatusUpdate = (status: Status) => {
    if (selectedRecords.size > 0) {
      bulkUpdateRecords(Array.from(selectedRecords), { status });
      toast.success(`${selectedRecords.size} records → ${status}`);
      setSelectedRecords(new Set());
    }
  };

  const getDomain = (url: string) => {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Review Queue</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => exportRecords(filteredRecords)}>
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
                {uniqueCountries.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filterStatus}
              onValueChange={(v) => setFilterStatus(v as Status | "all")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="unreviewed">Unreviewed</SelectItem>
                <SelectItem value="correct">Correct</SelectItem>
                <SelectItem value="false_positive">False Positive</SelectItem>
                <SelectItem value="broken_url">Broken URL</SelectItem>
                <SelectItem value="wrong_source">Wrong Source</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Bulk actions */}
          {selectedRecords.size > 0 && (
            <div className="mb-4 p-4 bg-muted rounded-lg flex items-center gap-3">
              <span className="text-sm font-medium">{selectedRecords.size} selected</span>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate("broken_url")}>
                Mark Broken URL
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate("wrong_source")}>
                Mark Wrong Source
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
                      checked={
                        selectedRecords.size === filteredRecords.length &&
                        filteredRecords.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Study Name</TableHead>
                  <TableHead>Degree</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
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
                  filteredRecords.map((r) => (
                    <TableRow key={r.record_uid}>
                      <TableCell>
                        <Checkbox
                          checked={selectedRecords.has(r.record_uid)}
                          onCheckedChange={() => handleSelectRecord(r.record_uid)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{r.main_org_name}</div>
                        <div className="text-sm text-muted-foreground">{r.main_org_country}</div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{r.study_name}</TableCell>
                      <TableCell>{r.degree_type}</TableCell>
                      <TableCell className="capitalize">{r.study_mode.replace("_", " ")}</TableCell>
                      <TableCell>
                        <StatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getDomain(r.extracted_url)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => navigate(`/review/${r.record_uid}`)}>
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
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
