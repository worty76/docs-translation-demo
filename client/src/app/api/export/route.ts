import { NextRequest, NextResponse } from "next/server";
import { PDFGenerator } from "@/lib/cloud-storage";

export async function POST(request: NextRequest) {
  try {
    const {
      originalContent,
      translatedContent,
      fileName,
      format,
      includeOriginal,
      sourceLanguage,
      targetLanguage,
    } = await request.json();

    if (!translatedContent || !fileName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    let fileBuffer: Buffer;
    let mimeType: string;

    switch (format) {
      case "pdf":
        fileBuffer = await PDFGenerator.generateFromTranslation(
          originalContent || "",
          translatedContent,
          {
            includeOriginal: includeOriginal || false,
            sourceLanguage: sourceLanguage || "unknown",
            targetLanguage: targetLanguage || "unknown",
          }
        );
        mimeType = "application/pdf";
        break;

      case "txt":
        let content = "";
        if (includeOriginal && originalContent) {
          content = `ORIGINAL (${sourceLanguage}):\n${originalContent}\n\n`;
          content += `TRANSLATED (${targetLanguage}):\n${translatedContent}`;
        } else {
          content = translatedContent;
        }
        fileBuffer = Buffer.from(content, "utf-8");
        mimeType = "text/plain";
        break;

      default:
        return NextResponse.json(
          { error: "Unsupported format" },
          { status: 400 }
        );
    }

    // Return file as download
    const response = new NextResponse(new Uint8Array(fileBuffer));
    response.headers.set("Content-Type", mimeType);
    response.headers.set(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    return response;
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
