"use client";

import React, { useState } from "react";
import { FileText, Download, Clock, BookOpen, Target } from "lucide-react";

interface DocumentInfo {
  pageCount: number;
  wordCount: number;
  characterCount: number;
  estimatedReadingTime: number;
  translationChunks: number;
}

interface LargeDocumentHandlerProps {
  onTranslate: (useSampleDocument?: boolean) => void;
  documentInfo?: DocumentInfo;
  isTranslating: boolean;
  translationProgress?: number;
}

const LargeDocumentHandler: React.FC<LargeDocumentHandlerProps> = ({
  onTranslate,
  documentInfo,
  isTranslating,
  translationProgress = 0,
}) => {
  const [showSampleInfo, setShowSampleInfo] = useState(false);

  const sampleDocInfo = {
    title: "Artificial Intelligence: Transforming Our World",
    description:
      "Comprehensive 40-page technical document covering AI development, machine learning, and future perspectives",
    pageCount: 42,
    wordCount: 8500,
    sections: 8,
    chapters: [
      "Introduction to Modern AI",
      "Machine Learning Fundamentals",
      "Deep Learning Architectures",
      "Natural Language Processing",
      "Computer Vision Applications",
      "AI Ethics and Responsibility",
      "Industry Applications",
      "Future Perspectives",
    ],
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <BookOpen className="mr-2 h-5 w-5" />
          Xử lý tài liệu lớn (30-50 trang)
        </h2>
        <div className="text-sm text-gray-500">English → Español</div>
      </div>

      {/* Sample Document Option */}
      <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-2 flex items-center">
              <FileText className="mr-2 h-4 w-4" />
              Tài liệu mẫu để demo
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              {sampleDocInfo.description}
            </p>

            {showSampleInfo && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-xs">
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium text-blue-600">
                    {sampleDocInfo.pageCount}
                  </div>
                  <div className="text-gray-500">Trang</div>
                </div>
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium text-green-600">
                    {sampleDocInfo.wordCount.toLocaleString()}
                  </div>
                  <div className="text-gray-500">Từ</div>
                </div>
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium text-purple-600">
                    {sampleDocInfo.sections}
                  </div>
                  <div className="text-gray-500">Chương</div>
                </div>
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium text-orange-600">~12</div>
                  <div className="text-gray-500">Phút đọc</div>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowSampleInfo(!showSampleInfo)}
              className="text-sm text-blue-600 hover:text-blue-800 mb-3"
            >
              {showSampleInfo ? "Ẩn chi tiết" : "Xem chi tiết tài liệu"}
            </button>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={() => onTranslate(true)}
            disabled={isTranslating}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center text-sm"
          >
            {isTranslating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Đang dịch...
              </>
            ) : (
              <>
                <Target className="mr-2 h-4 w-4" />
                Dịch tài liệu mẫu
              </>
            )}
          </button>
        </div>
      </div>

      {/* Document Statistics */}
      {documentInfo && (
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Thông tin tài liệu</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center">
                <BookOpen className="h-4 w-4 text-blue-600 mr-2" />
                <div>
                  <div className="text-lg font-semibold text-blue-600">
                    {documentInfo.pageCount}
                  </div>
                  <div className="text-xs text-gray-600">Trang</div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center">
                <FileText className="h-4 w-4 text-green-600 mr-2" />
                <div>
                  <div className="text-lg font-semibold text-green-600">
                    {documentInfo.wordCount.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-600">Từ</div>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-purple-600 mr-2" />
                <div>
                  <div className="text-lg font-semibold text-purple-600">
                    {documentInfo.estimatedReadingTime}
                  </div>
                  <div className="text-xs text-gray-600">Phút đọc</div>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="flex items-center">
                <Target className="h-4 w-4 text-orange-600 mr-2" />
                <div>
                  <div className="text-lg font-semibold text-orange-600">
                    {documentInfo.translationChunks}
                  </div>
                  <div className="text-xs text-gray-600">Chunks</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center">
                <Download className="h-4 w-4 text-gray-600 mr-2" />
                <div>
                  <div className="text-lg font-semibold text-gray-600">
                    {Math.round(documentInfo.characterCount / 1024)}KB
                  </div>
                  <div className="text-xs text-gray-600">Kích thước</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Translation Progress */}
      {isTranslating && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Tiến trình dịch
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(translationProgress)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${translationProgress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Đang xử lý tài liệu bằng DeepL API...
          </p>
        </div>
      )}

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center p-4 border border-gray-200 rounded-lg">
          <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
            <BookOpen className="h-6 w-6 text-blue-600" />
          </div>
          <h4 className="font-medium text-gray-900 mb-1">Xử lý lớn</h4>
          <p className="text-xs text-gray-600">
            Hỗ trợ tài liệu 30-50 trang với DeepL API
          </p>
        </div>

        <div className="text-center p-4 border border-gray-200 rounded-lg">
          <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
            <Target className="h-6 w-6 text-green-600" />
          </div>
          <h4 className="font-medium text-gray-900 mb-1">Dịch chính xác</h4>
          <p className="text-xs text-gray-600">
            Chia nhỏ thành chunks để đảm bảo chất lượng
          </p>
        </div>

        <div className="text-center p-4 border border-gray-200 rounded-lg">
          <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
            <Download className="h-6 w-6 text-purple-600" />
          </div>
          <h4 className="font-medium text-gray-900 mb-1">Xuất Google Drive</h4>
          <p className="text-xs text-gray-600">
            Tự động lưu file PDF lên Google Drive
          </p>
        </div>
      </div>
    </div>
  );
};

export default LargeDocumentHandler;
