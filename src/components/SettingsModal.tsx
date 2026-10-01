import React from 'react';
import { X, Settings, ShieldCheck, Cpu } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-600" />
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              CROCPLUS Studio Preferences
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Default Accelerator */}
          <div>
            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Default Pretraining Accelerator
            </label>
            <select className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white">
              <option>NVIDIA H100 SXM5 80GB (NVLink 4.0)</option>
              <option>NVIDIA B200 NVL 192GB</option>
              <option>NVIDIA A100 80GB SXM4</option>
            </select>
          </div>

          {/* AI Backend Core */}
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-blue-900 dark:text-blue-300">
              <Cpu className="w-4 h-4 text-blue-600" />
              <span>Cognitive Architecture Synthesizer</span>
            </div>
            <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
              Powered by Google AI Studio Gemini API backend proxy with automated fallback. No manual key input required.
            </p>
          </div>

          {/* Data Privacy & Compliance */}
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Immutable Audit Storage (SHA-256)</span>
            </div>
            <p className="text-neutral-500 text-[11px]">
              Audit trails are cryptographically sealed with tamper-evident HMAC signatures and stored in project telemetry logs.
            </p>
          </div>

          {/* User profile */}
          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-neutral-500">
            <span>Primary Account:</span>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              dhanlaxmihaldwani@gmail.com
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
