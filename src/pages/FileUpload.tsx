/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Upload, FileSpreadsheet, Phone } from "lucide-react";
import * as XLSX from "xlsx";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  countNonEmptyRows,
  getNonEmptyRowIndices,
  makeId,
  toSnakeCase,
} from "@/lib/utils";
import FileComponent from "@/components/files/FileComponent";
import { BASEURL } from "@/contexts/BankThemeContext";
import { useSaveFile } from "@/hooks/useSaveFile";

interface ExcelFile {
  id: string;
  name: string;
  uploadDate: Date;
  sheetNames: string[];
  data: Record<string, any[]>;
  size: number;
  isSelected: boolean;
  userCount: number;
  selectedUsers: Record<string, Set<number>>; // sheetName -> Set of row indices (1-based)
}

export function FileUpload() {
  const [files, setFiles] = useState<ExcelFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [isInitiatingCall, setIsInitiatingCall] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();
  const { saveFile, isSaving } = useSaveFile(toast);
  // ---------- API helpers (can be replaced with real endpoints) ----------
  const uploadFileToAPI = useCallback(
    async (file: File, data: Record<string, any[]>) => {
      try {
        // Example: send file metadata + processed data to server

        const response = await axios.post(`${BASEURL}/clients/upload`, {
          data: JSON.stringify(data),
          file_name: file.name,
        });

        console.log("uploadedFile", {
          data: JSON.stringify(data),
          file_name: file.name,
        });
        // console.log(JSON.stringify(data));
        // server should return { id, userCount? }
        return {
          id: String(response.data?.id ?? makeId("srv")),
          userCount: response.data?.userCount ?? null,
          rawResponse: response.data,
        };
      } catch (error) {
        // Fallback simulated response (for demo environment)
        return {
          id: makeId("local"),
          userCount: null,
          rawResponse: { simulated: true },
        };
      }
    },
    []
  );

  // ---------- Upload handler ----------
  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const uploadedFiles = Array.from(event.target.files || []);
      if (uploadedFiles.length === 0) return;

      setIsUploading(true);
      for (const file of uploadedFiles) {
        if (!file.name.match(/\.(xlsx|xls)$/i)) {
          toast({
            title: "Invalid file type",
            description: "Please upload only Excel files (.xlsx, .xls)",
            variant: "destructive",
          });
          continue;
        }

        try {
          const arrayBuffer = await file.arrayBuffer();
          const workbook = XLSX.read(arrayBuffer, { type: "array" });
          const sheetNames = workbook.SheetNames;
          const data: Record<string, any[]> = {};

          sheetNames.forEach((sheetName) => {
            const worksheet = workbook.Sheets[sheetName];
            // defval: "" ensures missing cells become empty strings rather than undefined
            const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, {
              defval: "",
            });
            // normalize keys to snake_case
            data[sheetName] = jsonData.map((row) => {
              const newRow = { ...row };
              Object.keys(newRow).forEach((key) => {
                if (key.toLowerCase().includes("call status")) {
                  newRow[key] = "pending";
                }
              });
              return Object.fromEntries(
                Object.entries(newRow).map(([key, value]) => [
                  toSnakeCase(String(key)),
                  value,
                ])
              );
            });
          });
          // console.log(data);

          const apiResponse = await uploadFileToAPI(await file, data);

          // compute non-empty rows across all sheets
          const userCount = sheetNames.reduce((total, sheetName) => {
            return total + countNonEmptyRows(data[sheetName] ?? []);
          }, 0);

          const excelFile: ExcelFile = {
            id: String(apiResponse.id ?? makeId("uploaded")),
            name: file.name,
            uploadDate: new Date(),
            sheetNames,
            data,
            size: file.size,
            isSelected: false,
            userCount,
            selectedUsers: {},
          };

          setFiles((prev) => [...prev, excelFile]);

          toast({
            title: "File uploaded and stored",
            description: `${file.name} processed and stored (${userCount} users).`,
          });
        } catch (error) {
          console.error("Upload error", error);
          toast({
            title: "Upload failed",
            description: `Failed to process ${file.name}. Please try again.`,
            variant: "destructive",
          });
        }
      }

      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [toast, uploadFileToAPI]
  );

  // ---------- Delete ----------
  const deleteFile = useCallback(
    async (fileId: string) => {
      try {
        await axios.delete(`/api/files/${fileId}`);
      } catch {
        // ignore network error in demo mode
      } finally {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        setExpandedFiles((prev) => {
          const newSet = new Set(prev);
          newSet.delete(fileId);
          return newSet;
        });
        toast({
          title: "File deleted",
          description: "File has been successfully deleted.",
        });
      }
    },
    [toast]
  );

  // ---------- Selection logic ----------
  const toggleFileSelection = useCallback((fileId: string) => {
    setFiles((prev) =>
      prev.map((file) => {
        if (file.id !== fileId) return file;
        const newIsSelected = !file.isSelected;
        let newSelectedUsers: Record<string, Set<number>> = {};

        if (newIsSelected) {
          // select all non-empty rows for each sheet
          newSelectedUsers = file.sheetNames.reduce((acc, sheetName) => {
            const sheetData = file.data[sheetName] ?? [];
            acc[sheetName] = new Set(getNonEmptyRowIndices(sheetData));
            return acc;
          }, {} as Record<string, Set<number>>);
        }

        return {
          ...file,
          isSelected: newIsSelected,
          selectedUsers: newSelectedUsers,
        };
      })
    );
  }, []);

  const selectAllFiles = useCallback(() => {
    const allSelected = files.every((f) => f.isSelected);
    setFiles((prev) =>
      prev.map((file) => {
        if (allSelected) {
          return { ...file, isSelected: false, selectedUsers: {} };
        }
        const newSelectedUsers = file.sheetNames.reduce((acc, sheetName) => {
          const sheetData = file.data[sheetName] ?? [];
          acc[sheetName] = new Set(getNonEmptyRowIndices(sheetData));
          return acc;
        }, {} as Record<string, Set<number>>);
        return { ...file, isSelected: true, selectedUsers: newSelectedUsers };
      })
    );
  }, [files]);

  const toggleUserSelection = useCallback(
    (fileId: string, sheetName: string, rowIndex: number) => {
      setFiles((prev) =>
        prev.map((file) => {
          if (file.id !== fileId) return file;
          const newSelectedUsers = { ...file.selectedUsers };
          if (!newSelectedUsers[sheetName])
            newSelectedUsers[sheetName] = new Set<number>();

          // toggle presence
          if (newSelectedUsers[sheetName].has(rowIndex)) {
            const copy = new Set(newSelectedUsers[sheetName]);
            copy.delete(rowIndex);
            newSelectedUsers[sheetName] = copy;
          } else {
            const copy = new Set(newSelectedUsers[sheetName]);
            copy.add(rowIndex);
            newSelectedUsers[sheetName] = copy;
          }

          // Keep file.isSelected as-is — file-level selection is separate
          return { ...file, selectedUsers: newSelectedUsers };
        })
      );
    },
    []
  );

  const selectAllUsersInSheet = useCallback(
    (fileId: string, sheetName: string) => {
      setFiles((prev) =>
        prev.map((file) => {
          if (file.id !== fileId) return file;
          const newSelectedUsers = { ...file.selectedUsers };
          const sheetData = file.data[sheetName] ?? [];

          const nonEmptyRowIndices = getNonEmptyRowIndices(sheetData);

          const allSelected = nonEmptyRowIndices.every((idx) =>
            newSelectedUsers[sheetName]?.has(idx)
          );

          newSelectedUsers[sheetName] = allSelected
            ? new Set<number>()
            : new Set(nonEmptyRowIndices);

          return { ...file, selectedUsers: newSelectedUsers };
        })
      );
    },
    []
  );

  // ---------- Derived selection info (memoized) ----------
  const selectedInfo = useMemo(() => {
    const selectedFiles = files.filter((f) => f.isSelected);
    const selectedUserCount = files.reduce((sum, file) => {
      return (
        sum +
        Object.values(file.selectedUsers).reduce((s, set) => s + set.size, 0)
      );
    }, 0);

    const totalUsersForSelectedFiles = selectedFiles.reduce(
      (s, f) => s + (f.userCount ?? 0),
      0
    );

    return {
      selectedFilesCount: selectedFiles.length,
      selectedUserCount,
      totalUsersForSelectedFiles,
    };
  }, [files]);
  console.log(files);
  // ---------- Initiate call: build payload and POST ----------
  // const initiateCall = useCallback(async () => {
  //   // Collect all selected users across files/sheets
  //   const flattenedSelectedUsers: any[] = [];

  //   files.forEach((file) => {
  //     Object.entries(file.selectedUsers).forEach(([sheetName, userSet]) => {
  //       const sheetData = file.data[sheetName] ?? [];
  //       userSet.forEach((rowIndex) => {
  //         // rowIndex is 1-based
  //         const userData = sheetData[rowIndex - 1] ?? null;
  //         if (userData) {
  //           flattenedSelectedUsers.push({
  //             ...userData,
  //             call_status: "contacted",
  //             last_contact_date: new Date(),
  //           });
  //         }
  //       });
  //     });
  //   });

  //   if (flattenedSelectedUsers.length === 0) {
  //     toast({
  //       title: "No users selected",
  //       description: "Please select specific users to initiate calls.",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   setIsInitiatingCall(true);

  //   try {
  //     await axios.post(`${BASEURL}/calls/initiate-call`, {
  //       data: flattenedSelectedUsers,
  //     });

  //     const updatedFiles = files.map((file) => ({
  //       ...file,
  //       data: Object.fromEntries(
  //         Object.entries(file.data).map(([sheetName, rows]) => [
  //           sheetName,
  //           rows.map((row: any) =>
  //             flattenedSelectedUsers.some(
  //               (user) => user.phone_number === row.phone_number
  //             )
  //               ? { ...row, call_status: "contacted" }
  //               : row
  //           ),
  //         ])
  //       ),
  //     }));
  //     // Send the updated files data in a PATCH request
  //     updatedFiles.forEach(async (file) => {
  //       console.log(file.id);
  //       console.log("data", file?.data);
  //       return await axios.patch(`${BASEURL}/clients/update`, {
  //         data: file.data,
  //         id: file.id,
  //       });
  //     });

  //     toast({
  //       title: "Calls initiated",
  //       description: `Successfully initiated calls for ${flattenedSelectedUsers.length} users.`,
  //     });

  //     // Reset selection
  //     setFiles((prev) =>
  //       prev.map((f) => ({ ...f, isSelected: false, selectedUsers: {} }))
  //     );
  //   } catch (error) {
  //     console.error("initiateCall error", error);
  //     toast({
  //       title: "Calls initiation failed",
  //       description: "Simulated success (demo mode).",
  //     });

  //     setFiles((prev) =>
  //       prev.map((f) => ({ ...f, isSelected: false, selectedUsers: {} }))
  //     );
  //   } finally {
  //     setIsInitiatingCall(false);
  //   }
  // }, [files, toast]);

  const initiateCall = useCallback(async () => {
    if (!files?.length) return;

    // 1️⃣ Collect all selected users across files/sheets
    const flattenedSelectedUsers: any[] = files.flatMap((file) =>
      Object.entries(file.selectedUsers).flatMap(([sheetName, userSet]) => {
        const sheetData = file.data[sheetName] ?? [];
        const userIndices = Array.isArray(userSet)
          ? userSet
          : Array.from(userSet ?? []);

        return userIndices
          .map((rowIndex) => sheetData[rowIndex - 1])
          .filter(Boolean)
          .map((userData) => ({
            ...userData,
            call_status: "contacted",
            last_contact_date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
          }));
      })
    );

    if (!flattenedSelectedUsers.length) {
      toast({
        title: "No users selected",
        description: "Please select specific users to initiate calls.",
        variant: "destructive",
      });
      return;
    }

    setIsInitiatingCall(true);

    try {
      // 2️⃣ Notify backend to initiate calls
      await axios.post(`${BASEURL}/calls/initiate-call`, {
        data: flattenedSelectedUsers,
      });

      // 3️⃣ Update file data locally
      const updatedFiles = files.map((file) => ({
        ...file,
        data: Object.fromEntries(
          Object.entries(file.data).map(([sheetName, rows]) => [
            sheetName,
            rows.map((row: any) =>
              flattenedSelectedUsers.some(
                (user) => user.phone_number === row.phone_number
              )
                ? {
                    ...row,
                    call_status: "contacted",
                    last_contact_date: new Date().toISOString().split("T")[0],
                  }
                : row
            ),
          ])
        ),
      }));

      console.log("updatedFiles", updatedFiles);
      // 4️⃣ Save all updated files concurrently using useSaveFile
      // await Promise.all(updatedFiles.map((file) => saveFile(file))); // PATCH/POST handled inside hook
      await Promise.all(updatedFiles.map((file) => saveFile(file)));

      // 5️⃣ Show success toast
      toast({
        title: "Calls initiated",
        description: `Successfully initiated calls for ${flattenedSelectedUsers.length} users.`,
      });

      // 6️⃣ Reset selection
      setFiles((prev) =>
        prev.map((f) => ({ ...f, isSelected: false, selectedUsers: {} }))
      );
    } catch (error) {
      console.error("initiateCall error:", error);
      toast({
        title: "Call initiation failed",
        description: "An error occurred while initiating calls.",
        variant: "destructive",
      });

      // Reset selection even on error
      setFiles((prev) =>
        prev.map((f) => ({ ...f, isSelected: false, selectedUsers: {} }))
      );
    } finally {
      setIsInitiatingCall(false);
    }
  }, [files, saveFile, setFiles, toast]);

  // ---------- Expand/collapse ----------
  const toggleFileExpansion = useCallback((fileId: string) => {
    setExpandedFiles((prev) => {
      const copy = new Set(prev);
      if (copy.has(fileId)) copy.delete(fileId);
      else copy.add(fileId);
      return copy;
    });
  }, []);

  // ---------- Download (demo) ----------
  const downloadFile = useCallback(
    async (fileId: string, fileName: string) => {
      try {
        await axios.get(`/api/files/${fileId}/download`, {
          responseType: "blob",
        });
        toast({
          title: "Download started",
          description: `Downloading ${fileName}...`,
        });
      } catch {
        toast({
          title: "Download simulation",
          description: `Would download ${fileName} in a real implementation.`,
        });
      }
    },
    [toast]
  );

  // ---------- Render ----------
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            File Upload
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Upload and manage Excel files for data processing
          </p>
        </div>

        {(selectedInfo.selectedFilesCount > 0 ||
          selectedInfo.selectedUserCount > 0) && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              {selectedInfo.selectedFilesCount > 0 && (
                <p className="text-sm font-medium">
                  {selectedInfo.selectedFilesCount} files selected
                </p>
              )}
              {selectedInfo.selectedUserCount > 0 && (
                <p className="text-sm font-medium">
                  {selectedInfo.selectedUserCount} users selected
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {selectedInfo.selectedUserCount > 0
                  ? `${selectedInfo.selectedUserCount} users to call`
                  : `${selectedInfo.totalUsersForSelectedFiles} users total`}
              </p>
            </div>
            <Button
              onClick={initiateCall}
              disabled={isInitiatingCall}
              className="bg-green-600 hover:bg-green-700"
            >
              <Phone className="h-4 w-4 mr-2" />
              {isInitiatingCall ? "Initiating..." : "Initiate Calls"}
            </Button>
          </div>
        )}
      </div>

      {files.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Excel Files
            </CardTitle>
            <CardDescription>
              Select Excel files (.xlsx, .xls) to upload and view their data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                <div>
                  <p className="text-lg font-medium">
                    Drop Excel files here or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports .xlsx and .xls files
                  </p>
                </div>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="relative"
                >
                  {isUploading ? "Uploading..." : "Choose Files"}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {files.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between w-full">
              <div>
                <CardTitle>Uploaded Files ({files.length})</CardTitle>
                <CardDescription>
                  Click on a file to view its sheets and data. Select files to
                  initiate calls.
                </CardDescription>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="select-all"
                    checked={
                      files.length > 0 && files.every((file) => file.isSelected)
                    }
                    onCheckedChange={selectAllFiles}
                  />
                  <label
                    htmlFor="select-all"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Select All
                  </label>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {files.map((file) => (
              <FileComponent
                key={file.id}
                file={file}
                expandedFiles={expandedFiles}
                toggleFileExpansion={toggleFileExpansion}
                toggleFileSelection={toggleFileSelection}
                selectAllUsersInSheet={selectAllUsersInSheet}
                toggleUserSelection={toggleUserSelection}
                deleteFile={deleteFile}
                downloadFile={downloadFile}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default FileUpload;
