import React from "react";

import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { ChevronDown, Download, FileSpreadsheet, Users, X } from "lucide-react";
import SheetComponent from "./SheetComponents";
import { Checkbox } from "../ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { formatFileSize } from "@/lib/utils";

const FileComponent = ({
  file,
  expandedFiles,
  toggleFileExpansion,
  toggleFileSelection,
  selectAllUsersInSheet,
  toggleUserSelection,
  deleteFile,
  downloadFile,
}) => {
  return (
    <Collapsible
      key={file.id}
      open={expandedFiles.has(file.id)}
      onOpenChange={() => toggleFileExpansion(file.id)}
    >
      <CollapsibleTrigger asChild>
        <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
          <div className="flex items-center ">
            <Checkbox
              checked={file.isSelected}
              onCheckedChange={() => toggleFileSelection(file.id)}
              onClick={(e) => e.stopPropagation()}
            />
            <FileSpreadsheet className="h-8 w-8 text-primary" />
            <div>
              <h3 className="font-medium">{file.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{file.uploadDate.toLocaleDateString()}</span>
                <span>•</span>
                <span>{formatFileSize(file.size)}</span>
                <span>•</span>
                <Badge variant="secondary">
                  {file.sheetNames.length} sheets
                </Badge>
                <span>•</span>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {file.userCount} users
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                downloadFile(file.id, file.name);
              }}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                deleteFile(file.id);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                expandedFiles.has(file.id) ? "rotate-180" : ""
              }`}
            />
          </div>
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent className="px-4 pb-4">
        <div className="mt-4 space-y-4">
          {file.sheetNames.map((sheetName) => (
            <SheetComponent
              key={sheetName}
              sheetName={sheetName}
              file={file}
              selectAllUsersInSheet={selectAllUsersInSheet}
              toggleUserSelection={toggleUserSelection}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default FileComponent;
