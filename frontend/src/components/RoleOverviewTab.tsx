import React from 'react';
import { BookOpen, Briefcase, Lightbulb } from 'lucide-react';
import type { RoleExplanation } from '../types/career';

interface RoleOverviewTabProps {
  role: RoleExplanation;
}

export const RoleOverviewTab: React.FC<RoleOverviewTabProps> = ({ role }) => {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
            <Briefcase className="h-3.5 w-3.5" />
            {role.roleTitle}
          </span>
          <span className="rounded-full bg-slate-200/80 px-2.5 py-1 text-xs font-medium text-slate-700">
            {role.company}
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
            {role.seniority}
          </span>
        </div>

        <h3 className="mt-3 text-sm font-semibold text-slate-900">What This Role Means in Simple Words</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{role.plainSummary}</p>
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          What You Would Actually Do Day-to-Day
        </h3>
        <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {role.dayToDay.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-600">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          Required Skills Explained Simply
        </h3>
        {role.keySkillsExplained.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No standard technical keywords were detected; review the Requirement Match tab for details.
          </p>
        ) : (
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {role.keySkillsExplained.map((skill) => (
              <div
                key={skill.skill}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="text-sm font-semibold text-slate-900">{skill.skill}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{skill.plainEnglish}</p>
                <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-700">Why teams care: </span>
                  {skill.whyItMatters}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
