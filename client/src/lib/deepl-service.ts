import * as deepl from "deepl-node";
import mammoth from "mammoth";

export class DeepLTranslationService {
  private translator: deepl.Translator;

  constructor(apiKey: string) {
    this.translator = new deepl.Translator(apiKey);
  }

  async translateText(
    text: string,
    targetLanguage: deepl.TargetLanguageCode,
    sourceLanguage?: deepl.SourceLanguageCode
  ): Promise<string> {
    try {
      const result = await this.translator.translateText(
        text,
        sourceLanguage || null,
        targetLanguage
      );
      return Array.isArray(result) ? result[0].text : result.text;
    } catch (error) {
      console.error("DeepL translation error:", error);
      throw new Error("Translation failed");
    }
  }

  async translateDocumentChunks(
    text: string,
    targetLanguage: deepl.TargetLanguageCode,
    sourceLanguage?: deepl.SourceLanguageCode,
    chunkSize: number = 1000,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    const chunks = this.splitTextIntoChunks(text, chunkSize);
    const translatedChunks: string[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      try {
        const translatedChunk = await this.translateText(
          chunk,
          targetLanguage,
          sourceLanguage
        );
        translatedChunks.push(translatedChunk);

        if (onProgress) {
          onProgress(((i + 1) / chunks.length) * 100);
        }

        // Add delay to respect rate limits
        if (i < chunks.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.error(`Error translating chunk ${i}:`, error);
        // On error, keep original text for this chunk
        translatedChunks.push(chunk);
      }
    }

    return translatedChunks.join("\n\n");
  }

  private splitTextIntoChunks(text: string, maxChunkSize: number): string[] {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const chunks: string[] = [];
    let currentChunk = "";

    for (const sentence of sentences) {
      if (
        currentChunk.length + sentence.length > maxChunkSize &&
        currentChunk
      ) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += (currentChunk ? " " : "") + sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  async getSupportedLanguages(): Promise<{
    source: readonly deepl.Language[];
    target: readonly deepl.Language[];
  }> {
    try {
      const [sourceLanguages, targetLanguages] = await Promise.all([
        this.translator.getSourceLanguages(),
        this.translator.getTargetLanguages(),
      ]);

      return {
        source: sourceLanguages,
        target: targetLanguages,
      };
    } catch (error) {
      console.error("Error getting supported languages:", error);
      throw error;
    }
  }

  async getUsage(): Promise<deepl.Usage> {
    try {
      return await this.translator.getUsage();
    } catch (error) {
      console.error("Error getting DeepL usage:", error);
      throw error;
    }
  }
}

export class DocumentProcessor {
  static async extractTextFromPDF(buffer: Buffer): Promise<{
    text: string;
    pages: number;
    metadata?: Record<string, unknown>;
  }> {
    try {
      // Dynamic import to avoid module loading issues
      const pdfParse = (await import("pdf-parse")).default;
      const data = await pdfParse(buffer);
      return {
        text: data.text,
        pages: data.numpages,
        metadata: data.metadata,
      };
    } catch (error) {
      console.error("PDF parsing error:", error);
      throw new Error("Failed to extract text from PDF");
    }
  }

  static async extractTextFromWord(buffer: Buffer): Promise<{
    text: string;
    pages: number;
  }> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value;

      // Estimate pages (approximately 250 words per page)
      const wordCount = text.split(/\s+/).length;
      const estimatedPages = Math.ceil(wordCount / 250);

      return {
        text,
        pages: estimatedPages,
      };
    } catch (error) {
      console.error("Word document parsing error:", error);
      throw new Error("Failed to extract text from Word document");
    }
  }

  static async processDocument(
    file: Buffer,
    mimeType: string
  ): Promise<{
    text: string;
    pages: number;
    wordCount: number;
    estimatedTranslationTime: number; // in minutes
  }> {
    let result: { text: string; pages: number };

    if (mimeType.includes("pdf")) {
      result = await this.extractTextFromPDF(file);
    } else if (mimeType.includes("word") || mimeType.includes("document")) {
      result = await this.extractTextFromWord(file);
    } else if (mimeType.includes("text")) {
      const text = file.toString("utf-8");
      const wordCount = text.split(/\s+/).length;
      result = {
        text,
        pages: Math.ceil(wordCount / 250),
      };
    } else {
      throw new Error("Unsupported file format");
    }

    const wordCount = result.text.split(/\s+/).length;
    // Estimate 1000 words per minute for translation
    const estimatedTranslationTime = Math.ceil(wordCount / 1000);

    return {
      ...result,
      wordCount,
      estimatedTranslationTime,
    };
  }

  static generateLargeDocumentSample(): string {
    // Generate a sample 30-50 page document for demonstration
    const paragraphs = [
      "Artificial Intelligence has revolutionized the way we approach complex problems in the modern world. From healthcare to transportation, AI systems are becoming increasingly sophisticated and capable of handling tasks that were once thought to be exclusively human.",

      "Machine learning algorithms have evolved dramatically over the past decade. Deep learning networks can now process vast amounts of data and identify patterns that would be impossible for humans to detect manually.",

      "Natural Language Processing represents one of the most exciting frontiers in AI development. The ability for machines to understand, interpret, and generate human language opens up countless possibilities for automation and enhancement of communication.",

      "Computer vision technology has advanced to the point where systems can recognize objects, faces, and even emotions with remarkable accuracy. This has applications in security, healthcare, automotive industries, and many other fields.",

      "The ethical implications of AI development cannot be overlooked. As these systems become more powerful and pervasive, we must ensure they are developed and deployed responsibly, with proper consideration for privacy, fairness, and societal impact.",

      "Robotics and AI integration is creating new possibilities in manufacturing, healthcare, and service industries. Autonomous robots can now perform complex tasks with precision and consistency that surpasses human capabilities in many scenarios.",

      "Data science and analytics powered by AI are transforming business decision-making processes. Organizations can now predict market trends, customer behavior, and operational efficiency with unprecedented accuracy.",

      "The future of AI promises even more remarkable developments. Quantum computing, neuromorphic chips, and advanced algorithms will likely lead to breakthroughs we can only imagine today.",
    ];

    let document = "# Artificial Intelligence: Transforming Our World\n\n";
    document += "## Executive Summary\n\n";
    document +=
      "This comprehensive document explores the current state and future potential of Artificial Intelligence across various industries and applications.\n\n";

    // Generate approximately 40 pages of content
    for (let chapter = 1; chapter <= 8; chapter++) {
      document += `## Chapter ${chapter}: ${this.getChapterTitle(chapter)}\n\n`;

      for (let section = 1; section <= 5; section++) {
        document += `### ${chapter}.${section} ${this.getSectionTitle(
          chapter,
          section
        )}\n\n`;

        // Add 3-4 paragraphs per section
        for (let p = 0; p < 4; p++) {
          const paragraphIndex = (chapter - 1) * 5 * 4 + (section - 1) * 4 + p;
          document += paragraphs[paragraphIndex % paragraphs.length] + "\n\n";

          // Add some technical details
          if (p === 1) {
            document += this.generateTechnicalParagraph(chapter) + "\n\n";
          }
        }

        // Add a code example or diagram description
        if (section === 3) {
          document += this.generateCodeExample(chapter) + "\n\n";
        }
      }

      document += "---\n\n";
    }

    document += "## Conclusion\n\n";
    document +=
      "The journey of AI development continues to accelerate, bringing both opportunities and challenges. As we move forward, it is crucial to maintain a balance between innovation and responsibility, ensuring that AI serves humanity's best interests.\n\n";
    document += "## References\n\n";
    document +=
      "1. Smith, J. (2024). Advanced Machine Learning Techniques. Tech Publishing.\n";
    document +=
      "2. Johnson, A. (2024). Ethics in AI Development. Academic Press.\n";
    document +=
      "3. Brown, M. (2024). Natural Language Processing: A Comprehensive Guide. MIT Press.\n";

    return document;
  }

  private static getChapterTitle(chapter: number): string {
    const titles = [
      "Introduction to Modern AI",
      "Machine Learning Fundamentals",
      "Deep Learning Architectures",
      "Natural Language Processing",
      "Computer Vision Applications",
      "AI Ethics and Responsibility",
      "Industry Applications",
      "Future Perspectives",
    ];
    return titles[chapter - 1] || `Advanced Topic ${chapter}`;
  }

  private static getSectionTitle(chapter: number, section: number): string {
    const sections = [
      "Historical Context",
      "Current Technologies",
      "Implementation Strategies",
      "Case Studies",
      "Future Developments",
    ];
    return sections[section - 1] || `Section ${section}`;
  }

  private static generateTechnicalParagraph(chapter: number): string {
    const technical = [
      "Technical implementation involves sophisticated neural network architectures, including convolutional layers, recurrent units, and attention mechanisms that enable complex pattern recognition and decision-making processes.",
      "The mathematical foundations rely on linear algebra, calculus, and probability theory, with optimization algorithms such as gradient descent and its variants playing crucial roles in model training and convergence.",
      "Computational requirements include high-performance GPUs, distributed computing frameworks, and efficient memory management systems to handle the massive datasets typical in modern AI applications.",
      "Performance metrics and evaluation methodologies are essential for assessing model accuracy, precision, recall, and other key indicators that determine the effectiveness of AI systems in real-world scenarios.",
    ];
    return technical[(chapter - 1) % technical.length];
  }

  private static generateCodeExample(chapter: number): string {
    return `\`\`\`python
# Example implementation for Chapter ${chapter}
import numpy as np
import tensorflow as tf

class AIModel:
    def __init__(self, input_size, hidden_size, output_size):
        self.model = tf.keras.Sequential([
            tf.keras.layers.Dense(hidden_size, activation='relu'),
            tf.keras.layers.Dropout(0.2),
            tf.keras.layers.Dense(output_size, activation='softmax')
        ])
    
    def train(self, X_train, y_train, epochs=100):
        self.model.compile(optimizer='adam', 
                          loss='sparse_categorical_crossentropy',
                          metrics=['accuracy'])
        return self.model.fit(X_train, y_train, epochs=epochs)
\`\`\``;
  }
}
