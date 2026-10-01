import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Check, 
  Server, 
  Cpu, 
  Globe
} from 'lucide-react';
import { LLMArchitecture } from '../types';
import { generateStandaloneAppHtml, AppExportOptions } from '../services/appExport';
import { CertificationMetrics } from '../lib/certify';

interface BuildAppModalProps {
  model: LLMArchitecture;
  isOpen: boolean;
  onClose: () => void;
  certification?: CertificationMetrics | null;
}

export const BuildAppModal: React.FC<BuildAppModalProps> = ({
  model,
  isOpen,
  onClose,
  certification,
}) => {
  const [appName, setAppName] = useState(`${model.name} Chat Assistant`);
  const [appDescription, setAppDescription] = useState(`Production AI chatbot fine-tuned by CROCPLUS.`);
  const [accentColor, setAccentColor] = useState<'blue' | 'emerald' | 'purple' | 'amber'>('emerald');
  const [mode, setMode] = useState<'embedded' | 'server'>('embedded');
  const [serverEndpoint, setServerEndpoint] = useState('http://localhost:11434/v1/chat/completions');
  const [serverModelName, setServerModelName] = useState(model.id || 'croc-model');
  const [systemPrompt, setSystemPrompt] = useState(model.systemPersona || 'You are an intelligent, helpful AI assistant built with CROCPLUS.');
  const [temperature, setTemperature] = useState(0.7);

  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleBuildDownload = () => {
    const options: AppExportOptions = {
      appName,
      appDescription,
      accentColor,
      mode,
      serverEndpoint: mode === 'server' ? serverEndpoint : undefined,
      serverModelName: mode === 'server' ? serverModelName : undefined,
      systemPrompt,
      temperature,
      certification: certification || model.certification,
    };

    const html = generateStandaloneAppHtml(model, options);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleOpenPreview = () => {
    const options: AppExportOptions = {
      appName,
      appDescription,
      accentColor,
      mode,
      serverEndpoint: mode === 'server' ? serverEndpoint : undefined,
      serverModelName: mode === 'server' ? serverModelName : undefined,
      systemPrompt,
      temperature,
      certification: certification || model.certification,
    };
    const html = generateStandaloneAppHtml(model, options);
    setPreviewHtml(html);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Build & Export Standalone Chatbot App
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Compiles a 100% self-contained single HTML app. Zero dependencies, offline or Ollama ready.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 text-xl font-bold"
          >
            &times;
          </button>
        </div>

        {/* Configuration Body */}
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-neutral-800 dark:text-neutral-200 block mb-1">
                App Title
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="font-semibold text-neutral-800 dark:text-neutral-200 block mb-1">
                Accent Theme Color
              </label>
              <div className="flex items-center gap-2 pt-1">
                {(['emerald', 'blue', 'purple', 'amber'] as const).map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccentColor(color)}
                    className={`w-7 h-7 rounded-lg border-2 transition-all cursor-pointer ${
                      accentColor === color ? 'border-neutral-900 dark:border-white scale-110 shadow-sm' : 'border-transparent'
                    }`}
                    style={{
                      backgroundColor:
                        color === 'emerald' ? '#059669' :
                        color === 'blue' ? '#2563eb' :
                        color === 'purple' ? '#7c3aed' : '#d97706'
                    }}
                  />
                ))}
                <span className="text-[11px] text-neutral-400 capitalize ml-1">{accentColor} theme</span>
              </div>
            </div>
          </div>

          <div>
            <label className="font-semibold text-neutral-800 dark:text-neutral-200 block mb-1">
              Short Description / Subtitle
            </label>
            <input
              type="text"
              value={appDescription}
              onChange={(e) => setAppDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
            />
          </div>

          {/* Mode Selector */}
          <div className="space-y-2">
            <label className="font-semibold text-neutral-800 dark:text-neutral-200 block">
              Application Runtime Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setMode('embedded')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  mode === 'embedded'
                    ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-neutral-900 dark:text-white">Mode 1: Embedded Local</span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-1 leading-snug">
                  Model and engine packaged directly in the HTML. Runs completely offline in any web browser without backend setup.
                </p>
              </div>

              <div
                onClick={() => setMode('server')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  mode === 'server'
                    ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-blue-500'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-neutral-900 dark:text-white">Mode 2: Ollama / OpenAI Server</span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-1 leading-snug">
                  Streams from Ollama, llama.cpp, or vLLM endpoints with Token/sec telemetry and real-time chunk rendering.
                </p>
              </div>
            </div>
          </div>

          {mode === 'server' && (
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  OpenAI-Compatible Streaming Endpoint
                </label>
                <input
                  type="text"
                  value={serverEndpoint}
                  onChange={(e) => setServerEndpoint(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-mono text-[11px]"
                />
                <span className="text-[10px] text-neutral-400 mt-0.5 block">
                  Tip: When using Ollama, launch with <code>OLLAMA_ORIGINS="*" ollama serve</code> for browser CORS support.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Ollama / Model Name
                </label>
                <input
                  type="text"
                  value={serverModelName}
                  onChange={(e) => setServerModelName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-mono text-[11px]"
                />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-neutral-800 dark:text-neutral-200">
                Temperature ({temperature})
              </label>
              <span className="text-[11px] text-neutral-400">
                {temperature < 0.4 ? 'Focused & Deterministic' : temperature > 0.8 ? 'Creative & Diverse' : 'Balanced'}
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-neutral-800 dark:text-neutral-200 block mb-1">
              System Instruction Persona
            </label>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-xs leading-relaxed"
            />
          </div>

          {/* Certification Badge Preview */}
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-neutral-500 font-medium">Included Verification Badge:</span>
            {certification && certification.verdict === 'certified' ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                ★ Certified {certification.wordF1}% F1
              </span>
            ) : certification && certification.verdict === 'good' ? (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold border border-blue-300 dark:border-blue-800">
                Good {certification.wordF1}% F1
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 font-semibold">
                Not Tested (Honest Label)
              </span>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenPreview}
              className="px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span>In-Modal Preview</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-400"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBuildDownload}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Downloaded HTML!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Build &amp; Download App (.html)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live In-Modal Iframe Preview */}
        {previewHtml && (
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                Live App Preview (Sandbox iFrame)
              </span>
              <button
                onClick={() => setPreviewHtml(null)}
                className="text-xs text-neutral-400 hover:text-neutral-600 underline"
              >
                Close Preview
              </button>
            </div>
            <iframe
              srcDoc={previewHtml}
              title="Chatbot App Preview"
              className="w-full h-80 rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-white"
              sandbox="allow-scripts allow-forms allow-same-origin"
            />
          </div>
        )}
      </div>
    </div>
  );
};
