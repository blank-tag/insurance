/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from "react";
import axios from "axios";

interface FileData {
  id?: string;
  data: Record<string, any[]>;
  [key: string]: any;
}

interface UseSaveFileResult {
  isSaving: boolean;
  saveFile: (file: FileData) => Promise<boolean>;
}

const BASE_URL = import.meta.env.VITE_BASEURL;
const ENDPOINTS = {
  CREATE: `${BASE_URL}/clients/create`,
  UPDATE: `${BASE_URL}/clients/update`,
};

/**
 * Custom React hook for saving file data (create or update).
 */
export const useSaveFile = (
  toast: (options: any) => void
): UseSaveFileResult => {
  const [isSaving, setIsSaving] = useState(false);

  const saveFile = useCallback(
    async (file: FileData): Promise<boolean> => {
      if (!file) {
        console.error("❌ No file data provided.");
        return false;
      }

      const isUpdate = Boolean(file.id);
      const url = isUpdate ? ENDPOINTS.UPDATE : ENDPOINTS.CREATE;
      const method = isUpdate ? "patch" : "post";
      const headers = {
        "Content-Type": "application/json",
      };

      const payload = isUpdate
        ? { id: file.id, data: JSON.stringify({ ...file.data }) } // add file_name if needed
        : file;

      setIsSaving(true);
      //   console.log({ method, url, data: payload });
      console.log(file.data);
      try {
        await axios.request({ method, headers, url, data: payload });
        toast({
          title: "File Saved",
          description: `File successfully ${isUpdate ? "updated" : "created"}.`,
        });

        return true;
      } catch (error) {
        console.error("⚠️ Save file error:", error);

        toast({
          title: "Save Failed",
          description: `Failed to ${isUpdate ? "update" : "create"} the file.`,
          variant: "destructive",
        });

        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [toast]
  );

  return { isSaving, saveFile };
};
