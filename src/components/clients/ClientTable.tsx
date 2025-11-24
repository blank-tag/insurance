// ClientTable.tsx
import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import ClientFileComponent from "./ClientFileComponent";
import { ClientFile } from "@/pages/Clients";

interface Props {
  clientFiles: ClientFile[];
  selectedRows: Set<string>;
  toggleRowSelection: (compositeId: string) => void;
  selectAllVisible: () => void;
  initiateCallsForSelected: () => void;
  isInitiatingCall: boolean;
}

const ClientTable: React.FC<Props> = ({
  clientFiles,
  selectedRows,
  toggleRowSelection,
  selectAllVisible,
  initiateCallsForSelected,
  isInitiatingCall,
}) => {
  const totalVisibleRows = clientFiles.reduce(
    (s, f) =>
      s + Object.values(f.data).reduce((ss, arr) => ss + (arr?.length ?? 0), 0),
    0
  );

  const allVisibleSelected = (() => {
    if (totalVisibleRows === 0) return false;
    // We'll assume caller has selectedRows referring to only visible ones when they used selectAllVisible
    // So we can't compute perfectly here without access to those ids, but we can derive "some" using selectedRows size vs total.
    return selectedRows.size > 0 && selectedRows.size >= totalVisibleRows;
  })();

  // console.log("clientFiles", clientFiles);
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div>
            <CardTitle>Customers Data ({totalVisibleRows})</CardTitle>
            <CardDescription>
              Data imported from uploaded Excel files
            </CardDescription>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="select-all-visible"
                checked={allVisibleSelected}
                onCheckedChange={selectAllVisible}
              />
              <label
                htmlFor="select-all-visible"
                className="text-sm font-medium leading-none"
              >
                Select All Visible
              </label>
            </div>

            <button
              onClick={initiateCallsForSelected}
              disabled={isInitiatingCall || selectedRows.size === 0}
              className="inline-flex items-center gap-2 rounded bg-green-600 px-3 py-1 text-white disabled:opacity-60"
            >
              Call Selected ({selectedRows.size})
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {clientFiles.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No customer data available for the current filters.
          </div>
        ) : (
          clientFiles
            .map((file) => ({
              ...file,
              data: Object.fromEntries(
                Object.entries(file.data).map(([sheetName, rows]) => [
                  sheetName,
                  rows.map(({ compositeId, ...rest }) => rest),
                ])
              ),
            }))
            .map((file) => {
              return (
                <ClientFileComponent
                  key={file.id}
                  file={file}
                  selectedRows={selectedRows}
                  toggleRowSelection={toggleRowSelection}
                />
              );
            })
        )}
      </CardContent>
    </Card>
  );
};

export default ClientTable;
