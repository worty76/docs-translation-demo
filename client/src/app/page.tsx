"use client";

import React, { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import FileUploader from "@/components/FileUploader";
import TranslationPanel from "@/components/TranslationPanel";
import ExportPanel from "@/components/ExportPanel";
import LargeDocumentHandler from "@/components/LargeDocumentHandler";
import { ExportOptions } from "@/types";

interface Language {
  code: string;
  name: string;
}

interface DocumentInfo {
  pageCount: number;
  wordCount: number;
  characterCount: number;
  estimatedReadingTime: number;
  translationChunks: number;
}

export default function Home() {
  const { data: session, status } = useSession();
  const [originalText, setOriginalText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [targetLanguage, setTargetLanguage] = useState("es"); // Spanish by default
  const [languages, setLanguages] = useState<Language[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [documentInfo, setDocumentInfo] = useState<DocumentInfo | undefined>();
  const [translationProgress, setTranslationProgress] = useState(0);

  // Load supported languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch("/api/translate");
        const data = await response.json();
        setLanguages(data.languages || []);
      } catch (error) {
        console.error("Error loading languages:", error);
        // Fallback languages with Spanish prioritized
        setLanguages([
          { code: "en", name: "English" },
          { code: "es", name: "Español" },
          { code: "fr", name: "Français" },
          { code: "de", name: "Deutsch" },
          { code: "it", name: "Italiano" },
          { code: "pt", name: "Português" },
        ]);
      }
    };

    fetchLanguages();
  }, []);

  const handleFileSelect = (file: File, content: string) => {
    setIsFileLoading(true);
    setOriginalText(content);
    setFileName(file.name.replace(/\.[^/.]+$/, "")); // Remove extension
    setTranslatedText("");
    setDocumentInfo(undefined);
    setTimeout(() => setIsFileLoading(false), 1000);
  };

  const handleLargeDocumentTranslate = async (useSampleDocument = false) => {
    setIsTranslating(true);
    setTranslationProgress(0);

    try {
      const formData = new FormData();
      formData.append("sourceLanguage", sourceLanguage);
      formData.append("targetLanguage", targetLanguage);
      formData.append("useSampleDocument", useSampleDocument.toString());

      if (!useSampleDocument && originalText) {
        // Create a blob from the original text for file processing
        const blob = new Blob([originalText], { type: "text/plain" });
        const file = new File([blob], fileName || "document.txt", {
          type: "text/plain",
        });
        formData.append("file", file);
      }

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setTranslationProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 500);

      const response = await fetch("/api/translate", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setTranslationProgress(100);

      const data = await response.json();
      if (data.success) {
        setOriginalText(data.originalText);
        setTranslatedText(data.translatedText);
        setDocumentInfo(data.statistics);
        setFileName(useSampleDocument ? "AI_Comprehensive_Guide" : fileName);
      } else {
        alert("Lỗi dịch: " + data.error);
      }
    } catch (error) {
      console.error("Translation error:", error);
      alert("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setIsTranslating(false);
      setTimeout(() => setTranslationProgress(0), 2000);
    }
  };

  const handleLanguageChange = (source: string, target: string) => {
    setSourceLanguage(source);
    setTargetLanguage(target);
    setTranslatedText("");
  };

  const handleTranslate = async () => {
    if (!originalText.trim()) return;
    await handleLargeDocumentTranslate(false);
  };

  const handleExport = async (options: ExportOptions) => {
    setIsExporting(true);
    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalContent: originalText,
          translatedContent: translatedText,
          fileName: options.fileName,
          format: options.format,
          includeOriginal: options.includeOriginal,
          sourceLanguage,
          targetLanguage,
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = options.fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const errorData = await response.json();
        alert("Lỗi xuất file: " + errorData.error);
      }
    } catch (error) {
      console.error("Export error:", error);
      alert("Lỗi xuất file. Vui lòng thử lại.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleUploadToDrive = async (fileName: string) => {
    const sessionWithToken = session as { accessToken?: string } | null;

    // Check if user is authenticated
    if (!sessionWithToken?.accessToken) {
      const confirmSignIn = confirm(
        "Cần đăng nhập Google để lưu file lên Drive thực tế.\n\nBạn có muốn đăng nhập không?"
      );
      if (confirmSignIn) {
        signIn("google");
        return;
      } else {
        // Continue with demo mode
      }
    }

    setIsUploading(true);
    try {
      // First generate the PDF
      const exportResponse = await fetch("/api/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalContent: originalText,
          translatedContent: translatedText,
          fileName: fileName,
          format: "pdf",
          includeOriginal: true,
          sourceLanguage,
          targetLanguage,
        }),
      });

      if (!exportResponse.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await exportResponse.blob();

      // Upload to Google Drive with real or mock token
      const formData = new FormData();
      formData.append("file", blob, fileName);
      formData.append("fileName", fileName);
      formData.append(
        "accessToken",
        sessionWithToken?.accessToken || "mock_token"
      );

      const uploadResponse = await fetch("/api/upload-to-drive", {
        method: "POST",
        body: formData,
      });

      const result = await uploadResponse.json();
      if (result.success) {
        const message = result.isDemo
          ? `🎯 Demo Upload Thành Công!\n\n${
              result.message
            }\n\n📊 Thống kê:\n• Trang: ${
              documentInfo?.pageCount || "N/A"
            }\n• Từ: ${
              documentInfo?.wordCount?.toLocaleString() || "N/A"
            }\n• Định dạng: PDF\n\n💡 Đăng nhập Google để lưu thật lên Drive!`
          : `✅ Đã tải lên Google Drive THỰC TẾ!\n\nFile: ${fileName}\nID: ${result.fileId}\nKích thước: ${documentInfo?.pageCount} trang\n\n🔗 Kiểm tra trong Google Drive của bạn!`;

        alert(message);
      } else if (result.needsApiEnabled) {
        // Specific error for API not enabled
        const apiMessage = `❌ Cần Kích Hoạt Google Drive API\n\n${result.error}\n\n🔧 Cách khắc phục:\n1. Truy cập Google Cloud Console\n2. Kích hoạt Google Drive API\n3. Đợi vài phút để API hoạt động\n4. Thử lại`;
        alert(apiMessage);

        // Open the API console for user
        window.open(
          "https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=383229225966",
          "_blank"
        );
      } else {
        throw new Error(result.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("⚠️ Lỗi trong quá trình xử lý. Đang chạy ở chế độ demo.");
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-start mb-4">
            <div></div>
            <div className="text-center flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Dịch Tài Liệu AI - DeepL Integration
              </h1>
            </div>
            <div className="text-right">
              {status === "loading" ? (
                <div className="animate-pulse bg-gray-200 h-8 w-32 rounded"></div>
              ) : session ? (
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">
                    Đã đăng nhập: {session.user?.name}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      🔗 Google Drive
                    </span>
                    <button
                      onClick={() => signOut()}
                      className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded hover:bg-red-200"
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => signIn("google")}
                  className="text-sm bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  🔗 Đăng nhập Google Drive
                </button>
              )}
            </div>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Dịch tài liệu lớn 30-50 trang từ{" "}
            <span className="font-semibold text-blue-600">tiếng Anh</span> sang{" "}
            <span className="font-semibold text-red-600">
              tiếng Tây Ban Nha
            </span>{" "}
            với DeepL API. Tự động xuất và lưu trữ lên Google Drive.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Large Document Handler */}
          <LargeDocumentHandler
            onTranslate={handleLargeDocumentTranslate}
            documentInfo={documentInfo}
            isTranslating={isTranslating}
            translationProgress={translationProgress}
          />

          {/* File Upload */}
          <FileUploader
            onFileSelect={handleFileSelect}
            isLoading={isFileLoading}
          />

          {/* Translation Panel */}
          {originalText && (
            <TranslationPanel
              originalText={originalText}
              translatedText={translatedText}
              sourceLanguage={sourceLanguage}
              targetLanguage={targetLanguage}
              onLanguageChange={handleLanguageChange}
              onTranslate={handleTranslate}
              isTranslating={isTranslating}
              languages={languages}
            />
          )}

          {/* Export Panel */}
          {translatedText && (
            <ExportPanel
              originalText={originalText}
              translatedText={translatedText}
              sourceLanguage={sourceLanguage}
              targetLanguage={targetLanguage}
              fileName={fileName}
              onExport={handleExport}
              onUploadToDrive={handleUploadToDrive}
              isExporting={isExporting}
              isUploading={isUploading}
            />
          )}
        </div>

        {/* Demo Features */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center bg-white p-6 rounded-lg shadow-md">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🇪🇸</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-600">
              DeepL Español
            </h3>
            <p className="text-gray-600">
              Dịch chính xác từ tiếng Anh sang tiếng Tây Ban Nha với DeepL API
            </p>
          </div>

          <div className="text-center bg-white p-6 rounded-lg shadow-md">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📚</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-600">
              Tài Liệu Lớn
            </h3>
            <p className="text-gray-600">
              Xử lý tài liệu 30-50 trang, chia nhỏ thành chunks để dịch tối ưu
            </p>
          </div>

          <div className="text-center bg-white p-6 rounded-lg shadow-md">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">☁️</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-600">
              Google Drive
            </h3>
            <p className="text-gray-600">
              Tự động lưu file PDF đã dịch lên Google Drive sau khi hoàn thành
            </p>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mt-12 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-600">
            Chi tiết kỹ thuật
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-medium mb-2 text-gray-600">
                📝 Xử lý tài liệu:
              </h4>
              <ul className="space-y-1 text-gray-600">
                <li>• PDF, DOCX, TXT (lên đến 50MB)</li>
                <li>• Chia nhỏ thành chunks 1000 ký tự</li>
                <li>• Xử lý song song để tăng tốc độ</li>
                <li>• Ước tính 250 từ/trang</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2 text-gray-600">
                🔄 DeepL Integration:
              </h4>
              <ul className="space-y-1 text-gray-600">
                <li>• API chính thức của DeepL</li>
                <li>• Rate limiting và error handling</li>
                <li>• Fallback to mock service</li>
                <li>• Progress tracking real-time</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>
            © 2025 Dịch Tài Liệu AI - DeepL Integration. English → Español
            Translation Demo
          </p>
        </footer>
      </div>
    </div>
  );
}
