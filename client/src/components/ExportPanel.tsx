"use client";

import React, { useState } from "react";
import { Download, Cloud, Check, X } from "lucide-react";
import { ExportOptions } from "@/types";

interface ExportPanelProps {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  fileName: string;
  onExport: (options: ExportOptions) => void;
  onUploadToDrive: (fileName: string) => void;
  isExporting: boolean;
  isUploading: boolean;
}

const ExportPanel: React.FC<ExportPanelProps> = ({
  translatedText,
  fileName,
  onExport,
  onUploadToDrive,
  isExporting,
  isUploading,
}) => {
  const [exportFormat, setExportFormat] = useState<"pdf" | "docx" | "txt">(
    "pdf"
  );
  const [includeOriginal, setIncludeOriginal] = useState(false);
  const [customFileName, setCustomFileName] = useState("");
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  const handleExport = () => {
    const exportFileName =
      customFileName || `translated_${fileName}.${exportFormat}`;

    onExport({
      format: exportFormat,
      fileName: exportFileName,
      includeOriginal,
    });
  };

  const handleUploadToDrive = async () => {
    const exportFileName = customFileName || `translated_${fileName}.pdf`;

    try {
      await onUploadToDrive(exportFileName);
      setUploadStatus("success");
      setTimeout(() => setUploadStatus("idle"), 3000);
    } catch {
      setUploadStatus("error");
      setTimeout(() => setUploadStatus("idle"), 3000);
    }
  };

  const getEstimatedPages = () => {
    const wordsPerPage = 250;
    const wordCount = translatedText.split(" ").length;
    return Math.ceil(wordCount / wordsPerPage);
  };

  const canExport = translatedText && translatedText.trim().length > 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Download className="mr-2 h-5 w-5" />
          Xuất và chia sẻ
        </h2>

        {canExport && (
          <div className="text-sm text-gray-600">
            Ước tính: {getEstimatedPages()} trang
          </div>
        )}
      </div>

      {!canExport ? (
        <div className="text-center py-8 text-gray-500">
          <Download className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <p>Vui lòng dịch tài liệu trước khi xuất file</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Export Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên file
            </label>
            <input
              type="text"
              value={customFileName}
              onChange={(e) => setCustomFileName(e.target.value)}
              placeholder={`translated_${fileName}`}
              className="text-gray-600 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Định dạng file
            </label>
            <div className="flex space-x-4">
              {(["pdf", "txt"] as const).map((format) => (
                <label key={format} className="flex items-center text-gray-600">
                  <input
                    type="radio"
                    value={format}
                    checked={exportFormat === format}
                    onChange={(e) =>
                      setExportFormat(e.target.value as "pdf" | "txt")
                    }
                    className="mr-2"
                  />
                  <span className="text-sm">{format.toUpperCase()}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeOriginal}
                onChange={(e) => setIncludeOriginal(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">
                Bao gồm văn bản gốc trong file xuất
              </span>
            </label>
          </div>

          {/* Export Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xuất...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Tải xuống
                </>
              )}
            </button>

            <button
              onClick={handleUploadToDrive}
              disabled={isUploading || uploadStatus === "success"}
              className={`flex items-center justify-center px-4 py-3 rounded-md transition-colors ${
                uploadStatus === "success"
                  ? "bg-green-600 text-white"
                  : uploadStatus === "error"
                  ? "bg-red-600 text-white"
                  : "bg-green-600 text-white hover:bg-green-700"
              } disabled:bg-gray-400 disabled:cursor-not-allowed`}
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang tải lên...
                </>
              ) : uploadStatus === "success" ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Đã tải lên Drive
                </>
              ) : uploadStatus === "error" ? (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Lỗi tải lên
                </>
              ) : (
                <>
                  <Cloud className="mr-2 h-4 w-4" />
                  Lưu lên Drive
                </>
              )}
            </button>
          </div>

          {/* Cloud Storage Info */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Nền tảng lưu trữ được hỗ trợ
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { name: "Google Drive", icon: "📁", connected: true },
                { name: "Dropbox", icon: "📦", connected: false },
                { name: "OneDrive", icon: "☁️", connected: false },
                { name: "iCloud", icon: "🍎", connected: false },
              ].map((provider) => (
                <div
                  key={provider.name}
                  className={`flex items-center p-2 rounded-md text-xs ${
                    provider.connected
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-50 text-gray-500"
                  }`}
                >
                  <span className="mr-1">{provider.icon}</span>
                  <span>{provider.name}</span>
                  {provider.connected && <Check className="ml-auto h-3 w-3" />}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Hiện tại chỉ hỗ trợ Google Drive. Các nền tảng khác sẽ được bổ
              sung trong tương lai.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportPanel;
