import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("NEXT_PUBLIC_GEMINI_API_KEY is not set");
}

const genAI = new GoogleGenerativeAI(API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { coverLetter, resume, jobDescription } = body;

    if (!coverLetter || coverLetter.trim().length < 50) {
      return NextResponse.json(
        { error: "Cover letter is required" },
        { status: 400 }
      );
    }

    const modelNames = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"];

    const analysisPrompt = `You are an expert career coach and hiring manager. Analyze this cover letter and provide:

1. **Word Count**: Count the words in the body (excluding header/contact info)
2. **Length Assessment**: Does it fit on ONE A4 page? (Should be 250-400 words)
3. **Strengths**: What makes this cover letter effective?
4. **Weaknesses**: What areas need improvement?
5. **Resume Dependency**: Is it just copying the resume or does it add unique value?
6. **Paragraph Count**: How many paragraphs? (Should be 3-4)
7. **Comparison with Best Practices**: How does it compare to top-tier cover letters?
8. **Persuasiveness Score**: Rate 1-10 how likely this would make a hiring manager want to interview this candidate
9. **Optimization Recommendations**: Specific suggestions to make it more compelling and concise

COVER LETTER:
${coverLetter}

${resume ? `RESUME (for context):\n${resume.substring(0, 1000)}` : ''}

${jobDescription ? `JOB DESCRIPTION (for context):\n${jobDescription.substring(0, 1000)}` : ''}

Provide a detailed analysis in markdown format.`;

    const optimizationPrompt = `You are an expert career coach and hiring manager. Optimize this cover letter to make it IRRESISTIBLE - the kind that makes a hiring manager think "I need to interview this person immediately!"

CRITICAL LENGTH REQUIREMENTS (MUST FOLLOW):
- **Word Count**: Body content MUST be 250-400 words (strict limit)
- **Paragraphs**: Exactly 3-4 concise paragraphs
- **Page Limit**: MUST fit on ONE A4 page when printed
- **If overwritten**: Aggressively trim to meet word count while keeping impact

CRITICAL CONTENT REQUIREMENTS:
1. **Make it compelling, not just informative** - Use storytelling, show passion, create emotional connection
2. **Avoid resume copy-paste** - Don't just list skills. Show HOW you've used them to create impact. Focus on unique fit, not resume repetition
3. **Be concise but powerful** - Every sentence must add value. Remove redundancy
4. **Create a "must-hire" feeling** - Use specific achievements, quantifiable results, and show genuine enthusiasm
5. **Strong structure**: 
   - Opening paragraph (50-80 words): Hook that shows you understand their needs
   - Middle paragraphs (150-250 words total): 1-2 paragraphs connecting your unique value
   - Closing paragraph (30-50 words): Memorable call-to-action

6. **Use active voice and power words** - "Led", "Delivered", "Transformed", "Achieved"
7. **Show, don't tell** - Instead of "I'm experienced", say "I've built 5 iOS apps with 100K+ downloads"
8. **Make it personal** - Show you researched the company and understand their challenges
9. **Focus on unique fit** - Explain WHY you're the right person, not just WHAT you've done

MARKDOWN FORMATTING REQUIREMENTS (CRITICAL):
- Use H1 (#) for the candidate's name at the top
- Format contact info cleanly with bold labels
- Use **bold** for:
  * Key metrics and numbers (e.g., **30% improvement**, **5 apps**, **100K+ downloads**)
  * Company names
  * Key achievements and results
  * Section headers if needed
- Use bullet points (-) for lists of achievements/metrics to make them scannable
- Use proper line breaks and spacing for readability
- Keep paragraphs concise (3-4 sentences max)
- Use horizontal rules (---) to separate sections if appropriate

IMPORTANT: Keep all contact information (name, address, phone, email, LinkedIn) and date EXACTLY as they appear. Only optimize the body content.

CURRENT COVER LETTER:
${coverLetter}

${resume ? `RESUME (for context - don't copy, but use to craft compelling stories):\n${resume.substring(0, 1500)}` : ''}

${jobDescription ? `JOB DESCRIPTION (tailor your letter to these specific needs):\n${jobDescription.substring(0, 1500)}` : ''}

Generate an optimized version that makes the reader think "This person should be hired!" Format it in clean, professional Markdown with bold highlighting for key metrics, proper header hierarchy, and bulleted lists for achievements. Output the complete cover letter with all formatting preserved.`;

    let analysisResult = null;
    let optimizedLetter = null;
    let lastError: any = null;

    // Get analysis
    for (const modelName of modelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(analysisPrompt);
        const response = await result.response;
        analysisResult = response.text();
        break;
      } catch (error: any) {
        console.error(`Analysis error with ${modelName}:`, error);
        lastError = error;
        continue;
      }
    }

    // Get optimized version
    for (const modelName of modelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(optimizationPrompt);
        const response = await result.response;
        optimizedLetter = response.text();
        break;
      } catch (error: any) {
        console.error(`Optimization error with ${modelName}:`, error);
        lastError = error;
        continue;
      }
    }

    if (!analysisResult && !optimizedLetter) {
      throw new Error(
        lastError?.message || "Failed to analyze and optimize cover letter"
      );
    }

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      optimizedLetter: optimizedLetter,
    });
  } catch (error: any) {
    console.error("Analysis API error:", error);
    return NextResponse.json(
      {
        error: error.message || "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}

