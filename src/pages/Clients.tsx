/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Search,
  Phone,
  Users,
  Clock,
  CheckCircle,
  FileArchiveIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ClientTable from "@/components/clients/ClientTable";
import { BASEURL } from "@/contexts/BankThemeContext";
import { useSaveFile } from "@/hooks/useSaveFile";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type RawApiRecord = any;
export type RowData = Record<string, any>;

export interface ClientFile {
  id: string;
  name: string;
  uploadDate?: string;
  sheetNames: string[];
  data: Record<string, RowData[]>;
  userCount: number;
}

export type FlatRow = {
  fileId: string;
  sheetName: string;
  rowIndex: number;
  row: RowData;
  compositeId: string;
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Finds a field value in an object using case-insensitive matching
 */
const getFieldValue = (obj: Record<string, any>, targetField: string) => {
  const lowerTarget = targetField.toLowerCase();

  const exactKey = Object.keys(obj).find(
    (k) => k.toLowerCase() === lowerTarget
  );
  if (exactKey) return obj[exactKey];

  const partialKey = Object.keys(obj).find((k) =>
    k.toLowerCase().includes(lowerTarget)
  );
  if (partialKey) return obj[partialKey];

  return undefined;
};

/**
 * Normalizes raw API response into structured ClientFile objects
 */
const normalizeApiResponse = (items: RawApiRecord[]): ClientFile[] => {
  return (items || []).map((item, idx) => {
    const id = String(item.id ?? idx);
    const createdAt = item.createdAt ?? item.created_at ?? undefined;
    const rawData = JSON.parse(item.data) ?? {};

    const sheets = normalizeSheetData(rawData);
    const sheetNames = Object.keys(sheets);
    const userCount = calculateTotalRows(sheets);

    Object.keys(sheets).forEach((sheetName, sheetIndex) => {
      sheets[sheetName] = sheets[sheetName].map((row, rowIndex) => ({
        ...row,
        compositeId: `${id}__${sheetName}__${rowIndex + 1}`,
      }));
    });
    return {
      id,
      name: item.fileName ?? `File-${id}`,
      uploadDate: createdAt,
      sheetNames,
      data: sheets,
      userCount,
    };
  });
};

/**
 * Normalizes sheet data into a consistent format
 */
const normalizeSheetData = (data: any): Record<string, RowData[]> => {
  const sheets: Record<string, RowData[]> = {};

  if (!data || typeof data !== "object") {
    sheets["Sheet1"] = [];
    return sheets;
  }

  if (Array.isArray(data)) {
    sheets["Sheet1"] = data;
    return sheets;
  }

  const hasArraySheet = Object.values(data).some((v) => Array.isArray(v));

  if (hasArraySheet) {
    Object.entries(data).forEach(([key, val]) => {
      sheets[key] = Array.isArray(val) ? val : [val];
    });
  } else {
    sheets["Sheet1"] = [data];
  }

  return sheets;
};

/**
 * Calculates total row count across all sheets
 */
const calculateTotalRows = (sheets: Record<string, RowData[]>): number => {
  return Object.values(sheets).reduce(
    (sum, arr) => sum + (arr?.length ?? 0),
    0
  );
};

/**
 * Flattens all rows from all files into a single array with composite IDs
 */
const flattenAllRows = (files: ClientFile[]): FlatRow[] => {
  const flatRows: FlatRow[] = [];

  for (const file of files) {
    for (const sheetName of file.sheetNames) {
      const rows = file.data[sheetName] ?? [];
      rows.forEach((row, index) => {
        flatRows.push({
          fileId: file.id,
          sheetName,
          rowIndex: index + 1,
          row,
          compositeId: `${file.id}__${sheetName}__${index + 1}`,
        });
      });
    }
  }

  return flatRows;
};

// ============================================================================
// FILTER FUNCTIONS
// ============================================================================

const matchesSearchTerm = (row: RowData, searchTerm: string): boolean => {
  if (!searchTerm.trim()) return true;

  const term = searchTerm.trim().toLowerCase();
  return Object.values(row).some((value) => {
    if (value === null || value === undefined) return false;
    return String(value).toLowerCase().includes(term);
  });
};

const matchesStatusFilter = (row: RowData, statusFilter: string): boolean => {
  if (statusFilter === "all") return true;

  const statusValue = getFieldValue(row, "call_status");
  if (!statusValue) return false;

  return String(statusValue).toLowerCase() === statusFilter.toLowerCase();
};

const matchesDateFilter = (row: RowData, dateFilter: string): boolean => {
  if (dateFilter === "all") return true;

  const dateFields = [
    "due_date",
    "dueDate",
    "last_contact_date",
    "lastContact",
    "uploadDate",
    "createdAt",
    "created_at",
  ];

  const dateValue = dateFields
    .map((field) => getFieldValue(row, field))
    .find((val) => val !== undefined);

  if (!dateValue) return false;

  const rowDate = new Date(dateValue);
  if (isNaN(rowDate.getTime())) return false;

  const now = new Date();
  const daysDiff = Math.floor(
    (now.getTime() - rowDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (dateFilter === "today") return daysDiff === 0;
  if (dateFilter === "week") return daysDiff <= 7;
  if (dateFilter === "month") return daysDiff <= 30;

  return false;
};

const applyFilters = (
  rows: FlatRow[],
  searchTerm: string,
  statusFilter: string,
  dateFilter: string
): FlatRow[] => {
  return rows.filter(
    ({ row }) =>
      matchesSearchTerm(row, searchTerm) &&
      matchesStatusFilter(row, statusFilter) &&
      matchesDateFilter(row, dateFilter)
  );
};

// ============================================================================
// STATISTICS CALCULATION
// ============================================================================

const calculateStats = (rows: FlatRow[]) => {
  const totalClients = rows.length;

  const pendingCount = rows.filter(({ row }) => {
    const status = getFieldValue(row, "call_status");
    return status && String(status).toLowerCase() === "pending";
  }).length;

  const contactedCount = rows.filter(({ row }) => {
    const callStatus = getFieldValue(row, "call_status");
    return callStatus && String(callStatus).toLowerCase() === "contacted";
  }).length;

  const totalAmount = rows.reduce((sum, { row }) => {
    const amountDue = getFieldValue(row, "amount_due");
    const amount = getFieldValue(row, "amount");
    const value = amountDue ?? amount ?? 0;

    const numericValue =
      typeof value === "number" ? value : parseFloat(String(value)) || 0;

    return sum + numericValue;
  }, 0);

  return { totalClients, pendingCount, contactedCount, totalAmount };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function Clients() {
  // State
  const [rawApiData, setRawApiData] = useState<RawApiRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isInitiatingCall, setIsInitiatingCall] = useState(false);

  const { toast } = useToast();
  const { isSaving, saveFile } = useSaveFile(toast);
  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASEURL}/clients`);
      const data = Array.isArray(response.data) ? response.data : [];
      console.log(data);
      setRawApiData(data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast({
        title: "Connection failed",
        description: "Could not fetch client data. Please try again.",
        variant: "destructive",
      });
      setRawApiData([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // ============================================================================
  // DATA TRANSFORMATION
  // ============================================================================

  const allFiles = useMemo(
    () => normalizeApiResponse(rawApiData),
    [rawApiData]
  );

  const flattenedRows = useMemo(() => flattenAllRows(allFiles), [allFiles]);

  const filteredRows = useMemo(
    () => applyFilters(flattenedRows, searchTerm, statusFilter, dateFilter),
    [flattenedRows, searchTerm, statusFilter, dateFilter]
  );

  // Clear selections that are no longer visible after filtering
  useEffect(() => {
    const visibleIds = new Set(filteredRows.map((r) => r.compositeId));
    setSelectedRows((prev) => {
      const updated = new Set<string>();
      prev.forEach((id) => {
        if (visibleIds.has(id)) {
          updated.add(id);
        }
      });
      // Only update if something changed to avoid infinite loops
      if (updated.size !== prev.size) {
        return updated;
      }
      return prev;
    });
  }, [filteredRows]);

  const filteredFiles = useMemo(() => {
    const keepCompositeIds = new Set(filteredRows.map((r) => r.compositeId));

    return allFiles
      .map((file, i) => {
        const filteredSheetData: Record<string, RowData[]> = {};

        file.sheetNames.forEach((sheetName) => {
          const rows = file.data[sheetName] ?? [];

          const keptRows = rows.filter((_, index) => {
            return keepCompositeIds.has(
              `${file.id}__${sheetName}__${index + 1}`
            );
          });

          filteredSheetData[sheetName] = keptRows;
        });

        return {
          ...file,
          data: filteredSheetData,
          sheetNames: Object.keys(filteredSheetData),
          userCount: calculateTotalRows(filteredSheetData),
        };
      })
      .filter((file) => file.userCount > 0);
  }, [allFiles, filteredRows]);

  // console.log(filteredFiles, filteredRows);

  const stats = useMemo(() => calculateStats(filteredRows), [filteredRows]);

  // ============================================================================
  // SELECTION HANDLERS
  // ============================================================================

  const toggleRowSelection = useCallback((compositeId: string) => {
    console.log("Toggle selection for:", compositeId);
    setSelectedRows((prev) => {
      const updated = new Set(prev);
      if (updated.has(compositeId)) {
        updated.delete(compositeId);
        console.log("Deselected:", compositeId);
      } else {
        updated.add(compositeId);
        console.log("Selected:", compositeId);
      }
      console.log("All selected IDs:", Array.from(updated));
      return updated;
    });
  }, []);

  const selectAllVisible = useCallback(() => {
    setSelectedRows((prev) => {
      const updated = new Set(prev);
      const visibleIds = filteredRows.map((r) => r.compositeId);
      const allSelected = visibleIds.every((id) => updated.has(id));

      if (allSelected) {
        visibleIds.forEach((id) => updated.delete(id));
      } else {
        visibleIds.forEach((id) => updated.add(id));
      }

      return updated;
    });
  }, [filteredRows]);

  // ============================================================================
  // CALL INITIATION
  // ============================================================================
  const updateFileWithCallStatus = (
    file: any,
    selectedIds: Set<string>
  ): { updatedFile: any; hasChanges: boolean } => {
    try {
      let hasChanges = false;

      // Deep clone safely
      const updatedFile = JSON.parse(JSON.stringify(file));

      // ✅ Parse data if it's a string
      const parsedData =
        typeof updatedFile.data === "string"
          ? JSON.parse(updatedFile.data)
          : updatedFile.data;

      // Safety: ensure parsedData is an object
      if (!parsedData || typeof parsedData !== "object") {
        console.warn("⚠️ Invalid data structure for file:", file.id);
        return { updatedFile: file, hasChanges: false };
      }

      Object.keys(parsedData).forEach((sheetName) => {
        const sheetRows = parsedData[sheetName];
        if (!Array.isArray(sheetRows)) return;

        parsedData[sheetName] = sheetRows.map((row: any, index: number) => {
          const compositeId = `${file.id}__${sheetName}__${index + 1}`;

          if (selectedIds.has(compositeId)) {
            hasChanges = true;
            console.log(`✅ Updating row in ${sheetName}: ${compositeId}`);
            return {
              ...row,
              call_status: "contacted",
              last_contact_date: new Date().toISOString(),
            };
          }

          return row;
        });
      });

      // ✅ Store back as stringified JSON
      updatedFile.data = JSON.stringify(parsedData);

      return { updatedFile, hasChanges };
    } catch (err) {
      console.error("❌ Error in updateFileWithCallStatus:", err, file);
      return { updatedFile: file, hasChanges: false };
    }
  };

  const updateDatabaseAfterCall = async (selectedIds: Set<string>) => {
    console.group("🟩 updateDatabaseAfterCall");
    console.log("📦 Selected IDs:", Array.from(selectedIds));

    // Build updates array
    const updates = rawApiData
      .map((file) => {
        try {
          const result = updateFileWithCallStatus(file, selectedIds);

          // Safety check in case function returns undefined
          if (!result || typeof result !== "object") {
            console.warn(
              "⚠️ updateFileWithCallStatus returned invalid result for file:",
              file.id
            );
            return null;
          }

          const { updatedFile, hasChanges } = result;

          if (hasChanges) {
            console.log(`📝 Changes detected for file: ${file.id}`);
            // Ensure data is stringified before sending to backend
            return { id: file.id, data: updatedFile.data };
          } else {
            console.log(`🚫 No changes in file: ${file.id}`);
            return null;
          }
        } catch (err) {
          console.error(
            "❌ Error processing file in updateDatabaseAfterCall:",
            file.id,
            err
          );
          return null;
        }
      })
      .filter(Boolean);

    console.log("📤 Prepared updates:", updates);

    if (updates.length === 0) {
      console.warn("⚠️ No updates to send to the database");
      console.groupEnd();
      return;
    }

    try {
      await Promise.all(
        updates.map((update) => {
          console.log("🌐 PATCH request to:", `${BASEURL}/clients/update`);
          console.log("🔍 Payload:", update);
          return axios.patch(`${BASEURL}/clients/update`, update);
        })
      );
      console.log("✅ Database updates completed successfully.");
    } catch (err) {
      console.error("❌ Database update failed:", err);
    } finally {
      console.groupEnd();
    }
  };

  const initiateCallsForSelected = useCallback(async () => {
    console.group("📞 initiateCallsForSelected");

    if (selectedRows.size === 0) {
      toast({
        title: "No rows selected",
        description: "Please select customers to initiate calls.",
        variant: "destructive",
      });
      console.warn("⚠️ No rows selected for call initiation.");
      console.groupEnd();
      return;
    }

    console.log("🆔 Selected IDs:", Array.from(selectedRows));
    console.log("📊 Total flattened rows:", flattenedRows.length);

    // Find selected data rows
    const selectedData = flattenedRows
      .filter((r) => {
        const match = selectedRows.has(r.compositeId);
        if (match) console.log("✅ Found selected:", r.compositeId, r.row);
        return match;
      })
      .map((r) => ({
        ...r.row,
        fileId: r.fileId,
        sheetName: r.sheetName,
        rowIndex: r.rowIndex,
      }));

    console.log("📋 Selected data count:", selectedData.length);
    console.table(selectedData);

    if (selectedData.length === 0) {
      toast({
        title: "No data found",
        description: "Selected rows could not be found. Please try again.",
        variant: "destructive",
      });
      console.error("❌ Selected data array is empty.");
      console.groupEnd();
      return;
    }

    setIsInitiatingCall(true);

    try {
      console.log("🚀 Starting call initiation process...");
      await axios.post(`${BASEURL}/calls/initiate-call`, {
        data: selectedData,
      });

      setRawApiData((prev) =>
        prev.map((file) => {
          const { updatedFile, hasChanges } = updateFileWithCallStatus(
            file,
            selectedRows
          );

          if (hasChanges) {
            console.log(`🧩 Updated local file: ${file.id}`);
            console.log("Before update (raw):", file);
            console.log("After update (updatedFile):", updatedFile);

            return {
              ...file,
              // Always stringify data for consistency with API response
              data:
                typeof updatedFile.data === "string"
                  ? updatedFile.data
                  : JSON.stringify(updatedFile.data),
            };
          }

          return file; // unchanged file
        })
      );

      // Update database
      await updateDatabaseAfterCall(selectedRows);

      toast({
        title: "Calls initiated",
        description: `Successfully initiated calls for ${selectedRows.size} customers.`,
      });

      console.log(
        `✅ Call initiation complete for ${selectedRows.size} customers.`
      );
      setSelectedRows(new Set());
    } catch (error) {
      console.error("❌ Error initiating calls:", error);

      toast({
        title: "Call initiation failed",
        description: "Failed to initiate calls. Local changes applied.",
        variant: "destructive",
      });
    } finally {
      setIsInitiatingCall(false);
      console.groupEnd();
    }
  }, [selectedRows, flattenedRows, toast, rawApiData]);

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Customers
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage and contact customers from uploaded Excel files
          </p>
        </div>

        {selectedRows.size > 0 && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">
                {selectedRows.size} rows selected
              </p>
              <p className="text-xs text-muted-foreground">
                Ready to initiate calls
              </p>
            </div>
            <Button
              onClick={initiateCallsForSelected}
              disabled={isInitiatingCall}
              className="bg-green-600 hover:bg-green-700"
            >
              <Phone className="h-4 w-4 mr-2" />
              {isInitiatingCall ? "Initiating..." : "Call Selected"}
            </Button>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Files
                </p>
                <p className="text-2xl font-bold">{rawApiData.length}</p>
              </div>
              <FileArchiveIcon className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Customers
                </p>
                <p className="text-2xl font-bold">{stats.totalClients}</p>
              </div>
              <Users className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Pending
                </p>
                <p className="text-2xl font-bold">{stats.pendingCount}</p>
              </div>
              <Clock className="h-6 w-6 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Contacted
                </p>
                <p className="text-2xl font-bold">{stats.contactedCount}</p>
              </div>
              <Phone className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Amount
                </p>
                <p className="text-2xl font-bold">
                  {stats.totalAmount.toLocaleString()}
                </p>
              </div>
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search rows..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                {/* <SelectItem value="paid">Paid</SelectItem> */}
                {/* <SelectItem value="overdue">Overdue</SelectItem> */}
                {/* <SelectItem value="failed">Failed</SelectItem> */}
              </SelectContent>
            </Select>

            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Client Table */}
      <ClientTable
        clientFiles={filteredFiles}
        selectedRows={selectedRows}
        toggleRowSelection={toggleRowSelection}
        selectAllVisible={selectAllVisible}
        initiateCallsForSelected={initiateCallsForSelected}
        isInitiatingCall={isInitiatingCall}
      />
    </div>
  );
}
