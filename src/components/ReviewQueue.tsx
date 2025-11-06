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

  // Get unique values for filters
  const uniqueOrgs = useMemo(() => 
    Array.from(new Set(records.map(r => r.main_org_name))).sort(),
    [records]
  );
  const uniqueCountries = useMemo(() => 
    Array.from(new Set(records.map(r => r.main_org_country))).sort(),
    [records]
  );

  // Filter records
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
      setSelectedRecords(new Set(filteredRecords.map(r => r.record_uid)));
    }
  };

  const handleSelectRecord = (recordUid: string) => {
    const newSelected = new Set(selectedRecords);
    if (newSelected.has(recordUid)) {
      newSelected.delete(recordUid);
    } else {
      newSelected.add(recordUid);
    }
    setSelectedRecords(newSelected);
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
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
                {uniqueOrgs.map(org => (
                  <SelectItem key={org} value={org}>{org}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterCountry} onValueChange={setFilterCountry}>
              <SelectTrigger>
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {uniqueCountries.map(country => (
                  <SelectItem key={country} value={country}>{country}</SelectItem>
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
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="corrected">Corrected</SelectItem>
                <SelectItem value="unreachable">Unreachable</SelectItem>
                <SelectItem value="needs_followup">Needs Follow-up</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="duplicate">Duplicate</SelectItem>
                <SelectItem value="out_of_scope">Out of Scope</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          {selectedRecords.size > 0 && (
            <div className="mb-4 p-4 bg-muted rounded-lg flex items-center gap-4">
              <span className="text-sm font-medium">
                {selectedRecords.size} selected
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("unreachable")}
              >
                Mark Unreachable
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate("needs_followup")}
              >
                Needs Follow-up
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
                  filteredRecords.map((record) => (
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
                      <TableCell>{record.degree_type}</TableCell>
                      <TableCell className="capitalize">{record.study_mode.replace("_", " ")}</TableCell>
                      <TableCell>
                        <StatusBadge status={record.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getDomain(record.extracted_url)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => navigate(`/review/${record.record_uid}`)}
                          className="hover-scale"
                        >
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
