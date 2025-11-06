import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord, Status } from "@/types/programme";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, Search } from "lucide-react";
import { ImportDialog } from "./ImportDialog";
import { toast } from "sonner";

export function ReviewQueue() {
  const navigate = useNavigate();
  const { records, exportRecords, bulkUpdateRecords } = useData();

  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOrg, setFilterOrg] = useState<string>("all");
  const [filterCountry, setFilterCountry] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterDegree, setFilterDegree] = useState<string>("all");

  const uniqueOrgs = useMemo(() => Array.from(new Set(records.map((r) => r.main_org_name))).sort(), [records]);
  const uniqueCountries = useMemo(() => Array.from(new Set(records.map((r) => r.main_org_country))).sort(), [records]);

  // For filters, prefer final_* when present, otherwise raw
  const uniqueLevels = useMemo(
    () =>
      Array.from(
        new Set(
          records
            .map((r) => (r.final_level ?? (r.types_ as any)))
            .filter(Boolean)
        )
      ).sort(),
    [records]
  );

  const uniqueDegrees = useMemo(
    () =>
      Array.from(
        new Set(
          records
            .map((r) => r.final_degree_code ?? r.degree_type)
            .filter(Boolean)
        )
      ).sort(),
    [records]
  );

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const effectiveLevel = record.final_level ?? (record.types_ as any);
      const effectiveDegree = record.final_degree_code ?? record.degree_type;

      const matchesSearch =
        searchTerm === "" ||
        record.study_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.main_org_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (effectiveDegree || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesOrg = filterOrg === "all" || record.main_org_name === filterOrg;
      const matchesCountry = filterCountry === "all" || record.main_org_country === filterCountry;
      const matchesStatus = filterStatus === "all" || record.status === filterStatus;
      const matchesLevel = filterLevel === "all" || effectiveLevel === filterLevel;
      const matchesDegree = filterDegree === "all" || effectiveDegree === filterDegree;

      return matchesSearch && matchesOrg && matchesCountry && matchesStatus && matchesLevel && matchesDegree;
    });
  }, [records, searchTerm, filterOrg, filterCountry, filterStatus, filterLevel, filterDegree]);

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
      toast.success(`${selectedRecords.size} records updated to ${status}`);
      setSelectedRecords(new Set());
    }
  };

  const getDomain = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace("www.", "");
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
              <ImportDialog />
              <Button variant="outline" size="sm" onClick={() => exportRecords(filteredRecords)}>
                <FileDown className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
              </SelectContent>
            </Select>

            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger>
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                {uniqueLevels.map((lvl) => (
                  <SelectItem key={String(lvl)} value={String(lvl)}>
                    {String(lvl)[0].toUpperCase() + String(lvl).slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterDegree} onValueChange={setFilterDegree}>
              <SelectTrigger>
                <SelectValue placeholder="Degree" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Degrees</SelectItem>
                {uniqueDegrees.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          {selectedRecords.size > 0 && (
            <div className="mb-4 p-4 bg-muted rounded-lg flex items-center gap-4">
              <span className="text-sm font-medium">{selectedRecords.size} selected</span>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate("correct")}>
                Mark Correct
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate("false_positive")}>
                Mark False Positive
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate("broken_url")}>
                Mark Broken URL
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
                    />
                  </TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Study Name</TableHead>
                  <TableHead>Degree</TableHead>
                  <TableHead>Level</TableHead>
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
                  filteredRecords.map((record) => {
                    const effectiveLevel = record.final_level ?? (record.types_ as any);
                    const effectiveDegree = record.final_degree_code ?? record.degree_type;

                    return (
                      <TableRow key={record.record_uid}>
                        <TableCell>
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
                        <TableCell>{effectiveDegree}</TableCell>
                        <TableCell className="capitalize">{effectiveLevel ?? ""}</TableCell>
                        <TableCell>
                          <StatusBadge status={record.status} />
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{getDomain(record.extracted_url)}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" onClick={() => navigate(`/review/${record.record_uid}`)} className="hover-scale">
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">Showing {filteredRecords.length} of {records.length} records</div>
        </CardContent>
      </Card>
    </div>
  );
}
