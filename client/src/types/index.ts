export interface TranslationResult {
  id: string;
  originalFileName: string;
  translatedContent: string;
  sourceLanguage: string;
  targetLanguage: string;
  pageCount: number;
  createdAt: Date;
  status: "processing" | "completed" | "error";
}

export interface CloudStorageProvider {
  id: string;
  name: string;
  icon: string;
  isConnected: boolean;
}

export interface ExportOptions {
  format: "pdf" | "docx" | "txt";
  fileName: string;
  includeOriginal: boolean;
}
