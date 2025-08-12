import { NextRequest, NextResponse } from "next/server";
import { GoogleDriveService } from "@/lib/cloud-storage";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const fileName = formData.get("fileName") as string;
    const accessToken = formData.get("accessToken") as string;

    if (!file || !fileName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if we have a real access token for Google Drive
    const hasRealToken =
      accessToken &&
      accessToken !== "mock_token" &&
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_ID !== "your_google_client_id";

    if (hasRealToken) {
      // Real Google Drive upload
      try {
        console.log("Attempting real Google Drive upload...");
        console.log("Original file size:", file.size, "bytes");

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        console.log("Buffer size:", buffer.length, "bytes");

        const driveService = new GoogleDriveService(accessToken);
        const fileId = await driveService.uploadFile(
          fileName,
          buffer,
          file.type || "application/pdf"
        );

        console.log("Successfully uploaded to Google Drive:", fileId);
        return NextResponse.json({
          success: true,
          fileId,
          message: "File uploaded successfully to Google Drive",
          isDemo: false,
          fileSize: buffer.length,
        });
      } catch (error: unknown) {
        const err = error as Error;
        console.error("Error uploading to Google Drive:", err.message);

        // Return specific error for API not enabled
        if (
          err.message.includes("has not been used") ||
          err.message.includes("is disabled")
        ) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Google Drive API chưa được kích hoạt. Vui lòng kích hoạt Google Drive API trong Google Cloud Console.",
              isDemo: false,
              needsApiEnabled: true,
            },
            { status: 403 }
          );
        }

        // Fall through to mock response for other errors
        console.log("Falling back to demo mode due to error");
      }
    }

    // Mock Google Drive upload for demo
    const mockFileId = `demo_file_${Date.now()}`;
    const fileSizeKB = Math.round(file.size / 1024);

    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    return NextResponse.json({
      success: true,
      fileId: mockFileId,
      message: `📁 Demo: File uploaded to Google Drive\n📄 ${fileName}\n💾 Size: ${fileSizeKB}KB\n🔗 File ID: ${mockFileId}`,
      isDemo: true,
      fileDetails: {
        name: fileName,
        size: fileSizeKB,
        type: file.type,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error in upload process:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
