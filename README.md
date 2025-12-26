# Job Application Assistant

A comprehensive, AI-powered web application built with Next.js 14 that helps job seekers generate tailored, professional cover letters for job applications. The application uses Google Gemini AI to create personalized cover letters based on your resume and job descriptions.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [API Endpoints](#api-endpoints)
- [Core Utilities](#core-utilities)
- [Configuration](#configuration)
- [Features in Detail](#features-in-detail)
- [Development](#development)
- [Troubleshooting](#troubleshooting)

## ✨ Features

### Core Functionality
- **📝 Resume Management**: 
  - Upload PDF resumes with automatic text extraction
  - Manual resume text input with auto-save to localStorage
  - Resume text editing after PDF upload
  - Persistent storage across browser sessions

- **🔗 Job Description Scraping**: 
  - Automatic extraction of job descriptions from URLs
  - Fallback to manual job description input if scraping fails
  - Support for various job posting websites

- **🤖 AI-Powered Generation**: 
  - Uses Google Gemini AI (multiple model fallback: gemini-2.5-flash, gemini-2.5-pro, gemini-2.0-flash)
  - Generates tailored cover letters (250-400 words)
  - Ensures A4 page compatibility
  - Professional formatting with proper structure

- **📊 Analysis & Optimization**: 
  - Detailed analysis of generated cover letters
  - Word count tracking with visual indicators
  - Optimization suggestions
  - Side-by-side comparison of original vs optimized versions
  - Markdown-formatted optimized output with bold highlighting

- **💾 Export & Sharing**: 
  - Download cover letters as Markdown (.md) files
  - Copy to clipboard functionality
  - Clean, professional formatting

- **👤 User Information Management**: 
  - Editable contact information (name, address, phone, email, LinkedIn)
  - Company name customization for greeting
  - Auto-saved to localStorage
  - Automatically included in cover letters

- **🎨 Modern UI/UX**: 
  - Beautiful dark mode interface with gradient backgrounds
  - Responsive design (mobile and desktop)
  - Real-time word count indicators
  - Loading states and progress indicators
  - Error handling with user-friendly messages
  - View mode toggles (Original, Optimized, Analysis)

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14.2.5 (App Router)
- **Language**: TypeScript 5.5.4
- **Styling**: Tailwind CSS 3.4.7
- **Icons**: Lucide React 0.427.0
- **React**: 18.2.0

### Backend/API
- **AI Integration**: Google Generative AI (@google/generative-ai 0.21.0)
- **Web Scraping**: 
  - Cheerio 1.0.0 (HTML parsing)
  - Axios 1.7.7 (HTTP requests)
- **PDF Processing**: pdf-parse 2.4.5

### Development Tools
- **Linting**: ESLint with Next.js config
- **Build Tool**: Next.js built-in bundler
- **CSS Processing**: PostCSS with Autoprefixer

## 📁 Project Structure

```
coverLetter/
├── app/
│   ├── api/
│   │   ├── generate/
│   │   │   └── route.ts              # Main cover letter generation endpoint
│   │   ├── analyze-cover-letter/
│   │   │   └── route.ts              # Cover letter analysis & optimization endpoint
│   │   └── parse-pdf/
│   │       └── route.ts              # PDF parsing endpoint
│   ├── globals.css                    # Global styles and Tailwind directives
│   ├── layout.tsx                     # Root layout with metadata
│   └── page.tsx                       # Main application page (client component)
├── utils/
│   ├── gemini.ts                      # Gemini AI integration and cover letter generation
│   └── scraper.ts                     # Web scraping utilities for job postings
├── package.json                       # Dependencies and scripts
├── tsconfig.json                      # TypeScript configuration
├── tailwind.config.ts                 # Tailwind CSS configuration
├── next.config.js                     # Next.js configuration
├── postcss.config.mjs                 # PostCSS configuration
└── README.md                          # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Step-by-Step Setup

1. **Clone or navigate to the project directory:**
   ```bash
   cd coverLetter
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   Replace `your_gemini_api_key_here` with your actual Gemini API key.

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

## 📖 Usage Guide

### Basic Workflow

1. **Add Your Resume:**
   - **Option A (PDF)**: Click "PDF" tab → Choose PDF Resume → Upload your PDF
   - **Option B (Paste)**: Click "Paste" tab → Paste your resume text
   - Resume is automatically saved to browser localStorage

2. **Add Job Information:**
   - **Option A**: Enter a job posting URL in "Job Posting URL" field
   - **Option B**: Paste the job description manually in "Job Description" field
   - If URL scraping fails, the app will prompt you to use manual input

3. **Enter Your Contact Information:**
   - Fill in your name, address, phone, email, LinkedIn, and company name
   - This information is automatically included in your cover letter
   - Saved to localStorage for future use

4. **Generate Cover Letter:**
   - Click "Generate Cover Letter" button
   - Wait for the AI to process (shows loading stages)
   - Your cover letter will appear in the right panel

5. **Review & Optimize:**
   - Check the word count indicator (green = optimal 250-400 words)
   - Click "Analyze & Optimize" for detailed feedback
   - View analysis, original, or optimized versions using tabs
   - Use "Use This Version" to replace with optimized version

6. **Export:**
   - Click "Copy" to copy to clipboard
   - Click "Download .md" to save as Markdown file

### Advanced Features

#### Word Count Tracking
- Real-time word count of cover letter body (excluding header/footer)
- Color-coded indicators:
  - 🟢 Green: Optimal (250-400 words, fits A4 page)
  - 🟡 Yellow: Too short (< 250 words)
  - 🔴 Red: Too long (> 400 words)

#### Analysis & Optimization
The analysis feature provides:
- Word count assessment
- Length evaluation (A4 page fit)
- Strengths and weaknesses
- Resume dependency check
- Paragraph count analysis
- Comparison with best practices
- Persuasiveness score (1-10)
- Specific optimization recommendations

The optimized version:
- Maintains 250-400 word limit
- Uses markdown formatting with bold highlights
- Emphasizes key metrics and achievements
- Improves structure and flow
- Enhances persuasiveness

## 🔌 API Endpoints

### POST `/api/generate`

Generates a cover letter based on resume and job description.

**Request Body:**
```json
{
  "jobUrl": "https://example.com/job-posting",
  "resume": "Your resume text...",
  "jobDescription": "Job description text...",
  "userInfo": {
    "name": "John Doe",
    "address": "123 Main St, City, State",
    "phone": "+1 234 567 8900",
    "email": "john@example.com",
    "linkedin": "https://linkedin.com/in/johndoe",
    "companyName": "Hiring Team"
  }
}
```

**Response (Success):**
```json
{
  "success": true,
  "coverLetter": "Generated cover letter text..."
}
```

**Response (Error):**
```json
{
  "error": "Error message",
  "requiresManualInput": true  // Only if scraping failed
}
```

**Features:**
- Automatically scrapes job URL if provided
- Falls back to manual job description if scraping fails
- Validates resume length (minimum 50 characters)
- Uses multiple Gemini models with fallback

### POST `/api/analyze-cover-letter`

Analyzes and optimizes a generated cover letter.

**Request Body:**
```json
{
  "coverLetter": "Cover letter text...",
  "resume": "Resume text...",
  "jobDescription": "Job description text..."
}
```

**Response (Success):**
```json
{
  "success": true,
  "analysis": "Detailed analysis in markdown format...",
  "optimizedLetter": "Optimized cover letter in markdown..."
}
```

**Response (Error):**
```json
{
  "error": "Error message"
}
```

**Features:**
- Provides comprehensive analysis
- Generates optimized version with markdown formatting
- Tries multiple Gemini models for reliability

### POST `/api/parse-pdf`

Extracts text content from uploaded PDF files.

**Request:**
- FormData with `file` field containing PDF file

**Response (Success):**
```json
{
  "success": true,
  "text": "Extracted text from PDF...",
  "pages": 2
}
```

**Response (Error):**
```json
{
  "error": "Error message"
}
```

**Features:**
- Validates PDF file type
- Extracts text using pdf-parse
- Validates minimum text length (50 characters)

## 🔧 Core Utilities

### `utils/gemini.ts`

**Function: `generateCoverLetter(resume, jobDescription, userInfo?)`**

Generates a cover letter using Google Gemini AI.

**Parameters:**
- `resume` (string): User's resume text
- `jobDescription` (string): Job description text
- `userInfo` (optional object): User contact information

**Returns:** Promise<string> - Generated cover letter

**Features:**
- Uses multiple Gemini models with automatic fallback
- Enforces 250-400 word limit
- Formats with proper structure (header, body, signature)
- Includes user contact information
- Generates current date automatically

**System Prompt:**
- Focuses on unique fit, not resume repetition
- Requires 3-4 concise paragraphs
- Professional, confident, enthusiastic tone
- Markdown formatting

### `utils/scraper.ts`

**Function: `scrapeJobPosting(url)`**

Scrapes job posting URLs to extract job descriptions.

**Parameters:**
- `url` (string): Job posting URL

**Returns:** Promise<ScrapeResult>

**ScrapeResult Interface:**
```typescript
{
  success: boolean;
  content: string;
  error?: string;
}
```

**Features:**
- Removes scripts, styles, nav, footer, header
- Cleans whitespace and formatting
- 10-second timeout
- User-Agent header for compatibility
- Error handling for CORS, timeouts, and access denied

**Error Handling:**
- 403 Forbidden: Suggests manual input
- Timeout: Suggests retry or manual input
- Other errors: Provides descriptive error message

## ⚙️ Configuration

### Environment Variables

**`.env.local`** (required):
```env
NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
```

### TypeScript Configuration

- Target: ES2017
- Strict mode enabled
- Path aliases: `@/*` maps to root directory
- JSX: preserve (Next.js handles compilation)

### Tailwind Configuration

- Content paths: `./app/**/*.{js,ts,jsx,tsx,mdx}`
- Dark mode: class-based
- Custom colors: background, foreground CSS variables

### Next.js Configuration

- Default Next.js 14 configuration
- App Router enabled
- TypeScript support

## 🎯 Features in Detail

### Resume Management

**PDF Upload:**
- Drag-and-drop or click to upload
- Automatic text extraction
- Editable extracted text
- File name display
- Loading states during parsing

**Manual Input:**
- Large text area for pasting
- Character count display
- Auto-save to localStorage
- Persistent across sessions

### Job Description Handling

**URL Scraping:**
- Automatic content extraction
- Removes navigation and ads
- Clean text output
- Graceful fallback on failure

**Manual Input:**
- Always available as fallback
- Large text area
- Can be used alongside or instead of URL

### Cover Letter Generation

**AI Generation:**
- Multiple model fallback for reliability
- 250-400 word limit enforcement
- Professional structure:
  - Header with contact info
  - Date
  - Company greeting
  - 3-4 paragraph body
  - Professional closing
- Personalized with user information

**Quality Assurance:**
- Word count validation
- A4 page compatibility
- Professional tone
- Unique content (not resume copy)

### Analysis & Optimization

**Analysis Provides:**
1. Word count and length assessment
2. A4 page fit evaluation
3. Strengths identification
4. Weaknesses identification
5. Resume dependency check
6. Paragraph structure analysis
7. Best practices comparison
8. Persuasiveness score (1-10)
9. Specific recommendations

**Optimization Features:**
- Maintains word count limits
- Markdown formatting with bold highlights
- Improved structure and flow
- Enhanced metrics presentation
- Better storytelling
- Stronger call-to-action

### User Interface

**Design:**
- Dark mode with gradient backgrounds
- Slate color scheme (slate-800, slate-900)
- Yellow/Orange accent colors
- Glassmorphism effects (backdrop-blur)
- Smooth transitions and animations

**Responsive:**
- Mobile-friendly layout
- Grid system adapts to screen size
- Touch-friendly buttons
- Readable text sizes

**User Experience:**
- Loading states with stage indicators
- Error messages with helpful suggestions
- Success indicators
- Copy confirmation
- View mode toggles
- Word count badges

## 💻 Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Code Structure

**Client Components:**
- `app/page.tsx`: Main application UI with all state management

**Server Components:**
- `app/layout.tsx`: Root layout with metadata

**API Routes:**
- All API routes are server-side only
- Handle file uploads, AI generation, and web scraping
- Return JSON responses

**Utilities:**
- Pure functions for AI and scraping
- Reusable across different contexts
- Error handling built-in

### State Management

**Local State (React Hooks):**
- `useState` for form inputs and UI state
- `useEffect` for localStorage persistence
- `useRef` for file input references

**LocalStorage:**
- Resume text
- User information
- Persists across sessions

### Error Handling

**Client-Side:**
- Try-catch blocks around async operations
- User-friendly error messages
- Fallback options (manual input)
- Visual error indicators

**Server-Side:**
- API route error handling
- HTTP status codes
- Descriptive error messages
- Model fallback strategies

## 🐛 Troubleshooting

### Common Issues

**1. "NEXT_PUBLIC_GEMINI_API_KEY is not set"**
- **Solution**: Create `.env.local` file with your API key
- Ensure the file is in the root directory
- Restart the development server after adding

**2. "Failed to scrape job posting"**
- **Solution**: Use manual job description input
- Some websites block scraping (CORS, bot protection)
- This is expected behavior - manual input works fine

**3. "Failed to parse PDF"**
- **Solution**: Try a different PDF file
- Ensure PDF contains selectable text (not scanned images)
- Use manual paste option as alternative

**4. "All models failed"**
- **Solution**: Check your API key is valid
- Verify you have access to Gemini models
- Check API quota/limits
- Ensure internet connection is stable

**5. Cover letter too long/short**
- **Solution**: Use "Analyze & Optimize" feature
- The optimized version enforces word limits
- Original generation may occasionally exceed limits

**6. localStorage not persisting**
- **Solution**: Check browser settings
- Ensure cookies/localStorage are enabled
- Try different browser if issue persists

### Performance Tips

- Resume and user info are cached in localStorage
- PDF parsing happens server-side for security
- Web scraping has 10-second timeout
- AI generation uses fastest available model first

### Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- Clipboard API for copy functionality
- File API for PDF upload

## 📝 Notes

- Resume and user information are stored locally in browser localStorage
- No data is sent to external servers except Google Gemini API
- PDF files are processed server-side and not stored
- Job URLs are scraped server-side to avoid CORS issues
- Cover letters are generated fresh each time (not cached)
- Word count is calculated on body content only (excludes header/footer)

## 🔒 Privacy & Security

- All API keys should be kept secure
- Resume and user data stored only in browser localStorage
- PDF files processed server-side but not stored
- No user data is logged or tracked
- API calls made server-side to protect API keys

## 📄 License

This project is private and for personal use.

## 🤝 Contributing

This is a personal project. For suggestions or improvements, please create an issue or contact the maintainer.

---

**Built with ❤️ using Next.js, TypeScript, and Google Gemini AI**
