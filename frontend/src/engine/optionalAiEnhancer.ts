import type { AnalysisResult, ParsedResume, PrivacyAISettings } from '../types/career';
import { redactPII } from './piiRedactor';
import { runLocalAnalysis } from './analyzePipeline';

/**
 * Optional BYOK AI enhancement.
 * Strictly redacts all PII (name, email, phone, URLs, addresses) BEFORE any
 * text leaves the browser, and instructs the model to NEVER invent skills or facts.
 */
export async function runAnalysisWithOptionalAI(
  resume: ParsedResume,
  jdText: string,
  settings: PrivacyAISettings
): Promise<AnalysisResult> {
  // Always compute the deterministic local baseline first
  const baseline = runLocalAnalysis(resume, jdText);

  if (!settings.enabled || (settings.provider !== 'ollama' && !settings.apiKey.trim())) {
    return baseline;
  }

  const { redactedText } = redactPII(resume.rawText);

  const systemPrompt = `You are Career Pilot, a strict, privacy-first job assistant.
RULES:
1. NEVER invent skills, tools, companies, or metrics that are not in the redacted resume.
2. When rewriting weak bullets, use ONLY facts present in the original bullet; use [add metric if known] for missing numbers.
3. Return ONLY valid JSON matching: { "plainSummary": string, "dayToDay": string[] }`;

  const userPrompt = `Job Description:\n${jdText.slice(0, 3000)}\n\nRedacted Resume:\n${redactedText.slice(0, 3000)}`;

  try {
    let content = '';

    if (settings.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: settings.model || 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
      const data = await res.json();
      content = data.choices?.[0]?.message?.content ?? '';
    } else if (settings.provider === 'gemini') {
      const model = settings.model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
      });
      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = await res.json();
      content = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    } else if (settings.provider === 'ollama') {
      const baseUrl = (settings.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
      const res = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: settings.model || 'llama3.2',
          prompt: `${systemPrompt}\n\n${userPrompt}`,
          format: 'json',
          stream: false,
        }),
      });
      if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
      const data = await res.json();
      content = data.response ?? '';
    }

    if (content) {
      const parsed = JSON.parse(content);
      if (typeof parsed.plainSummary === 'string' && parsed.plainSummary.trim()) {
        baseline.roleExplanation.plainSummary = parsed.plainSummary.trim();
      }
      if (Array.isArray(parsed.dayToDay) && parsed.dayToDay.length > 0) {
        baseline.roleExplanation.dayToDay = parsed.dayToDay.map(String).slice(0, 5);
      }
      baseline.mode = 'byok-redacted';
    }
  } catch {
    // Gracefully keep local-private analysis if network/key fails
    baseline.mode = 'local-private';
  }

  return baseline;
}
