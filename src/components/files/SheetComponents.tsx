/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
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

const SheetComponent = ({
  sheetName,
  file,
  selectAllUsersInSheet,
  toggleUserSelection,
}) => {
  const sheetData = file.data[sheetName];
  const headers = Object.keys(sheetData[0] || {});
  const dataRows = sheetData;

  const nonEmptyRows = dataRows.filter((row) =>
    Object.values(row).some(
      (cell) =>
        cell !== null && cell !== undefined && String(cell).trim() !== ""
    )
  );

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Checkbox
            id={`select-all-${file.id}-${sheetName}`}
            checked={(() => {
              return (
                nonEmptyRows.length > 0 &&
                nonEmptyRows.every((_, index) =>
                  file.selectedUsers[sheetName]?.has(index + 1)
                )
              );
            })()}
            onCheckedChange={() => selectAllUsersInSheet(file.id, sheetName)}
          />
          <label
            htmlFor={`select-all-${file.id}-${sheetName}`}
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Select All
          </label>
        </div>
        <h4 className="font-medium flex items-center gap-2">
          <Badge variant="outline">{sheetName}</Badge>
          <span className="text-sm text-muted-foreground">
            ({nonEmptyRows.length} users)
          </span>
        </h4>
      </div>

      {dataRows.length > 0 && (
        <div className="overflow-auto border rounded max-h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Select</TableHead>
                {headers.map((header, index) => (
                  <TableHead key={index} className="text-xs font-semibold">
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {dataRows.map((row: any, rowIndex) => {
                // Skip empty rows
                const isEmptyRow = !Object.values(row).some(
                  (cell) =>
                    cell !== null &&
                    cell !== undefined &&
                    String(cell).trim() !== ""
                );
                if (isEmptyRow) return null;

                return (
                  <TableRow key={rowIndex}>
                    <TableCell>
                      <Checkbox
                        checked={
                          file.selectedUsers[sheetName]?.has(rowIndex + 1) ||
                          false
                        }
                        onCheckedChange={() =>
                          toggleUserSelection(file.id, sheetName, rowIndex + 1)
                        }
                      />
                    </TableCell>
                    {headers.map((header, cellIndex) => (
                      <TableCell key={cellIndex} className="text-xs">
                        {String(row[header] || "")}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default SheetComponent;
