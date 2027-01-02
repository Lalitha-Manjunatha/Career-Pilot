import type { AnalysisResult, ParsedResume } from '../types/career';
import { buildRoleExplanation, computeFitScore, matchRequirements } from './jdAnalyzer';
import { redactPII } from './piiRedactor';
import { suggestProjectsForGaps } from './projectSuggester';
import { analyzeWeakPoints } from './resumeRewriter';

export function runLocalAnalysis(resume: ParsedResume, jdText: string): AnalysisResult {
  const piiResult = redactPII(resume.rawText);
  const roleExplanation = buildRoleExplanation(jdText);
  const requirements = matchRequirements(jdText, resume);
  const { score, label, counts } = computeFitScore(requirements);
  const weakPoints = analyzeWeakPoints(resume);
  const projectSuggestions = suggestProjectsForGaps(requirements);

  return {
    id: `analysis-${Date.now()}`,
    createdAt: new Date().toISOString(),
    fitScore: score,
    fitLabel: label,
    roleExplanation,
    requirements,
    counts,
    weakPoints,
    projectSuggestions,
    piiAudit: piiResult.findings,
    mode: 'local-private',
  };
}
