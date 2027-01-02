import React, { useState } from 'react';
import { Check, Copy, ShieldAlert, Sparkles } from 'lucide-react';
import type { WeakPointAnalysis } from '../types/career';

interface ResumeRewriterTabProps {
  weakPoints: WeakPointAnalysis[];
}

export const ResumeRewriterTab: React.FC<ResumeRewriterTabProps> = ({ weakPoints }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  if (weakPoints.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-900">
        Your resume bullets already use strong action verbs and measurable outcomes! No weak bullets were flagged.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs text-indigo-900">
        <span className="font-semibold">Fact-Locked Rewriting: </span>
        Every rewrite uses only tools, numbers, and facts already in your original bullet. Bracketed
        prompts like <code className="rounded bg-white px-1 py-0.5">[add real metric...]</code> mark
        places where only you can supply a true number.
      </div>

      {weakPoints.map((wp) => (
        <div key={wp.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Line {wp.lineNumber} · {wp.section}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {wp.issues.map((issue, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                >
                  <ShieldAlert className="h-3 w-3" />
                  {issue}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Original Bullet</div>
              <p className="mt-1 font-mono text-xs leading-relaxed text-slate-700">
                {wp.originalLine}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-emerald-700">
                  <Sparkles className="h-3 w-3" />
                  Fact-Locked Rewrite
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(wp.id, wp.rewrittenLine)}
                  className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                >
                  {copiedId === wp.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1 font-mono text-xs leading-relaxed text-slate-900">
                {wp.rewrittenLine}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>{wp.rationale}</span>
            {wp.preservedFacts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-slate-400">Real facts kept:</span>
                {wp.preservedFacts.map((fact) => (
                  <span
                    key={fact}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                  >
                    {fact}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
