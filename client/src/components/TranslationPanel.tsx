"use client";

import React, { useState } from "react";
import { Languages, RefreshCw } from "lucide-react";

interface Language {
  code: string;
  name: string;
}

interface TranslationPanelProps {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  onLanguageChange: (source: string, target: string) => void;
  onTranslate: () => void;
  isTranslating: boolean;
  languages: Language[];
}

const TranslationPanel: React.FC<TranslationPanelProps> = ({
  originalText,
  translatedText,
  sourceLanguage,
  targetLanguage,
  onLanguageChange,
  onTranslate,
  isTranslating,
  languages,
}) => {
  const [localSource, setLocalSource] = useState(sourceLanguage);
  const [localTarget, setLocalTarget] = useState(targetLanguage);

  const handleLanguageChange = () => {
    onLanguageChange(localSource, localTarget);
  };

  const swapLanguages = () => {
    const newSource = localTarget;
    const newTarget = localSource;
    setLocalSource(newSource);
    setLocalTarget(newTarget);
    onLanguageChange(newSource, newTarget);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Languages className="mr-2 h-5 w-5" />
          Dịch tài liệu
        </h2>

        <div className="flex items-center space-x-4">
          <select
            value={localSource}
            onChange={(e) => setLocalSource(e.target.value)}
            className="text-gray-600 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>

          <button
            onClick={swapLanguages}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
            title="Hoán đổi ngôn ngữ"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <select
            value={localTarget}
            onChange={(e) => setLocalTarget(e.target.value)}
            className="text-gray-600 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              handleLanguageChange();
              onTranslate();
            }}
            disabled={isTranslating || !originalText}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
          >
            {isTranslating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Đang dịch...
              </>
            ) : (
              "Dịch"
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Văn bản gốc (
            {languages.find((l) => l.code === sourceLanguage)?.name})
          </h3>
          <div className="h-96 p-4 border border-gray-300 rounded-md bg-gray-50 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-800">
              {originalText || "Chưa có nội dung..."}
            </pre>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Bản dịch ({languages.find((l) => l.code === targetLanguage)?.name})
          </h3>
          <div className="h-96 p-4 border border-gray-300 rounded-md bg-white overflow-y-auto">
            {isTranslating ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-gray-800">
                {translatedText || "Bản dịch sẽ hiển thị tại đây..."}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranslationPanel;
