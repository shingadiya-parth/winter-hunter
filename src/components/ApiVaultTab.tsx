import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Save, CheckCircle2, Copy, Check } from 'lucide-react';
import type { ApiVaultConfig } from '../types/dashboard';

interface ApiVaultTabProps {
  config: ApiVaultConfig;
  onSaveConfig: (next: ApiVaultConfig) => void;
  onTestConnection: () => void;
  onCopyValue: (label: string, value: string) => void;
}

export function ApiVaultTab({
  config,
  onSaveConfig,
  onTestConnection,
  onCopyValue,
}: ApiVaultTabProps) {
  const [draft, setDraft] = useState<ApiVaultConfig>(config);
  const [visible, setVisible] = useState<Record<keyof ApiVaultConfig, boolean>>({
    geminiApiKey: false,
    pinterestAppId: true,
    pinterestAccessToken: false,
    amazonTag: true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tested, setTested] = useState(false);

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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSaveConfig(draft);
      }}
      className="surface-card rounded-2xl p-4 sm:p-6 max-w-2xl space-y-4"
    >
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2.5">
          <span className="icon-chip w-9 h-9 bg-[#00F0FF]/12 border border-[#00F0FF]/30 text-[#00F0FF]">
            <KeyRound className="w-4 h-4" />
          </span>
          <h3 className="font-display text-lg font-semibold text-white">API Vault</h3>
        </div>
        <span className="font-mono text-[11px] text-[#F59E0B]">Local Only</span>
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
          Save
        </button>
      </div>
    </form>
  );
}
