import type { AnalysisResult, JobApplication, PrivacyAISettings } from '../types/career';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function parseResumeViaApi(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}/api/parse-resume`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Upload failed (${res.status})`);
  }
  const data = (await res.json()) as { rawText: string };
  return data.rawText;
}

export async function analyzeViaApi(
  resumeText: string,
  fileName: string,
  jdText: string,
  aiSettings: PrivacyAISettings
): Promise<AnalysisResult> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText, fileName, jdText, aiSettings }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Analysis failed (${res.status})`);
  }
  return (await res.json()) as AnalysisResult;
}

export async function fetchApplicationsApi(): Promise<JobApplication[]> {
  const res = await fetch(`${API_BASE}/api/applications`);
  if (!res.ok) throw new Error('Failed to load applications');
  const data = (await res.json()) as { applications: JobApplication[] };
  return data.applications;
}

export async function createApplicationApi(app: JobApplication): Promise<JobApplication> {
  const res = await fetch(`${API_BASE}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(app),
  });
  if (!res.ok) throw new Error('Failed to save application');
  const data = (await res.json()) as { application: JobApplication };
  return data.application;
}

export async function updateApplicationApi(
  id: string,
  patch: Partial<JobApplication>
): Promise<JobApplication> {
  const res = await fetch(`${API_BASE}/api/applications/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error('Failed to update application');
  const data = (await res.json()) as { application: JobApplication };
  return data.application;
}

export async function deleteApplicationApi(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/applications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete application');
}

export async function wipeBackendDataApi(): Promise<void> {
  await fetch(`${API_BASE}/api/data`, { method: 'DELETE' });
}
