import { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Save,
  CheckCircle2,
  Copy,
  Check,
  Database,
  Sliders,
} from 'lucide-react';
import type { ApiVaultConfig } from '../types/dashboard';
import type { FirestoreSettingsDoc } from '../services/firestoreService';

interface ApiVaultTabProps {
  config: ApiVaultConfig;
  firestoreSettings: FirestoreSettingsDoc;
  syncState: 'live' | 'fallback' | 'connecting';
  onSaveConfig: (next: ApiVaultConfig) => void;
  onSaveFirestoreSettings: (next: FirestoreSettingsDoc) => void;
  onTestConnection: () => void;
  onCopyValue: (label: string, value: string) => void;
  onOpenPrivacy: () => void;
}

export function ApiVaultTab({
  config,
  firestoreSettings,
  syncState,
  onSaveConfig,
  onSaveFirestoreSettings,
  onTestConnection,
  onCopyValue,
  onOpenPrivacy,
}: ApiVaultTabProps) {
  const [draft, setDraft] = useState<ApiVaultConfig>(config);
  const [schedDraft, setSchedDraft] = useState<FirestoreSettingsDoc>(firestoreSettings);
  const [visible, setVisible] = useState<Record<keyof ApiVaultConfig, boolean>>({
    geminiApiKey: false,
    pinterestAppId: true,
    pinterestAccessToken: false,
    amazonTag: true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tested, setTested] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    setSchedDraft(firestoreSettings);
  }, [firestoreSettings]);

  const toggleVisibility = (field: keyof ApiVaultConfig) => {
    setVisible((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleCopy = (field: keyof ApiVaultConfig, label: string) => {
    if (!draft[field]) return;
    onCopyValue(label, draft[field]);
    setCopiedKey(field);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === field ? null : prev));
    }, 1600);
  };

  const fields: Array<{
    key: keyof ApiVaultConfig;
    label: string;
    placeholder: string;
  }> = [
    { key: 'geminiApiKey', label: 'Gemini API Key', placeholder: 'Paste API key' },
    { key: 'pinterestAppId', label: 'Pinterest App ID', placeholder: '1659578' },
    { key: 'pinterestAccessToken', label: 'Pinterest Access Token', placeholder: 'Paste access token' },
    { key: 'amazonTag', label: 'Amazon.in Tag', placeholder: 'e.g. yourtag-21' },
  ];

  const handleSubmitAll = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    onSaveFirestoreSettings({
      ...schedDraft,
      pinterestAppId: draft.pinterestAppId,
      amazonTag: draft.amazonTag,
    });
  };

  return (
    <form onSubmit={handleSubmitAll} className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
      {/* Firestore Automation Settings */}
      <div className="surface-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-chip w-9 h-9 bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8]">
              <Sliders className="w-4 h-4" />
            </span>
            <h3 className="font-display text-lg font-semibold text-white">Schedule Rules</h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${
              syncState === 'live'
                ? 'text-emerald-400'
                : syncState === 'connecting'
                ? 'text-[#38BDF8]'
                : 'text-[#F59E0B]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            {syncState === 'live'
              ? 'Firestore Live'
              : syncState === 'connecting'
              ? 'Connecting'
              : 'Fallback'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="rounded-xl bg-[#070A12] border border-slate-800/90 p-3 space-y-1.5">
            <span className="text-[11px] font-medium text-slate-400">Pins Per Day</span>
            <input
              type="number"
              min={1}
              max={24}
              value={schedDraft.pinsPerDay}
              onChange={(e) =>
                setSchedDraft((p) => ({ ...p, pinsPerDay: Math.max(1, Number(e.target.value) || 1) }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#0E1422] border border-slate-700/80 font-mono text-sm text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </label>

          <label className="rounded-xl bg-[#070A12] border border-slate-800/90 p-3 space-y-1.5">
            <span className="text-[11px] font-medium text-slate-400">Min Gap (min)</span>
            <input
              type="number"
              min={5}
              max={240}
              value={schedDraft.minGapMinutes}
              onChange={(e) =>
                setSchedDraft((p) => ({
                  ...p,
                  minGapMinutes: Math.max(5, Number(e.target.value) || 5),
                }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#0E1422] border border-slate-700/80 font-mono text-sm text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </label>

          <label className="rounded-xl bg-[#070A12] border border-slate-800/90 p-3 space-y-1.5">
            <span className="text-[11px] font-medium text-slate-400">Window Start (IST)</span>
            <input
              type="time"
              value={schedDraft.windowStart}
              onChange={(e) => setSchedDraft((p) => ({ ...p, windowStart: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0E1422] border border-slate-700/80 font-mono text-sm text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </label>

          <label className="rounded-xl bg-[#070A12] border border-slate-800/90 p-3 space-y-1.5">
            <span className="text-[11px] font-medium text-slate-400">Window End (IST)</span>
            <input
              type="time"
              value={schedDraft.windowEnd}
              onChange={(e) => setSchedDraft((p) => ({ ...p, windowEnd: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0E1422] border border-slate-700/80 font-mono text-sm text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={onOpenPrivacy}
          className="w-full px-4 py-2.5 rounded-xl bg-[#070A12] hover:bg-slate-900 border border-slate-800 hover:border-[#38BDF8]/40 text-xs font-mono text-[#38BDF8] transition-colors text-left"
        >
          Open /privacy — Privacy Policy Page →
        </button>
      </div>

      {/* API Vault Credentials */}
      <div className="surface-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-chip w-9 h-9 bg-[#00F0FF]/12 border border-[#00F0FF]/30 text-[#00F0FF]">
              <KeyRound className="w-4 h-4" />
            </span>
            <h3 className="font-display text-lg font-semibold text-white">API Vault</h3>
          </div>
          <span className="font-mono text-[11px] text-[#F59E0B]">Project: winter-hunter</span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {fields.map((field) => {
            const isShown = visible[field.key];
            const isCopied = copiedKey === field.key;
            return (
              <div
                key={field.key}
                className="rounded-xl bg-[#070A12] border border-slate-800/90 p-3.5 space-y-2 focus-within:border-[#00F0FF]/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`vault-${field.key}`} className="text-xs font-medium text-slate-300">
                    {field.label}
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(field.key)}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-[#00F0FF] transition-colors"
                  >
                    {isShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isShown ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id={`vault-${field.key}`}
                    type={isShown ? 'text' : 'password'}
                    value={draft[field.key]}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    autoComplete="off"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#0E1422] border border-slate-700/80 font-mono text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-[#00F0FF]"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(field.key, field.label)}
                    disabled={!draft[field.key]}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-200 transition-colors shrink-0"
                    aria-label={`Copy ${field.label}`}
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTested(true);
              onTestConnection();
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-white transition-colors"
          >
            <CheckCircle2 className={`w-4 h-4 ${tested ? 'text-emerald-400' : 'text-slate-400'}`} />
            Verify
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00F0FF] hover:bg-[#38BDF8] text-[#070A12] text-sm font-semibold transition-all"
          >
            <Save className="w-4 h-4" />
            Save to Firestore
          </button>
        </div>
      </div>
    </form>
  );
}
