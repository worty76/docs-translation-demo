// Mock translation service - in real app, this would call actual translation APIs
export class TranslationService {
  static async translateText(
    text: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<string> {
    // Simulate translation delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock translation - in real implementation, use Google Translate, DeepL, etc.
    const translations: Record<string, string> = {
      "en-vi": `[Bản dịch tiếng Việt] ${text}`,
      "vi-en": `[English Translation] ${text}`,
      "en-fr": `[Traduction française] ${text}`,
      "en-es": `[Traducción española] ${text}`,
      "en-de": `[Deutsche Übersetzung] ${text}`,
      "en-ja": `[日本語翻訳] ${text}`,
      "en-ko": `[한국어 번역] ${text}`,
      "en-zh": `[中文翻译] ${text}`,
    };

    const key = `${sourceLanguage}-${targetLanguage}`;
    return (
      translations[key] ||
      `[Translated from ${sourceLanguage} to ${targetLanguage}] ${text}`
    );
  }

  static async translateDocument(
    content: string,
    sourceLanguage: string,
    targetLanguage: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    // Split document into chunks for translation
    const chunks = this.splitIntoChunks(content, 1000);
    const translatedChunks: string[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const translatedChunk = await this.translateText(
        chunk,
        sourceLanguage,
        targetLanguage
      );
      translatedChunks.push(translatedChunk);

      if (onProgress) {
        onProgress(((i + 1) / chunks.length) * 100);
      }
    }

    return translatedChunks.join("\n\n");
  }

  private static splitIntoChunks(text: string, maxChunkSize: number): string[] {
    const paragraphs = text.split("\n\n");
    const chunks: string[] = [];
    let currentChunk = "";

    for (const paragraph of paragraphs) {
      if (
        currentChunk.length + paragraph.length > maxChunkSize &&
        currentChunk
      ) {
        chunks.push(currentChunk.trim());
        currentChunk = paragraph;
      } else {
        currentChunk += (currentChunk ? "\n\n" : "") + paragraph;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  static getSupportedLanguages(): Array<{ code: string; name: string }> {
    return [
      { code: "en", name: "English" },
      { code: "vi", name: "Tiếng Việt" },
      { code: "fr", name: "Français" },
      { code: "es", name: "Español" },
      { code: "de", name: "Deutsch" },
      { code: "ja", name: "日本語" },
      { code: "ko", name: "한국어" },
      { code: "zh", name: "中文" },
      { code: "ru", name: "Русский" },
      { code: "it", name: "Italiano" },
      { code: "pt", name: "Português" },
      { code: "ar", name: "العربية" },
    ];
  }
}
