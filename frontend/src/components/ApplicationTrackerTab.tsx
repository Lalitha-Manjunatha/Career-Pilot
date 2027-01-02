import React, { useState } from 'react';
import {
  BookmarkPlus,
  CheckSquare,
  ExternalLink,
  MessageSquare,
  Square,
  Trash2,
} from 'lucide-react';
import type { AnalysisResult, ApplicationStatus, JobApplication } from '../types/career';

interface ApplicationTrackerTabProps {
  applications: JobApplication[];
  currentAnalysis: AnalysisResult | null;
  onSaveCurrentAnalysis: () => void;
  onUpdateApplication: (id: string, patch: Partial<JobApplication>) => void;
  onDeleteApplication: (id: string) => void;
}

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string; color: string }> = [
  { value: 'saved', label: 'Saved', color: 'bg-slate-100 text-slate-700' },
  { value: 'tailoring', label: 'Tailoring Resume', color: 'bg-amber-100 text-amber-800' },
  { value: 'applied', label: 'Applied', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'interviewing', label: 'Interviewing', color: 'bg-purple-100 text-purple-800' },
  { value: 'offer', label: 'Offer', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'rejected', label: 'Closed', color: 'bg-rose-100 text-rose-800' },
];

export const ApplicationTrackerTab: React.FC<ApplicationTrackerTabProps> = ({
  applications,
  currentAnalysis,
  onSaveCurrentAnalysis,
  onUpdateApplication,
  onDeleteApplication,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(applications[0]?.id ?? null);

  const selected = applications.find((a) => a.id === selectedId) ?? applications[0] ?? null;

  const alreadySaved =
    currentAnalysis &&
    applications.some(
      (a) =>
        a.roleTitle === currentAnalysis.roleExplanation.roleTitle &&
        a.company === currentAnalysis.roleExplanation.company &&
        a.fitScore === currentAnalysis.fitScore
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Local Job Application & Prep Tracker ({applications.length})
          </h3>
          <p className="text-xs text-slate-500">
            Saved privately in your browser. Track status, prep checklists, and honest interview talking points.
          </p>
        </div>

        {currentAnalysis && (
          <button
            type="button"
            disabled={Boolean(alreadySaved)}
            onClick={onSaveCurrentAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            {alreadySaved ? 'Current Role Saved' : 'Save Current Role to Tracker'}
          </button>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No applications tracked yet. Analyze a job description above and click{' '}
          <span className="font-semibold text-slate-700">Save Current Role to Tracker</span>.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Application List */}
          <div className="space-y-2">
            {applications.map((app) => {
              const statusMeta = STATUS_OPTIONS.find((s) => s.value === app.status) ?? STATUS_OPTIONS[0];
              const isSelected = selected?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedId(app.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{app.roleTitle}</div>
                      <div className="text-xs text-slate-500">{app.company}</div>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                      {app.fitScore}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusMeta.color}`}>
                      {statusMeta.label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {app.prepChecklist.filter((c) => c.done).length}/{app.prepChecklist.length} prep
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Application Details */}
          {selected && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-base font-semibold text-slate-900">{selected.roleTitle}</h4>
                  <p className="text-xs text-slate-500">
                    {selected.company} · Fit Score: {selected.fitScore}%
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      onUpdateApplication(selected.id, {
                        status: e.target.value as ApplicationStatus,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteApplication(selected.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete application"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Job Posting URL</label>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="url"
                      value={selected.jobUrl}
                      onChange={(e) => onUpdateApplication(selected.id, { jobUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    {selected.jobUrl && (
                      <a
                        href={selected.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-indigo-600"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Applied Date</label>
                  <input
                    type="date"
                    value={selected.appliedDate}
                    onChange={(e) => onUpdateApplication(selected.id, { appliedDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              {/* Prep Checklist */}
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Application Prep Checklist
                </h5>
                <ul className="mt-2 space-y-1.5">
                  {selected.prepChecklist.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          const next = selected.prepChecklist.map((c) =>
                            c.id === item.id ? { ...c, done: !c.done } : c
                          );
                          onUpdateApplication(selected.id, { prepChecklist: next });
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                      >
                        {item.done ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span className={item.done ? 'text-slate-400 line-through' : 'text-slate-700'}>
                          {item.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interview Prep Prompts */}
              {selected.interviewQuestions.length > 0 && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                  <h5 className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Interview Prep Questions Based on This Role
                  </h5>
                  <ul className="mt-2 space-y-1.5 text-xs text-indigo-900/90">
                    {selected.interviewQuestions.map((q, idx) => (
                      <li key={idx}>• {q}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Notes & Follow-ups
                </label>
                <textarea
                  rows={3}
                  value={selected.notes}
                  onChange={(e) => onUpdateApplication(selected.id, { notes: e.target.value })}
                  placeholder="Recruiter name, referral contact, things to study before the interview..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
