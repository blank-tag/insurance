/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useState } from "react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "../ui/collapsible";
import {
  ChevronDown,
  Phone,
  FileSpreadsheet,
  Users,
  Download,
} from "lucide-react";
import ClientSheetComponent from "./ClientSheetComponent";
import { ClientFile } from "@/pages/Clients";
import * as XLSX from "xlsx";

interface Props {
  file: ClientFile & { data: Record<string, any[]> };
  selectedRows: Set<string>;
  toggleRowSelection: (id: string) => void;
}

const ClientFileComponent: React.FC<Props> = ({
  file,
  selectedRows,
  toggleRowSelection,
}) => {
  const [open, setOpen] = useState(false);

  // Collect all composite IDs for rows in this file
  const rowIds = useMemo(
    () =>
      Object.entries(file.data).flatMap(([sheet, rows]) =>
        rows.map((_, i) => `${file.id}__${sheet}__${i + 1}`)
      ),
    [file]
  );

  const allSelected = rowIds.every((id) => selectedRows.has(id));
  const toggleAll = () =>
    rowIds.forEach(
      (id) => (!allSelected || selectedRows.has(id)) && toggleRowSelection(id)
    );

  const selectForCalls = (e: React.MouseEvent) => {
    e.stopPropagation();
    rowIds.forEach((id) => !selectedRows.has(id) && toggleRowSelection(id));
  };

  const handleDownloadExcel = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!file.data || Object.keys(file.data).length === 0) {
      alert("No data available in this file to export.");
      return;
    }

    const workbook = XLSX.utils.book_new();

    Object.entries(file.data).forEach(([sheetName, rows]) => {
      if (!rows || rows.length === 0) return;

      // Remove compositeId if present
      const cleanedRows = rows.map(({ compositeId, ...rest }) => rest);

      const worksheet = XLSX.utils.json_to_sheet(cleanedRows);
      const safeSheetName = sheetName.substring(0, 31); // Excel sheet name limit
      XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
    });

    let safeFileName = file.name.trim().replace(/\s+/g, "_");

    // If it doesn't already end with .xls or .xlsx, add .xlsx
    if (!/\.(xls|xlsx)$/i.test(safeFileName)) {
      safeFileName += ".xlsx";
    }
    XLSX.writeFile(workbook, safeFileName);
  };
  return (
    <div className="mb-3">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAll}
                onClick={(e) => e.stopPropagation()}
              />
              <FileSpreadsheet className="h-8 w-8 text-primary" />
              <div>
                <h3 className="font-medium">{file.name}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>
                    {file.uploadDate
                      ? new Date(file.uploadDate).toLocaleDateString()
                      : "—"}
                  </span>
                  <span>•</span>
                  <Badge variant="secondary">
                    {file.sheetNames.length} sheets
                  </Badge>
                  <span>•</span>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {file.userCount} customers
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadExcel}
                title="Download this file as Excel"
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={selectForCalls}>
                <Phone className="h-4 w-4" />
              </Button>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent className="px-4 pb-4 mt-4 space-y-4">
          {file.sheetNames.map((sheet) => (
            <ClientSheetComponent
              key={`${file.id}__${sheet}`}
              file={file}
              sheetName={sheet}
              selectedRows={selectedRows}
              toggleRowSelection={toggleRowSelection}
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default ClientFileComponent;
