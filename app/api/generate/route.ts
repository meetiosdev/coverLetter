import { NextRequest, NextResponse } from "next/server";
import { scrapeJobPosting } from "@/utils/scraper";
import { generateCoverLetter } from "@/utils/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobUrl, resume, jobDescription, userInfo } = body;

    // Validate inputs
    if (!resume || resume.trim().length < 50) {
      return NextResponse.json(
        { error: "Resume is required and must be at least 50 characters" },
        { status: 400 }
      );
    }

    let finalJobDescription = jobDescription;

    // If job URL is provided, scrape it
    if (jobUrl && jobUrl.trim()) {
      const scrapeResult = await scrapeJobPosting(jobUrl.trim());

      if (!scrapeResult.success) {
        // If scraping failed, check if user provided manual description
        if (!jobDescription || jobDescription.trim().length < 50) {
          return NextResponse.json(
            {
              error: scrapeResult.error || "Failed to scrape job posting",
              requiresManualInput: true,
            },
            { status: 400 }
          );
        }
        // Use manual description if scraping failed
        finalJobDescription = jobDescription;
      } else {
        // Use scraped content
        finalJobDescription = scrapeResult.content;
      }
    } else if (!jobDescription || jobDescription.trim().length < 50) {
      return NextResponse.json(
        { error: "Either job URL or job description is required" },
        { status: 400 }
      );
    }

    // Generate cover letter with user info
    const coverLetter = await generateCoverLetter(resume, finalJobDescription, userInfo);

    return NextResponse.json({
      success: true,
      coverLetter,
    });
  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json(
      {
        error: error.message || "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}

