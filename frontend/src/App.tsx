import { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Compass,
  FileEdit,
  FolderGit2,
  Lock,
  Server,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  analyzeViaApi,
  checkBackendHealth,
  createApplicationApi,
  deleteApplicationApi,
  fetchApplicationsApi,
  updateApplicationApi,
  wipeBackendDataApi,
} from './api/client';
import { ApplicationTrackerTab } from './components/ApplicationTrackerTab';
import { InputPanel } from './components/InputPanel';
import { PrivacyModal } from './components/PrivacyModal';
import { ProjectSuggestionsTab } from './components/ProjectSuggestionsTab';
import { RequirementMatchTab } from './components/RequirementMatchTab';
import { ResumeRewriterTab } from './components/ResumeRewriterTab';
import { RoleOverviewTab } from './components/RoleOverviewTab';
import { SAMPLE_JD, SAMPLE_RESUME } from './data/sampleData';
import { runAnalysisWithOptionalAI } from './engine/optionalAiEnhancer';
import { parseResumeText } from './engine/resumeParser';
import type { AnalysisResult, JobApplication, PrivacyAISettings } from './types/career';

type ActiveTab = 'overview' | 'requirements' | 'rewriter' | 'projects' | 'tracker';

const STORAGE_KEYS = {
  apps: 'career_pilot_applications_v1',
  settings: 'career_pilot_privacy_settings_v1',
};

const DEFAULT_SETTINGS: PrivacyAISettings = {
  enabled: false,
  provider: 'ollama',
  apiKey: '',
  model: '',
  ollamaUrl: 'http://localhost:11434',
};

function buildInterviewQuestions(analysis: AnalysisResult): string[] {
  const questions: string[] = [];
  const metSkills = analysis.requirements
    .filter((r) => r.status === 'met')
    .flatMap((r) => r.matchedSkills);
  const missingSkills = analysis.requirements
    .filter((r) => r.status === 'missing')
    .map((r) => r.requirementText.slice(0, 65));

  if (metSkills.length > 0) {
    questions.push(
      `Walk me through a real project where you used ${metSkills.slice(0, 2).join(' and ')}. What trade-offs did you make?`
    );
  }
  for (const gap of missingSkills.slice(0, 2)) {
    questions.push(
      `How would you approach ramping up on: "${gap}"? (Tip: mention a mini-project you built!)`
    );
  }
  questions.push(
    'Tell me about a bug or technical challenge you faced and how you verified your fix.'
  );
  return questions;
}

