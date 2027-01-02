import React from 'react';
import { Lock, ShieldCheck, Trash2, X } from 'lucide-react';
import type { PIIFinding, PrivacyAISettings } from '../types/career';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PrivacyAISettings;
  onSaveSettings: (next: PrivacyAISettings) => void;
  piiAudit: PIIFinding[];
  onClearAllData: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  piiAudit,
  onClearAllData,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Privacy & AI Settings</h2>
              <p className="text-xs text-slate-500">
                Your resume and applications stay in your browser by default.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close privacy settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
            <div className="flex items-center gap-1.5 font-semibold">
              <Lock className="h-3.5 w-3.5" />
              Zero-Invention & PII Redaction Guarantee
            </div>
            <p className="mt-1 leading-relaxed text-emerald-800">
              In Local Mode, nothing ever leaves your device. If you enable an optional AI provider
              below, Career Pilot automatically strips your name, email, phone, address, and profile
              URLs before sending any text.
            </p>
          </div>

          {piiAudit.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-slate-700">
                Personal Info Detected & Protected in Current Resume:
              </p>
              <ul className="mt-2 space-y-1">
                {piiAudit.map((item, idx) => (
                  <li key={idx} className="flex items-center justify-between text-xs text-slate-600">
                    <span>{item.label}</span>
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 ring-1 ring-slate-200">
                      {item.originalPreview} → {item.replacement}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t border-slate-200 pt-4">
            <label className="flex cursor-pointer items-center justify-between">
              <div>
                <span className="text-sm font-medium text-slate-800">
                  Optional AI Summary Enhancement (BYOK)
                </span>
                <p className="text-xs text-slate-500">
                  Off by default. Uses redacted text only.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => onSaveSettings({ ...settings, enabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            {settings.enabled && (
              <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Provider</label>
                  <select
                    value={settings.provider}
                    onChange={(e) =>
                      onSaveSettings({
                        ...settings,
                        provider: e.target.value as PrivacyAISettings['provider'],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  >
                    <option value="ollama">Ollama (100% Local on your machine)</option>
                    <option value="openai">OpenAI (Redacted PII only)</option>
                    <option value="gemini">Google Gemini (Redacted PII only)</option>
                  </select>
                </div>

                {settings.provider === 'ollama' ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Ollama URL</label>
                    <input
                      type="text"
                      value={settings.ollamaUrl}
                      onChange={(e) => onSaveSettings({ ...settings, ollamaUrl: e.target.value })}
                      placeholder="http://localhost:11434"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      API Key (stored only in your browser)
                    </label>
                    <input
                      type="password"
                      value={settings.apiKey}
                      onChange={(e) => onSaveSettings({ ...settings, apiKey: e.target.value })}
                      placeholder="sk-... or AIza..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700">Model Name</label>
                  <input
                    type="text"
                    value={settings.model}
                    onChange={(e) => onSaveSettings({ ...settings, model: e.target.value })}
                    placeholder={
                      settings.provider === 'ollama'
                        ? 'llama3.2'
                        : settings.provider === 'gemini'
                          ? 'gemini-2.0-flash'
                          : 'gpt-4o-mini'
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <button
              onClick={() => {
                onClearAllData();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Wipe All Local Data
            </button>
            <button
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
