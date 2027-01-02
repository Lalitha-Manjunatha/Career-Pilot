export type RequirementStatus = 'met' | 'partial' | 'missing';

export type ResumeSection =
  | 'header'
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'other';

export interface ResumeLine {
  lineNumber: number;
  text: string;
  section: ResumeSection;
  isBullet: boolean;
}

export interface ParsedResume {
  fileName: string;
  rawText: string;
  lines: ResumeLine[];
  extractedSkills: string[];
  sectionsFound: ResumeSection[];
}

export interface PIIFinding {
  type: 'email' | 'phone' | 'url' | 'address' | 'name_header';
  label: string;
  originalPreview: string;
  replacement: string;
  count: number;
}

export interface RedactionResult {
  redactedText: string;
  findings: PIIFinding[];
  totalRedacted: number;
}

export interface SimpleSkillExplanation {
  skill: string;
  plainEnglish: string;
  whyItMatters: string;
}

export interface RoleExplanation {
  roleTitle: string;
  company: string;
  seniority: string;
  plainSummary: string;
  dayToDay: string[];
  keySkillsExplained: SimpleSkillExplanation[];
}

export interface RequirementMatch {
  id: string;
  requirementText: string;
  plainMeaning: string;
  priority: 'required' | 'preferred';
  status: RequirementStatus;
  matchedSkills: string[];
  proofLine: string | null;
  proofLineNumber: number | null;
  proofSection: ResumeSection | null;
  explanation: string;
}

export interface WeakPointAnalysis {
  id: string;
  lineNumber: number;
  section: ResumeSection;
  originalLine: string;
  issues: string[];
  rewrittenLine: string;
  preservedFacts: string[];
  needsUserMetric: boolean;
  rationale: string;
}

export interface MiniProjectSuggestion {
  id: string;
  skill: string;
  priority: 'high' | 'medium';
  title: string;
  timeEstimate: string;
  goal: string;
  steps: string[];
  deliverable: string;
  resumeBulletAfterCompletion: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  fitScore: number;
  fitLabel: 'Strong Match' | 'Good Potential' | 'Partial Match' | 'Stretch Role';
  roleExplanation: RoleExplanation;
  requirements: RequirementMatch[];
  counts: {
    met: number;
    partial: number;
    missing: number;
  };
  weakPoints: WeakPointAnalysis[];
  projectSuggestions: MiniProjectSuggestion[];
  piiAudit: PIIFinding[];
  mode: 'local-private' | 'byok-redacted';
}

export type ApplicationStatus =
  | 'saved'
  | 'tailoring'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected';

export interface PrepChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface JobApplication {
  id: string;
  roleTitle: string;
  company: string;
  status: ApplicationStatus;
  fitScore: number;
  appliedDate: string;
  jobUrl: string;
  notes: string;
  prepChecklist: PrepChecklistItem[];
  interviewQuestions: string[];
  analysisSnapshot?: AnalysisResult;
  updatedAt: string;
}

export interface PrivacyAISettings {
  enabled: boolean;
  provider: 'openai' | 'gemini' | 'ollama';
  apiKey: string;
  model: string;
  ollamaUrl: string;
}
