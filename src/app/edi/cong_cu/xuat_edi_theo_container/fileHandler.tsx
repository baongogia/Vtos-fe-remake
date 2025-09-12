import { showError, showInfo } from "@/hooks/useNotification";
import React from "react";
import {
  AiOutlineFile,
  AiOutlineFileExcel,
  AiOutlineFileImage,
  AiOutlineFilePdf,
} from "react-icons/ai";

export interface FileRecord {
  id?: string;
  tenFile: string;
  pathFile?: string;
  soTn?: string;
}

export interface FileHandlerOptions {
  downloadService: (path: string) => Promise<ArrayBuffer | Blob | string>;
  onPreviewImage?: (imageUrl: string, title: string) => void;
  onLoadingChange?: (fileId: string, isLoading: boolean) => void;
  pathTemplate?: string; // Template for file path, e.g., "vasscm/{pathFile}" or "vasscm/{soTn}/{tenFile}"
}

export class FileHandler {
  private loadingFileIds: Set<string> = new Set();
  private options: FileHandlerOptions;

  constructor(options: FileHandlerOptions) {
    this.options = options;
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      bmp: "image/bmp",
      webp: "image/webp",
      pdf: "application/pdf",
      xls: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      csv: "text/csv",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      txt: "text/plain",
    };
    return mimeTypes[extension.toLowerCase()] || "application/octet-stream";
  }

  private isImageFile(extension: string): boolean {
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp"];
    return imageExtensions.includes(extension.toLowerCase());
  }

  private generateFilePath(record: FileRecord): string {
    const { pathTemplate = "vasscm/{pathFile}" } = this.options;

    if (pathTemplate.includes("{pathFile}") && record.pathFile) {
      return pathTemplate.replace("{pathFile}", record.pathFile);
    }

    if (pathTemplate.includes("{soTn}") && pathTemplate.includes("{tenFile}")) {
      return pathTemplate
        .replace("{soTn}", record.soTn || "")
        .replace("{tenFile}", record.tenFile);
    }

    // Default fallback
    return `vasscm/${record.pathFile || record.soTn + "/" + record.tenFile}`;
  }

  private downloadFile(blob: Blob, fileName: string, extension: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || `file.${extension || "bin"}`;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 100);
  }

  private async saveWithPicker(
    blob: Blob,
    fileName: string,
    extension: string
  ): Promise<"saved" | "cancel" | "unsupported" | "error"> {
    try {
      const anyWindow = window as unknown as {
        showSaveFilePicker?: (options?: {
          suggestedName?: string;
          types?: Array<{
            description?: string;
            accept: Record<string, string[]>;
          }>;
        }) => Promise<{
          createWritable: () => Promise<{
            write: (data: Blob) => Promise<void>;
            close: () => Promise<void>;
          }>;
        }>;
      };

      if (!anyWindow.showSaveFilePicker) return "unsupported";

      const handle = await anyWindow.showSaveFilePicker({
        suggestedName: fileName || `file.${extension || "bin"}`,
        types: [
          {
            description: "EDI file",
            accept: { "application/octet-stream": [`.${extension || "bin"}`] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return "saved";
    } catch (err) {
      // Distinguish cancel vs other errors
      const isAbort = (err as { name?: string })?.name === "AbortError";
      return isAbort ? "cancel" : "error";
    }
  }

  public isFileLoading(fileId: string): boolean {
    return this.loadingFileIds.has(fileId);
  }

  public async handleFileView(record: FileRecord): Promise<void> {
    try {
      if (!record.tenFile) {
        showError("Không tìm thấy tên file!");
        return;
      }

      const fileId = record.id || record.tenFile;

      // Skip if this specific file is already loading
      if (this.loadingFileIds.has(fileId)) {
        showInfo("File này đang được tải, vui lòng đợi...");
        return;
      }

      // Add this file ID to the loading set
      this.loadingFileIds.add(fileId);
      this.options.onLoadingChange?.(fileId, true);

      const filePath = this.generateFilePath(record);
      const response = await this.options.downloadService(filePath);

      if (!response) {
        showError("Không thể tải file!");
        return;
      }

      const extension = record.tenFile.split(".").pop() || "";
      const mimeType = this.getMimeType(extension);
      const blob = new Blob([response], { type: mimeType });

      if (this.isImageFile(extension)) {
        // Handle image preview
        const imageUrl = URL.createObjectURL(blob);
        if (this.options.onPreviewImage) {
          this.options.onPreviewImage(imageUrl, record.tenFile);
        } else {
          // Fallback to download if no preview handler
          this.downloadFile(blob, record.tenFile, extension);
        }
      } else {
        // Save with picker if supported
        const result = await this.saveWithPicker(
          blob,
          record.tenFile,
          extension
        );
        if (result === "unsupported" || result === "error") {
          // Only fallback when the API is not available or another error occurs
          this.downloadFile(blob, record.tenFile, extension);
        }
        // If result is "cancel", do nothing (no fallback download)
      }
    } catch (error) {
      console.error("Error processing file:", error);
      showError("Lỗi khi xử lý file!");
    } finally {
      // Remove this file ID from the loading set
      const fileId = record.id || record.tenFile;
      this.loadingFileIds.delete(fileId);
      this.options.onLoadingChange?.(fileId, false);
    }
  }

  public downloadImageFromUrl(imageUrl: string, fileName: string): void {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  public cleanup(): void {
    this.loadingFileIds.clear();
  }
}

// Export utility functions for file type icons
export const getFileTypeIcon = (
  fileName: string,
  iconProps: Record<string, unknown> = {}
) => {
  const extension = fileName.split(".").pop()?.toLowerCase();
  const defaultStyle = { fontSize: "18px", ...iconProps };

  if (["jpg", "jpeg", "png", "gif", "bmp", "webp"].includes(extension || "")) {
    return <AiOutlineFileImage style={{ ...defaultStyle, color: "#38761d" }} />;
  } else if (["xls", "xlsx", "csv"].includes(extension || "")) {
    return <AiOutlineFileExcel style={{ ...defaultStyle, color: "#1d8348" }} />;
  } else if (extension === "pdf") {
    return <AiOutlineFilePdf style={{ ...defaultStyle, color: "#cc0000" }} />;
  }
  return <AiOutlineFile style={{ ...defaultStyle, color: "#666" }} />;
};
