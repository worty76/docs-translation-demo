import { google } from "googleapis";
import { Readable } from "stream";

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  size?: string;
}

export class GoogleDriveService {
  private drive: ReturnType<typeof google.drive>;

  constructor(accessToken: string) {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    this.drive = google.drive({ version: "v3", auth });
  }

  async uploadFile(
    fileName: string,
    content: Buffer,
    mimeType: string
  ): Promise<string> {
    try {
      console.log(
        `Uploading file: ${fileName}, size: ${content.length} bytes, type: ${mimeType}`
      );

      // Convert Buffer to Readable stream
      const stream = new Readable();
      stream.push(content);
      stream.push(null); // End the stream

      const response = await this.drive.files.create({
        requestBody: {
          name: fileName,
          // Upload to root Drive folder (no parents specified)
        },
        media: {
          mimeType,
          body: stream,
        },
      });

      console.log(`File uploaded successfully with ID: ${response.data.id}`);
      return response.data.id || "";
    } catch (error: unknown) {
      const err = error as {
        message?: string;
        status?: number;
        statusText?: string;
        code?: string;
        errors?: unknown[];
      };
      console.error("Detailed Google Drive error:", {
        message: err.message,
        status: err.status,
        statusText: err.statusText,
        code: err.code,
        errors: err.errors,
      });
      throw new Error(
        `Google Drive upload failed: ${err.message || "Unknown error"}`
      );
    }
  }

  async createFolder(
    folderName: string,
    parentFolderId?: string
  ): Promise<string> {
    try {
      const response = await this.drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: "application/vnd.google-apps.folder",
          parents: parentFolderId ? [parentFolderId] : undefined,
        },
      });

      return response.data.id || "";
    } catch (error) {
      console.error("Error creating folder in Google Drive:", error);
      throw error;
    }
  }

  async getFileList(folderId?: string): Promise<DriveFile[]> {
    try {
      const response = await this.drive.files.list({
        q: folderId ? `'${folderId}' in parents` : undefined,
        fields: "files(id, name, mimeType, createdTime, size)",
      });

      return (response.data.files || []).map((file) => ({
        id: file.id || "",
        name: file.name || "",
        mimeType: file.mimeType || "",
        createdTime: file.createdTime || "",
        size: file.size || undefined,
      }));
    } catch (error) {
      console.error("Error getting file list from Google Drive:", error);
      throw error;
    }
  }
}

export class PDFGenerator {
  static async generateFromHTML(
    htmlContent: string,
    fileName: string
  ): Promise<Buffer> {
    // This would typically use a library like puppeteer or jsPDF
    // For now, we'll simulate PDF generation
    const pdfContent = `PDF Content for: ${fileName}\n\n${htmlContent}`;
    return Buffer.from(pdfContent, "utf-8");
  }

  static async generateFromTranslation(
    originalContent: string,
    translatedContent: string,
    options: {
      includeOriginal: boolean;
      sourceLanguage: string;
      targetLanguage: string;
    }
  ): Promise<Buffer> {
    try {
      // Import jsPDF dynamically to avoid SSR issues
      const jsPDFModule = await import("jspdf");
      const jsPDF = jsPDFModule.default;

      const doc = new jsPDF();

      // Set font size and margins
      const margin = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const maxLineWidth = pageWidth - 2 * margin;

      let yPosition = margin;

      // Helper function to add text with line wrapping
      const addTextToPDF = (
        text: string,
        fontSize: number = 10,
        isBold: boolean = false
      ) => {
        doc.setFontSize(fontSize);
        if (isBold) {
          doc.setFont("helvetica", "bold");
        } else {
          doc.setFont("helvetica", "normal");
        }

        const lines = doc.splitTextToSize(text, maxLineWidth);

        for (const line of lines) {
          if (yPosition > pageHeight - margin) {
            doc.addPage();
            yPosition = margin;
          }
          doc.text(line, margin, yPosition);
          yPosition += fontSize * 0.5; // Line spacing
        }

        yPosition += fontSize * 0.3; // Paragraph spacing
      };

      // Add title
      addTextToPDF(`Document Translation`, 16, true);
      addTextToPDF(
        `From: ${options.sourceLanguage.toUpperCase()} → To: ${options.targetLanguage.toUpperCase()}`,
        12
      );
      addTextToPDF(`Generated: ${new Date().toLocaleString()}`, 10);
      yPosition += 10;

      if (options.includeOriginal && originalContent) {
        // Add original content
        addTextToPDF("ORIGINAL CONTENT:", 14, true);
        addTextToPDF(originalContent, 10);
        yPosition += 10;

        // Add separator
        addTextToPDF("─".repeat(50), 10);
        yPosition += 10;
      }

      // Add translated content
      addTextToPDF("TRANSLATED CONTENT:", 14, true);
      addTextToPDF(translatedContent, 10);

      // Generate PDF buffer
      const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

      console.log(`Generated PDF: ${pdfBuffer.length} bytes`);
      return pdfBuffer;
    } catch (error) {
      console.error("Error generating PDF:", error);
      // Fallback to text content if PDF generation fails
      let content = `Document Translation\n`;
      content += `From: ${options.sourceLanguage} To: ${options.targetLanguage}\n\n`;

      if (options.includeOriginal) {
        content += `ORIGINAL CONTENT:\n${originalContent}\n\n`;
        content += `TRANSLATED CONTENT:\n${translatedContent}`;
      } else {
        content += translatedContent;
      }

      return Buffer.from(content, "utf-8");
    }
  }
}
