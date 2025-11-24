/* eslint-disable @typescript-eslint/no-explicit-any */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const toSnakeCase = (str: string) =>
  str
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\w_]/g, "");

export const formatFileSize = (bytes: number) => {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
};
export const makeId = (prefix = "f") =>
  `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;

export const getNonEmptyRowIndices = (sheetData: any[]): number[] =>
  sheetData
    .map((row, index) => ({ row, originalIndex: index + 1 }))
    .filter(({ row }) =>
      Object.values(row).some(
        (cell) =>
          cell !== null && cell !== undefined && String(cell).trim() !== ""
      )
    )
    .map(({ originalIndex }) => originalIndex);

export const countNonEmptyRows = (sheetData: any[]) =>
  getNonEmptyRowIndices(sheetData).length;

export const convertSeconds = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secondsRemaining = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secondsRemaining
      .toString()
      .padStart(2, "0")} hrs`;
  } else {
    return `${minutes}:${secondsRemaining.toString().padStart(2, "0")} min`;
  }
};

export function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function nameToInitials(
  name: string | null | undefined,
  limit: number = Infinity
): string {
  if (!name) return "";

  let initials = "";
  let take = true;

  for (let i = 0; i < name.length && initials.length < limit; i++) {
    const c = name[i];

    if (c !== " " && take) {
      initials += c.toUpperCase();
      take = false;
    }

    if (c === " ") take = true;
  }

  return initials;
}
