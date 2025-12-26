import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("NEXT_PUBLIC_GEMINI_API_KEY is not set");
}

const genAI = new GoogleGenerativeAI(API_KEY);

const SYSTEM_PROMPT = `You are an expert career coach. Write a persuasive cover letter connecting the user's resume experience to the specific requirements found in the job description. 

CRITICAL REQUIREMENTS:
- **Length**: MUST be 250-400 words (3-4 concise paragraphs) - fit on ONE A4 page
- **Format**: Output in Markdown format
- **Focus**: Show unique fit for the role WITHOUT repeating resume content
- **Structure**: 
  * Opening paragraph: Hook showing you understand their needs (50-80 words)
  * Middle paragraphs: 1-2 paragraphs connecting your unique value (150-250 words total)
  * Closing: Strong call-to-action (30-50 words)
- **Tone**: Professional, confident, and enthusiastic
- **Content**: Reference specific experiences but DON'T copy-paste from resume - show insights and connections
- DO NOT include placeholders like [Your Name], [Date], etc. - use the actual information provided

The cover letter should make the reader think "This person understands our needs and brings unique value" - not just "This person has these skills from their resume".`;

export async function generateCoverLetter(
  resume: string,
  jobDescription: string,
  userInfo?: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    linkedin?: string;
    companyName?: string;
  }
): Promise<string> {
  // Use available Gemini 2.5 models - tested and working
  const modelNames = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"];
  
  // Get current date in format: Month Day, Year (e.g., January 15, 2025)
  const currentDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Build user info section
  const userInfoText = userInfo ? `
USER CONTACT INFORMATION:
- Name: ${userInfo.name || 'Not provided'}
- Address: ${userInfo.address || 'Not provided'}
- Phone: ${userInfo.phone || 'Not provided'}
- Email: ${userInfo.email || 'Not provided'}
- LinkedIn/Portfolio: ${userInfo.linkedin || 'Not provided'}
- Current Date: ${currentDate}
- Company Name: ${userInfo.companyName || 'Hiring Team'}
` : '';

  const prompt = `${SYSTEM_PROMPT}

${userInfoText}
RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

IMPORTANT: Format the cover letter EXACTLY as follows (use actual values, not placeholders):

${userInfo?.name || '[Your Name]'}
${userInfo?.address || '[Your Address]'}
${userInfo?.phone || '[Your Phone Number]'}
${userInfo?.email || '[Your Email]'}
${userInfo?.linkedin || '[Your LinkedIn/Portfolio Link]'}

${currentDate}

${userInfo?.companyName || 'Hiring Team'}
[Company Name from job description]

[Cover letter body - MUST be 250-400 words total, 3-4 concise paragraphs that fit on ONE A4 page]

Sincerely,
${userInfo?.name || '[Your Name]'}

CRITICAL: The cover letter body MUST be:
- 250-400 words total (strict limit)
- 3-4 concise paragraphs
- Fit on ONE A4 page when printed
- Focus on unique fit, NOT resume repetition
- Show insights and connections, not just list skills

Generate a complete, ready-to-use cover letter with the exact format above. Use the actual contact information provided, not placeholders.`;

  let lastError: any = null;

  // Try each model until one works
  for (const modelName of modelNames) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return text;
    } catch (error: any) {
      console.error(`Gemini API error with ${modelName}:`, error);
      lastError = error;
      // Continue to next model
      continue;
    }
  }

  // If all models failed, throw the last error
  throw new Error(
    `Failed to generate cover letter: ${lastError?.message || "All models failed. Please check your API key and model availability."}`
  );
}

