"use client";

import { useState, useEffect, useRef } from "react";
import { Sparkles, Download, Loader2, AlertCircle, FileText, Upload, CheckCircle2, Clipboard, Copy, Check, Zap, TrendingUp } from "lucide-react";

export default function Home() {
  const [resume, setResume] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const [pdfFileName, setPdfFileName] = useState("");
  const [parsingPdf, setParsingPdf] = useState(false);
  const [resumeInputMode, setResumeInputMode] = useState<"pdf" | "paste">("pdf");
  const [copied, setCopied] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState("");
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [optimizedLetter, setOptimizedLetter] = useState("");
  const [originalLetter, setOriginalLetter] = useState("");
  const [viewMode, setViewMode] = useState<"original" | "optimized" | "analysis">("original");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // User info state
  const [userInfo, setUserInfo] = useState({
    name: "Swarajmeet Singh",
    address: "Jalandhar, Punjab, India",
    phone: "+91 98 785 68 733",
    email: "meetheiosdeveloper@gmail.com",
    linkedin: "http://bio.link/meetiosdev",
    companyName: "Hiring Team",
  });

  // Load resume and user info from localStorage on mount
  useEffect(() => {
    const savedResume = localStorage.getItem("resume");
    if (savedResume) {
      setResume(savedResume);
    }
    
    const savedUserInfo = localStorage.getItem("userInfo");
    if (savedUserInfo) {
      try {
        setUserInfo(JSON.parse(savedUserInfo));
      } catch (e) {
        // Use defaults if parsing fails
      }
    }
  }, []);

  // Save resume to localStorage whenever it changes
  useEffect(() => {
    if (resume) {
      localStorage.setItem("resume", resume);
    }
  }, [resume]);

  // Save user info to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
  }, [userInfo]);

  // Handle PDF file upload and parsing
  const handlePdfUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }

    setParsingPdf(true);
    setError("");
    setPdfFileName(file.name);

    try {
      // Use server-side API route for PDF parsing
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-pdf", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to parse PDF. Please try another file or paste manually.");
        setParsingPdf(false);
        return;
      }

      if (data.text && data.text.length >= 50) {
        setResume(data.text);
        setParsingPdf(false);
      } else {
        setError("Could not extract sufficient text from PDF. Please try another file or paste manually.");
        setParsingPdf(false);
      }
    } catch (err: any) {
      console.error("PDF parsing error:", err);
      setError(`Failed to parse PDF: ${err.message}. Please try another file or paste manually.`);
      setParsingPdf(false);
    }
  };

  const handleGenerate = async () => {
    if (!resume.trim() || resume.trim().length < 50) {
      setError("Please enter your resume (at least 50 characters)");
      return;
    }

    if (!jobUrl.trim() && !jobDescription.trim()) {
      setError("Please enter either a job URL or paste the job description");
      return;
    }

    setError("");
    setLoading(true);
    setLoadingStage("Scraping page...");
    setCoverLetter("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobUrl: jobUrl.trim(),
          resume: resume.trim(),
          jobDescription: jobDescription.trim(),
          userInfo: userInfo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.requiresManualInput) {
          setError(data.error);
          setShowManualInput(true);
        } else {
          setError(data.error || "Failed to generate cover letter");
        }
        return;
      }

      setLoadingStage("Thinking...");
      setCoverLetter(data.coverLetter);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
      setLoadingStage("");
    }
  };

  const handleDownload = () => {
    if (!coverLetter) return;

    const date = new Date().toISOString().split("T")[0];
    const filename = `Cover_Letter_${date}.md`;

    const blob = new Blob([coverLetter], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!coverLetter) return;

    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = coverLetter;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (fallbackErr) {
        console.error("Fallback copy failed:", fallbackErr);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleAnalyzeAndOptimize = async () => {
    if (!coverLetter || coverLetter.trim().length < 50) {
      setError("Please generate a cover letter first");
      return;
    }

    setAnalyzing(true);
    setError("");
    setAnalysis("");
    setOptimizedLetter("");
    setShowAnalysis(false);
    setOriginalLetter(coverLetter); // Save original version

    try {
      const response = await fetch("/api/analyze-cover-letter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coverLetter: coverLetter,
          resume: resume,
          jobDescription: jobDescription || "Not provided",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to analyze cover letter");
        return;
      }

      setAnalysis(data.analysis || "");
      setOptimizedLetter(data.optimizedLetter || "");
      setShowAnalysis(true);
      setViewMode("analysis");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUseOptimized = () => {
    if (optimizedLetter) {
      setCoverLetter(optimizedLetter);
      setShowAnalysis(false);
      setAnalysis("");
      setOptimizedLetter("");
      setOriginalLetter("");
      setViewMode("original");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-yellow-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Job Application Assistant
            </h1>
          </div>
          <p className="text-slate-400 text-lg">
            Generate tailored cover letters for any job posting
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Inputs */}
          <div className="space-y-6">
            {/* Resume Input */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-semibold text-slate-300">
                  Your Resume
                </label>
                {/* Toggle between PDF and Paste */}
                <div className="flex gap-2 bg-slate-900/50 rounded-lg p-1">
                  <button
                    onClick={() => setResumeInputMode("pdf")}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                      resumeInputMode === "pdf"
                        ? "bg-yellow-400 text-slate-900"
                        : "text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    PDF
                  </button>
                  <button
                    onClick={() => setResumeInputMode("paste")}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                      resumeInputMode === "paste"
                        ? "bg-yellow-400 text-slate-900"
                        : "text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    Paste
                  </button>
                </div>
              </div>

              {/* PDF Upload Mode */}
              {resumeInputMode === "pdf" && (
                <>
                  <div className="mb-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <label
                      htmlFor="pdf-upload"
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-slate-900/50 border-2 border-dashed border-slate-600 rounded-lg cursor-pointer hover:border-yellow-400 hover:bg-slate-900/70 transition-colors"
                    >
                      {parsingPdf ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />
                          <span className="text-slate-300">Parsing PDF...</span>
                        </>
                      ) : pdfFileName ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                          <span className="text-slate-300">{pdfFileName}</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-slate-400" />
                          <span className="text-slate-300">Choose PDF Resume</span>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Resume Preview/Edit after PDF upload */}
                  {resume && (
                    <div className="mt-4">
                      <label className="block text-xs font-semibold mb-2 text-slate-400">
                        Extracted Resume Text (you can edit if needed)
                      </label>
                      <textarea
                        value={resume}
                        onChange={(e) => setResume(e.target.value)}
                        placeholder="Resume text will appear here after PDF upload..."
                        className="w-full h-48 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent resize-none text-sm"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        {resume.length} characters (saved to browser)
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* Paste Mode */}
              {resumeInputMode === "paste" && (
                <div>
                  <textarea
                    value={resume}
                    onChange={(e) => setResume(e.target.value)}
                    placeholder="Paste your resume text here... (Saved automatically)"
                    className="w-full h-64 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent resize-none text-sm"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    {resume.length} characters (saved to browser)
                  </p>
                </div>
              )}
            </div>

            {/* Job URL Input */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Job Posting URL
              </label>
              <input
                type="url"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://example.com/job-posting"
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
              />
              <p className="text-xs text-slate-500 mt-2">
                Or paste the job description manually below
              </p>
            </div>

            {/* Manual Job Description Input */}
            {(showManualInput || !jobUrl) && (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
                <label className="block text-sm font-semibold mb-2 text-slate-300">
                  Job Description (Manual Input)
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here if URL scraping fails..."
                  className="w-full h-32 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent resize-none"
                />
              </div>
            )}

            {/* User Info Section */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <label className="block text-sm font-semibold mb-3 text-slate-300">
                Your Contact Information
              </label>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={userInfo.name}
                      onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={userInfo.phone}
                      onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })}
                      placeholder="Phone Number"
                      className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={userInfo.address}
                  onChange={(e) => setUserInfo({ ...userInfo, address: e.target.value })}
                  placeholder="Address"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
                    placeholder="Email"
                    className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                  />
                  <input
                    type="text"
                    value={userInfo.linkedin}
                    onChange={(e) => setUserInfo({ ...userInfo, linkedin: e.target.value })}
                    placeholder="LinkedIn/Portfolio"
                    className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                  />
                </div>
                <input
                  type="text"
                  value={userInfo.companyName}
                  onChange={(e) => setUserInfo({ ...userInfo, companyName: e.target.value })}
                  placeholder="Company Name (for greeting)"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                This information will be automatically included in your cover letter
              </p>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-slate-900 font-bold py-4 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{loadingStage || "Generating..."}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Cover Letter</span>
                </>
              )}
            </button>

            {/* Error Display */}
            {error && (
              <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-400 font-semibold">Error</p>
                  <p className="text-red-300 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Output */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <label className="block text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Generated Cover Letter
                  </label>
                  {coverLetter && (() => {
                    // Count words in body only (exclude header/contact info and signature)
                    const lines = coverLetter.split('\n');
                    // Find where the body starts (after date and greeting)
                    let bodyStart = 0;
                    for (let i = 0; i < lines.length; i++) {
                      if (lines[i].includes('Dear') || lines[i].includes('Hiring')) {
                        bodyStart = i;
                        break;
                      }
                    }
                    // Find where body ends (before "Sincerely" or signature)
                    let bodyEnd = lines.length;
                    for (let i = lines.length - 1; i >= 0; i--) {
                      if (lines[i].includes('Sincerely') || lines[i].trim().match(/^[A-Z][a-z]+ [A-Z][a-z]+$/)) {
                        bodyEnd = i;
                        break;
                      }
                    }
                    const bodyText = lines.slice(bodyStart, bodyEnd).join(' ');
                    const wordCount = bodyText.trim().split(/\s+/).filter(w => w.length > 0 && !w.match(/^[A-Z][a-z]+, \d{4}$/)).length;
                    const isOptimal = wordCount >= 250 && wordCount <= 400;
                    return (
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        isOptimal 
                          ? 'bg-green-900/30 text-green-400 border border-green-700' 
                          : wordCount < 250
                          ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                          : 'bg-red-900/30 text-red-400 border border-red-700'
                      }`} title="Target: 250-400 words for A4 page">
                        {wordCount} words {isOptimal ? '✓ A4' : wordCount < 250 ? '(short)' : '(long)'}
                      </span>
                    );
                  })()}
                </div>
                {coverLetter && (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={handleAnalyzeAndOptimize}
                      disabled={analyzing}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {analyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          Analyze & Optimize
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm font-medium"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Download className="w-4 h-4" />
                      Download .md
                    </button>
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-auto">
                {showAnalysis && (analysis || optimizedLetter) ? (
                  <div className="space-y-4">
                    {/* View Mode Toggle */}
                    <div className="flex gap-2 bg-slate-900/50 rounded-lg p-1">
                      <button
                        onClick={() => setViewMode("analysis")}
                        className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
                          viewMode === "analysis"
                            ? "bg-purple-500 text-white"
                            : "text-slate-400 hover:text-slate-300"
                        }`}
                      >
                        Analysis
                      </button>
                      <button
                        onClick={() => setViewMode("original")}
                        className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
                          viewMode === "original"
                            ? "bg-blue-500 text-white"
                            : "text-slate-400 hover:text-slate-300"
                        }`}
                      >
                        Original
                      </button>
                      {optimizedLetter && (
                        <button
                          onClick={() => setViewMode("optimized")}
                          className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
                            viewMode === "optimized"
                              ? "bg-yellow-400 text-slate-900"
                              : "text-slate-400 hover:text-slate-300"
                          }`}
                        >
                          Optimized
                        </button>
                      )}
                    </div>

                    {/* Analysis View */}
                    {viewMode === "analysis" && analysis && (
                      <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 border border-purple-700 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <TrendingUp className="w-5 h-5 text-purple-400" />
                          <h3 className="font-semibold text-purple-300">Analysis & Recommendations</h3>
                        </div>
                        <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                          <pre className="whitespace-pre-wrap text-sm font-sans">{analysis}</pre>
                        </div>
                      </div>
                    )}

                    {/* Original View */}
                    {viewMode === "original" && originalLetter && (
                      <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-400" />
                            <h3 className="font-semibold text-slate-300">Original Version</h3>
                          </div>
                        </div>
                        <div className="prose prose-invert max-w-none">
                          <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans">
                            {originalLetter}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Optimized View */}
                    {viewMode === "optimized" && optimizedLetter && (
                      <div className="bg-slate-900/50 rounded-lg p-4 border border-yellow-700">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-yellow-400" />
                            <h3 className="font-semibold text-slate-300">Optimized Version</h3>
                            <span className="text-xs text-yellow-400 bg-yellow-900/30 px-2 py-1 rounded">
                              Clean Markdown Format
                            </span>
                          </div>
                          <button
                            onClick={handleUseOptimized}
                            className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-900 rounded-lg text-sm font-medium transition-colors"
                          >
                            Use This Version
                          </button>
                        </div>
                        <div className="prose prose-invert max-w-none bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                          <div className="markdown-content text-slate-300">
                            {optimizedLetter.split('\n').map((line, idx) => {
                              // H1 headers
                              if (line.match(/^# [^#]/)) {
                                return <h1 key={idx} className="text-2xl font-bold mb-3 mt-4 text-white">{line.replace(/^# /, '')}</h1>;
                              }
                              // H2 headers
                              if (line.match(/^## [^#]/)) {
                                return <h2 key={idx} className="text-xl font-bold mb-2 mt-4 text-white">{line.replace(/^## /, '')}</h2>;
                              }
                              // H3 headers
                              if (line.match(/^### [^#]/)) {
                                return <h3 key={idx} className="text-lg font-bold mb-2 mt-3 text-white">{line.replace(/^### /, '')}</h3>;
                              }
                              // Horizontal rules
                              if (line.trim() === '---') {
                                return <hr key={idx} className="my-4 border-slate-600" />;
                              }
                              // Bullet points
                              if (line.match(/^[-*] /)) {
                                const content = line.replace(/^[-*] /, '');
                                // Process bold text in bullet points
                                const parts = content.split(/(\*\*.*?\*\*)/g);
                                return (
                                  <li key={idx} className="ml-6 mb-1">
                                    {parts.map((part, pIdx) => 
                                      part.match(/\*\*(.*?)\*\*/) ? (
                                        <strong key={pIdx} className="text-yellow-400">{part.replace(/\*\*/g, '')}</strong>
                                      ) : part
                                    )}
                                  </li>
                                );
                              }
                              // Regular paragraphs with bold text
                              if (line.trim()) {
                                const parts = line.split(/(\*\*.*?\*\*)/g);
                                return (
                                  <p key={idx} className="mb-2">
                                    {parts.map((part, pIdx) => 
                                      part.match(/\*\*(.*?)\*\*/) ? (
                                        <strong key={pIdx} className="text-yellow-400 font-semibold">{part.replace(/\*\*/g, '')}</strong>
                                      ) : part
                                    )}
                                  </p>
                                );
                              }
                              // Empty lines
                              return <br key={idx} />;
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Close Analysis Button */}
                    <button
                      onClick={() => {
                        setShowAnalysis(false);
                        setAnalysis("");
                        setOptimizedLetter("");
                        setOriginalLetter("");
                        setViewMode("original");
                      }}
                      className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm font-medium"
                    >
                      Close Analysis
                    </button>
                  </div>
                ) : coverLetter ? (
                  <div className="prose prose-invert max-w-none bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                    <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans">
                      {coverLetter}
                    </pre>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg">
                    <div className="text-center">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Your cover letter will appear here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-slate-500 text-sm">
          <p>Powered by Google Gemini AI</p>
        </div>
      </div>
    </div>
  );
}

