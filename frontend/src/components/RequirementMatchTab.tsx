import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Quote, XCircle } from 'lucide-react';
import type { RequirementMatch, RequirementStatus } from '../types/career';

interface RequirementMatchTabProps {
  requirements: RequirementMatch[];
}

export const RequirementMatchTab: React.FC<RequirementMatchTabProps> = ({ requirements }) => {
  const [filter, setFilter] = useState<'all' | RequirementStatus>('all');

  const filtered =
    filter === 'all' ? requirements : requirements.filter((r) => r.status === filter);

  const badgeFor = (status: RequirementStatus) => {
    if (status === 'met') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Met
        </span>
      );
    }
    if (status === 'partial') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          <AlertCircle className="h-3.5 w-3.5" />
          Partial
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        <XCircle className="h-3.5 w-3.5" />
        Missing
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          Each requirement is verified strictly against your uploaded resume — never guessed.
        </p>
        <div className="flex gap-1.5 rounded-lg bg-slate-100 p-1">
          {(['all', 'met', 'partial', 'missing'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((req) => (
          <div
            key={req.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {badgeFor(req.status)}
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-600">
                  {req.priority}
                </span>
              </div>
              {req.matchedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {req.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-900">{req.requirementText}</p>
            <p className="mt-1 text-xs text-slate-600">{req.plainMeaning}</p>

            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              {req.proofLine ? (
                <>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <Quote className="h-3 w-3 text-indigo-600" />
                    Resume Proof (Line {req.proofLineNumber} · {req.proofSection})
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-800">"{req.proofLine}"</p>
                </>
              ) : (
                <p className="text-xs font-medium text-rose-700">
                  No matching line found in your resume.
                </p>
              )}
              <p className="mt-1.5 text-xs text-slate-600">{req.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
