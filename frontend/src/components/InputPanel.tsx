import React, { useRef, useState } from 'react';
import { FileText, Sparkles, Upload, Wand2 } from 'lucide-react';
import { parseResumeViaApi } from '../api/client';
import { extractTextFromFile } from '../engine/resumeParser';

interface InputPanelProps {
  resumeText: string;
  resumeFileName: string;
  jdText: string;
  onResumeChange: (text: string, fileName?: string) => void;
  onJdChange: (text: string) => void;
  onLoadSample: () => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  resumeText,
  resumeFileName,
  jdText,
  onResumeChange,
  onJdChange,
  onLoadSample,
  onAnalyze,
  isAnalyzing,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File) => {
    setUploadError(null);
    try {
      let text = '';
      try {
        text = await parseResumeViaApi(file);
      } catch {
        text = await extractTextFromFile(file);
      }
      if (!text.trim()) {
        setUploadError('Could not extract readable text from that file. Try pasting your resume text.');
        return;
      }
      onResumeChange(text, file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to read file.');
    }
  };

  const canAnalyze = resumeText.trim().length > 20 && jdText.trim().length > 20;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            1. Upload Your Resume & Paste Job Description
          </h2>
          <p className="text-xs text-slate-500">
            Supports PDF, DOCX, TXT, or Markdown — parsed 100% locally in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Try Sample Resume & JD
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Resume Column */}
        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <FileText className="h-3.5 w-3.5 text-indigo-600" />
              Your Resume ({resumeFileName || 'Not uploaded'})
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              <Upload className="h-3 w-3" />
              Upload File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            className={`relative rounded-xl border transition-colors ${
              isDragging ? 'border-indigo-500 bg-indigo-50/40' : 'border-slate-200 bg-slate-50/50'
            }`}
          >
            <textarea
              value={resumeText}
              onChange={(e) => onResumeChange(e.target.value, resumeFileName || 'pasted-resume.txt')}
              rows={10}
              placeholder="Drop a .pdf / .docx / .txt resume here, or paste your resume text..."
              className="w-full resize-y rounded-xl bg-transparent p-3.5 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {uploadError && <p className="mt-1.5 text-xs text-rose-600">{uploadError}</p>}
        </div>

        {/* Job Description Column */}
        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Target Job Description
            </label>
            <span className="text-[11px] text-slate-400">
              {jdText.trim() ? `${jdText.trim().split(/\s+/).length} words` : 'Paste full posting'}
            </span>
          </div>
          <textarea
            value={jdText}
            onChange={(e) => onJdChange(e.target.value)}
            rows={10}
            placeholder="Paste the job title, responsibilities, and required/preferred qualifications..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Every match quotes your exact resume line. Weak bullets are rewritten using only your real facts.
        </p>
        <button
          type="button"
          disabled={!canAnalyze || isAnalyzing}
          onClick={onAnalyze}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {isAnalyzing ? 'Analyzing...' : 'Analyze Job Fit'}
        </button>
      </div>
    </section>
  );
};
