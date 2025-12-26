import * as cheerio from "cheerio";
import axios from "axios";

export interface ScrapeResult {
  success: boolean;
  content: string;
  error?: string;
}

/**
 * Scrapes a job posting URL and extracts clean text content
 * Removes script, style, nav, and footer tags
 */
export async function scrapeJobPosting(url: string): Promise<ScrapeResult> {
  try {
    // Fetch the HTML content
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
      timeout: 10000, // 10 second timeout
    });

    // Parse HTML with Cheerio
    const $ = cheerio.load(response.data);

    // Remove unwanted elements
    $("script").remove();
    $("style").remove();
    $("nav").remove();
    $("footer").remove();
    $("header").remove(); // Also remove header for cleaner content

    // Extract text from body
    const bodyText = $("body").text();

    // Clean up the text: remove extra whitespace and newlines
    const cleanedText = bodyText
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim();

    if (!cleanedText || cleanedText.length < 100) {
      return {
        success: false,
        content: "",
        error: "Could not extract sufficient content from the URL. The page might be blocked or require JavaScript.",
      };
    }

    return {
      success: true,
      content: cleanedText,
    };
  } catch (error: any) {
    console.error("Scraping error:", error);
    return {
      success: false,
      content: "",
      error:
        error.response?.status === 403
          ? "Access denied. The website blocked our request. Please paste the job description manually."
          : error.code === "ECONNABORTED"
          ? "Request timed out. Please try again or paste the job description manually."
          : `Failed to scrape URL: ${error.message}. Please paste the job description manually.`,
    };
  }
}

