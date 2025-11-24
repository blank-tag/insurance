/* eslint-disable react-hooks/exhaustive-deps, @typescript-eslint/no-explicit-any */
import React, { useMemo } from "react";
import { Checkbox } from "../ui/checkbox";
import { Badge } from "../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { CheckCircle, Clock, Phone, AlertCircle } from "lucide-react";

interface Props {
  sheetName: string;
  file: {
    id: string;
    data: Record<string, any[]>;
    userCount: number;
    sheetNames: string[];
  };
  selectedRows: Set<string>;
  toggleRowSelection: (id: string) => void;
}

const STATUS_MAP = {
  pending: { variant: "secondary", icon: Clock, text: "Pending" },
  contacted: { variant: "success", icon: Phone, text: "Contacted" },
  paid: { variant: "default", icon: CheckCircle, text: "Paid" },
  failed: { variant: "destructive", icon: AlertCircle, text: "Failed" },
  overdue: { variant: "destructive", icon: AlertCircle, text: "Overdue" },
} as const;

const fmtHeader = (h: string) =>
  h
    .replace(/[_-]/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (s) => s.toUpperCase());

const renderCell = (val: any, h: string) => {
  if (val == null || val === "") return "-";
  const low = h.toLowerCase();

  if (low.includes("amount") && !isNaN(Number(val)))
    return `${Number(val).toLocaleString()} `;
  if (low.includes("date") || (low.includes("due") && !low.includes("day"))) {
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d.toLocaleDateString("en-GB");
  }
  if (Array.isArray(val)) return val.join(", ");
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
};

const StatusBadge = ({ status }: { status: any }) => {
  const s = String(status ?? "").toLowerCase();
  const {
    variant,
    icon: Icon,
    text,
  } = STATUS_MAP[s as keyof typeof STATUS_MAP] ?? STATUS_MAP.pending;
  return (
    <Badge variant={variant} className="flex items-center gap-1">
      <Icon className="h-3 w-3" /> {text}
    </Badge>
  );
};

const ClientSheetComponent: React.FC<Props> = ({
  sheetName,
  file,
  selectedRows,
  toggleRowSelection,
}) => {
  const rows = file.data[sheetName] ?? [];
  const nonEmptyRows = useMemo(
    () =>
      rows.filter((r) =>
        Object.values(r).some((v) => v != null && String(v).trim() !== "")
      ),
    [rows]
  );
  const headers = useMemo(
    () => [...new Set(nonEmptyRows.flatMap(Object.keys))],
    [nonEmptyRows]
  );
  const rowIds = useMemo(
    () => nonEmptyRows.map((_, i) => `${file.id}__${sheetName}__${i + 1}`),
    [file.id, sheetName, nonEmptyRows]
  );

  const allSelected = rowIds.every((id) => selectedRows.has(id));
  const toggleAll = () => rowIds.forEach((id) => toggleRowSelection(id));

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Checkbox
            checked={allSelected}
            onCheckedChange={toggleAll}
            id={`all-${sheetName}`}
          />
          <label htmlFor={`all-${sheetName}`} className="text-sm font-medium">
            Select All
          </label>
        </div>
        <h4 className="font-medium flex items-center gap-2">
          <Badge variant="outline">{sheetName}</Badge>
          <span className="text-sm text-muted-foreground">
            ({nonEmptyRows.length} customers)
          </span>
        </h4>
      </div>

      {nonEmptyRows.length ? (
        <div className="overflow-auto border rounded max-h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Select</TableHead>
                {headers.map((h) => (
                  <TableHead key={h} className="text-xs font-semibold">
                    {fmtHeader(h)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {nonEmptyRows.map((row, i) => {
                const id = `${file.id}__${sheetName}__${i + 1}`;
                const isChecked = selectedRows.has(id);
                return (
                  <TableRow key={id}>
                    <TableCell>
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleRowSelection(id)}
                      />
                    </TableCell>
                    {headers.map((h) => (
                      <TableCell key={h} className="text-xs">
                        {h.toLowerCase().includes("status") ? (
                          <StatusBadge status={row[h]} />
                        ) : (
                          renderCell(row[h], h)
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No rows in this sheet.</p>
      )}
    </div>
  );
};

export default ClientSheetComponent;
