import { NextRequest, NextResponse } from "next/server";
// @ts-ignore - pdf-parse is a CommonJS module
import pdfParse from "pdf-parse";

export async function POST(request: NextRequest) {
  try {
    
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "File must be a PDF" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const data = await pdfParse(buffer);
    const text = data.text.trim();

    if (!text || text.length < 50) {
      return NextResponse.json(
        { error: "Could not extract sufficient text from PDF" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      text,
      pages: data.numpages,
    });
  } catch (error: any) {
    console.error("PDF parsing error:", error);
    return NextResponse.json(
      {
        error: `Failed to parse PDF: ${error.message}`,
      },
      { status: 500 }
    );
  }
}

