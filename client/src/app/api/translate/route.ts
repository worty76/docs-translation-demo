import { NextRequest, NextResponse } from "next/server";
import {
  DeepLTranslationService,
  DocumentProcessor,
} from "@/lib/deepl-service";
import * as deepl from "deepl-node";

// Mock DeepL service when API key is not available
class MockDeepLService {
  async translateDocumentChunks(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    // Simulate translation progress
    const chunks = text.split("\n\n");
    const translatedChunks: string[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      // Mock translation with Spanish prefix
      const translatedChunk = `[ES] ${chunk}`;
      translatedChunks.push(translatedChunk);

      if (onProgress) {
        onProgress(((i + 1) / chunks.length) * 100);
      }

      // Simulate processing time
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    return translatedChunks.join("\n\n");
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const sourceLanguage = (formData.get("sourceLanguage") as string) || "en";
    const targetLanguage = (formData.get("targetLanguage") as string) || "es";
    const useSampleDocument = formData.get("useSampleDocument") === "true";

    let documentText: string;
    let pageCount: number;
    let wordCount: number;

    if (useSampleDocument) {
      // Generate large sample document for demonstration
      documentText = DocumentProcessor.generateLargeDocumentSample();
      const words = documentText.split(/\s+/).length;
      pageCount = Math.ceil(words / 250); // ~250 words per page
      wordCount = words;
    } else if (file) {
      // Process uploaded file
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await DocumentProcessor.processDocument(buffer, file.type);
      documentText = result.text;
      pageCount = result.pages;
      wordCount = result.wordCount;
    } else {
      // Simple text translation
      const { text } = await request.json();
      documentText = text;
      wordCount = text.split(/\s+/).length;
      pageCount = Math.ceil(wordCount / 250);
    }

    // Use DeepL service if API key is available, otherwise use mock
    const deepLApiKey = process.env.DEEPL_API_KEY;
    let translationService: DeepLTranslationService | MockDeepLService;

    if (deepLApiKey && deepLApiKey !== "your_deepl_api_key_here") {
      translationService = new DeepLTranslationService(deepLApiKey);
    } else {
      translationService = new MockDeepLService();
    }

    // Translate the document
    const translatedText = await translationService.translateDocumentChunks(
      documentText,
      "es", // Spanish target
      "en" // English source
    );

    return NextResponse.json({
      success: true,
      originalText: documentText,
      translatedText,
      sourceLanguage,
      targetLanguage,
      statistics: {
        pageCount,
        wordCount,
        characterCount: documentText.length,
        estimatedReadingTime: Math.ceil(wordCount / 200), // minutes
        translationChunks: Math.ceil(documentText.length / 1000),
      },
    });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json(
      { error: "Translation failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Return supported languages (mock data for now)
    const languages = [
      { code: "en", name: "English" },
      { code: "es", name: "Español" },
      { code: "fr", name: "Français" },
      { code: "de", name: "Deutsch" },
      { code: "it", name: "Italiano" },
      { code: "pt", name: "Português" },
      { code: "ru", name: "Русский" },
      { code: "ja", name: "日本語" },
      { code: "ko", name: "한국어" },
      { code: "zh", name: "中文" },
    ];

    return NextResponse.json({ languages });
  } catch (error) {
    console.error("Error getting languages:", error);
    return NextResponse.json(
      { error: "Failed to get supported languages" },
      { status: 500 }
    );
  }
}