export function App() {
  const [resumeText, setResumeText] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [jdText, setJdText] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  const [settings, setSettings] = useState<PrivacyAISettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [applications, setApplications] = useState<JobApplication[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.apps);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    void (async () => {
      const ok = await checkBackendHealth();
      setBackendConnected(ok);
      if (ok) {
        try {
          const apps = await fetchApplicationsApi();
          setApplications(apps);
        } catch {
          // Keep localStorage state if fetch fails
        }
      }
    })();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.apps, JSON.stringify(applications));
    } catch {
      // Ignore storage quota errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const handleLoadSample = () => {
    setResumeText(SAMPLE_RESUME);
    setResumeFileName('sample-resume.txt');
    setJdText(SAMPLE_JD);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jdText.trim()) return;
    setIsAnalyzing(true);
    try {
      let result: AnalysisResult;
      try {
        result = await analyzeViaApi(
          resumeText,
          resumeFileName || 'pasted-resume.txt',
          jdText,
          settings
        );
        setBackendConnected(true);
      } catch {
        const parsed = parseResumeText(resumeText, resumeFileName || 'pasted-resume.txt');
        result = await runAnalysisWithOptionalAI(parsed, jdText, settings);
        setBackendConnected(false);
      }
      setAnalysis(result);
      setActiveTab('overview');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveCurrentAnalysis = async () => {
    if (!analysis) return;
    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      roleTitle: analysis.roleExplanation.roleTitle,
      company: analysis.roleExplanation.company,
      status: 'saved',
      fitScore: analysis.fitScore,
      appliedDate: '',
      jobUrl: '',
      notes: '',
      prepChecklist: [
        { id: 'c1', label: 'Update weak resume bullets using only verified real facts', done: false },
        { id: 'c2', label: 'Fill in any [add real metric] placeholders if you know the exact numbers', done: false },
        { id: 'c3', label: 'Build 1 mini-project for a missing skill and push to GitHub', done: false },
        { id: 'c4', label: 'Review interview prep questions for partial/missing requirements', done: false },
        { id: 'c5', label: 'Submit tailored application & record applied date', done: false },
      ],
      interviewQuestions: buildInterviewQuestions(analysis),
      updatedAt: new Date().toISOString(),
    };
    setApplications((prev) => [newApp, ...prev]);
    setActiveTab('tracker');
    if (backendConnected) {
      try {
        await createApplicationApi(newApp);
      } catch {
        // Local state already updated
      }
    }
  };

  const handleUpdateApplication = (id: string, patch: Partial<JobApplication>) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    if (backendConnected) {
      void updateApplicationApi(id, patch).catch(() => {});
    }
  };

  const handleDeleteApplication = (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
    if (backendConnected) {
      void deleteApplicationApi(id).catch(() => {});
    }
  };

  const handleClearAllData = () => {
    setResumeText('');
    setResumeFileName('');
    setJdText('');
    setAnalysis(null);
    setApplications([]);
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.apps);
    localStorage.removeItem(STORAGE_KEYS.settings);
    if (backendConnected) {
      void wipeBackendDataApi().catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">Career Pilot</h1>
              <p className="text-[11px] text-slate-500">
                Honest Job Fit · Fact-Locked Resume Coach
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium sm:inline-flex ${
                backendConnected
                  ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
              title="Express + SQLite local backend status"
            >
              <Server className="h-3 w-3" />
              {backendConnected ? 'API Connected' : 'Local Fallback'}
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('tracker')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
              Tracker ({applications.length})
            </button>

            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Lock className="h-3.5 w-3.5" />
              {settings.enabled ? 'BYOK · PII Redacted' : '100% Local & Private'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <InputPanel
          resumeText={resumeText}
          resumeFileName={resumeFileName}
          jdText={jdText}
          onResumeChange={(text, name) => {
            setResumeText(text);
            if (name !== undefined) setResumeFileName(name);
          }}
          onJdChange={setJdText}
          onLoadSample={handleLoadSample}
          onAnalyze={() => void handleAnalyze()}
          isAnalyzing={isAnalyzing}
        />

        {/* Results & Tracker Workspace */}
        {(analysis || activeTab === 'tracker') && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            {analysis && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xs">
                    <span className="text-xl font-bold leading-none">{analysis.fitScore}%</span>
                    <span className="mt-0.5 text-[10px] uppercase tracking-wider text-indigo-100">
                      Fit
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {analysis.roleExplanation.roleTitle}
                      </h2>
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                        {analysis.fitLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-semibold text-emerald-700">{analysis.counts.met} Met</span>
                      {' · '}
                      <span className="font-semibold text-amber-700">
                        {analysis.counts.partial} Partial
                      </span>
                      {' · '}
                      <span className="font-semibold text-rose-700">
                        {analysis.counts.missing} Missing
                      </span>
                      {analysis.piiAudit.length > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 text-emerald-700">
                          · <ShieldCheck className="h-3 w-3" /> {analysis.piiAudit.length} PII type(s) kept local
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveCurrentAnalysis}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  Save to Application Tracker
                </button>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="mb-5 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
              {analysis && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      activeTab === 'overview'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Role in Simple Words
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('requirements')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      activeTab === 'requirements'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Target className="h-3.5 w-3.5" />
                    Requirements & Proof ({analysis.requirements.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rewriter')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      activeTab === 'rewriter'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <FileEdit className="h-3.5 w-3.5" />
                    Resume Rewriter ({analysis.weakPoints.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      activeTab === 'projects'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Missing-Skill Projects ({analysis.projectSuggestions.length})
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('tracker')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeTab === 'tracker'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
                Prep & Application Tracker ({applications.length})
              </button>
            </div>

            {activeTab === 'overview' && analysis && (
              <RoleOverviewTab role={analysis.roleExplanation} />
            )}
            {activeTab === 'requirements' && analysis && (
              <RequirementMatchTab requirements={analysis.requirements} />
            )}
            {activeTab === 'rewriter' && analysis && (
              <ResumeRewriterTab weakPoints={analysis.weakPoints} />
            )}
            {activeTab === 'projects' && analysis && (
              <ProjectSuggestionsTab projects={analysis.projectSuggestions} />
            )}
            {activeTab === 'tracker' && (
              <ApplicationTrackerTab
                applications={applications}
                currentAnalysis={analysis}
                onSaveCurrentAnalysis={handleSaveCurrentAnalysis}
                onUpdateApplication={handleUpdateApplication}
                onDeleteApplication={handleDeleteApplication}
              />
            )}
          </section>
        )}
      </main>

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
        piiAudit={analysis?.piiAudit ?? []}
        onClearAllData={handleClearAllData}
      />
    </div>
  );
}

export default App;
