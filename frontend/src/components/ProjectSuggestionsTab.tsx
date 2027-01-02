import React from 'react';
import { Clock, FolderGit2, ListChecks } from 'lucide-react';
import type { MiniProjectSuggestion } from '../types/career';

interface ProjectSuggestionsTabProps {
  projects: MiniProjectSuggestion[];
}

export const ProjectSuggestionsTab: React.FC<ProjectSuggestionsTabProps> = ({ projects }) => {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-900">
        No missing skills were found! Focus on tailoring your existing bullets and preparing interview stories.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Each small project below targets a missing or partial skill from the job description so you can earn real, verifiable experience before applying.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                  <FolderGit2 className="h-3.5 w-3.5" />
                  {proj.skill}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {proj.timeEstimate}
                </span>
              </div>

              <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{proj.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{proj.goal}</p>

              <div className="mt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <ListChecks className="h-3.5 w-3.5 text-indigo-600" />
                  Weekend Build Steps
                </div>
                <ol className="mt-1.5 space-y-1 text-xs text-slate-700">
                  {proj.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-semibold text-indigo-600">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
              <div className="text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">Deliverable: </span>
                {proj.deliverable}
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Resume Bullet (Add Only After Building)
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-800">
                  {proj.resumeBulletAfterCompletion}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
