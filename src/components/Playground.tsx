import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Send, 
  Copy, 
  Check, 
  Clock, 
  Zap, 
  Bot, 
  RotateCcw,
  LayoutGrid,
  AlertCircle
} from 'lucide-react';
import { LLMArchitecture } from '../types';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';
import { BuildAppModal } from './BuildAppModal';
import { FinetuneKitModal } from './FinetuneKitModal';
import { Sparkles } from 'lucide-react';

interface PlaygroundProps {
  models: LLMArchitecture[];
  selectedModel: LLMArchitecture | null;
  onSelectModel: (model: LLMArchitecture) => void;
  onSendToArena: (model: LLMArchitecture, prompt: string) => void;
}

interface ChatResponseData {
  success: boolean;
  simulated?: boolean;
  output: string;
  metrics: {
    latencyMs: number;
    tokensGenerated: number;
    tokensPerSecond: number;
    model: string;
  };
}

export const Playground: React.FC<PlaygroundProps> = ({
  models,
  selectedModel,
  onSelectModel,
  onSendToArena,
}) => {
  const currentModel = selectedModel || models[0];

  const [prompt, setPrompt] = useState('Write a high-performance Python function with type hints to calculate the Fibonacci sequence using memoization and matrix exponentiation.');
  const [systemInstruction, setSystemInstruction] = useState(currentModel?.systemPersona || 'You are a high-performance production LLM fine-tuned by CROCPLUS.');
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.95);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [abstainWhenUnsure, setAbstainWhenUnsure] = useState(true);
  const [constrainedJsonOnly, setConstrainedJsonOnly] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [metrics, setMetrics] = useState<{
    latencyMs: number;
    tokensGenerated: number;
    tokensPerSecond: number;
    model: string;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [buildAppModalOpen, setBuildAppModalOpen] = useState(false);
  const [finetuneModalOpen, setFinetuneModalOpen] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading || !currentModel) return;
    setIsLoading(true);
    setError(null);
    setResponse('');
    setMetrics(null);

    try {
      const data = await postJson<ChatResponseData>('/api/chat-model', {
        modelName: currentModel.name,
        systemPersona: systemInstruction,
        prompt,
        temperature,
        topP,
        abstainWhenUnsure,
        constrainedJsonOnly,
      });

      if (data.success) {
        setResponse(data.output);
        setMetrics(data.metrics);
      } else {
        setError('Failed to generate response from model.');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(response).catch(() => {});
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  if (!currentModel) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
          <Bot className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">No Models Available</h2>
        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
          Create or train a model first using the LLM Builder Wizard or the ₹0 Free Studio before testing.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Interactive Inference Arena
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Model Playground
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Prompt, evaluate, and benchmark real inference with your trained models.
          </p>
        </div>

        {/* Model Selector Pill & Quick Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <label htmlFor="model-select" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Active Model:
            </label>
            <select
              id="model-select"
              value={currentModel?.id}
              onChange={(e) => {
                const m = models.find((item) => item.id === e.target.value);
                if (m) {
                  onSelectModel(m);
                  setSystemInstruction(m.systemPersona);
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.version} • {m.parametersB}B)
                </option>
              ))}
            </select>
          </div>

          {currentModel && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBuildAppModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Build App</span>
              </button>

              <button
                type="button"
                onClick={() => setFinetuneModalOpen(true)}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Fine-Tune Kit</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Chat & Prompt Interface */}
        <div className="lg:col-span-2 space-y-4">
          {/* Prompt Input Box */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="prompt-input" className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-blue-600" />
                <span>Input Prompt</span>
              </label>
              <button
                type="button"
                onClick={() => setPrompt('')}
                className="text-xs text-neutral-400 hover:text-neutral-600 flex items-center gap-1 cursor-pointer"
                aria-label="Clear input prompt"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            <textarea
              id="prompt-input"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter instructions, code snippet, or reasoning query..."
              className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/70 text-sm text-neutral-900 dark:text-white outline-none focus:border-blue-500 resize-none font-mono"
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-neutral-400">
                Context window: {(currentModel.contextWindow / 1024).toFixed(0)}k tokens available
              </span>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                {isLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Streaming...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Run Inference</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Response Box */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 min-h-[260px] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold text-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                    {currentModel.name} Output
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                    {currentModel.precision.toUpperCase()}
                  </span>
                </div>

                {response && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-xs flex items-center gap-1 cursor-pointer"
                      aria-label="Copy model response to clipboard"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>

                    <button
                      onClick={() => onSendToArena(currentModel, prompt)}
                      className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-xs flex items-center gap-1 cursor-pointer"
                      aria-label="Send to comparison arena"
                    >
                      <LayoutGrid className="w-3.5 h-3.5 text-purple-500" />
                      <span>Compare</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Error Alert with Retry */}
              {error && (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Inference Error</div>
                      <div className="mt-0.5">{error}</div>
                    </div>
                  </div>
                  <button
                    onClick={handleGenerate}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Text content */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3 text-neutral-400">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs">Generating response with KV-cache retrieval...</span>
                </div>
              ) : response ? (
                <div className="text-xs text-neutral-800 dark:text-neutral-200 font-mono whitespace-pre-wrap leading-relaxed max-h-[360px] overflow-y-auto">
                  {response}
                </div>
              ) : !error ? (
                <div className="text-center py-16 text-xs text-neutral-400">
                  Click <span className="font-semibold text-blue-600">Run Inference</span> to test the model output.
                </div>
              ) : null}
            </div>

            {/* Metrics Footer */}
            {metrics && (
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Latency: {metrics.latencyMs}ms</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>Speed: {metrics.tokensPerSecond} tok/s</span>
                  </span>
                </div>
                <span>Tokens: {metrics.tokensGenerated}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Hyperparameters & Persona Control */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              System Persona & Context
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="system-instruction" className="text-xs text-neutral-700 dark:text-neutral-300">
                System Instruction:
              </label>
              <textarea
                id="system-instruction"
                rows={3}
                value={systemInstruction}
                onChange={(e) => setSystemInstruction(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/70 text-xs font-mono resize-none outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Sampling Hyperparameters
            </h2>

            {/* Temperature */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-700 dark:text-neutral-300">Temperature</span>
                <span className="font-mono text-neutral-500">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.5"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
                aria-label="Sampling temperature"
              />
              <span className="text-[10px] text-neutral-400">Higher = more creative, Lower = deterministic</span>
            </div>

            {/* Top-P Nucleus */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-700 dark:text-neutral-300">Top-P (Nucleus)</span>
                <span className="font-mono text-neutral-500">{topP.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
                aria-label="Nucleus sampling top-p"
              />
              <span className="text-[10px] text-neutral-400">Tokens comprising top P probability mass</span>
            </div>

            {/* Max Output Tokens */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-700 dark:text-neutral-300">Max Tokens</span>
                <span className="font-mono text-neutral-500">{maxTokens}</span>
              </div>
              <input
                type="range"
                min="64"
                max="4096"
                step="64"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600"
                aria-label="Max output tokens"
              />
            </div>

            {/* Quality & Decoding Controls */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs">
                <input
                  type="checkbox"
                  checked={abstainWhenUnsure}
                  onChange={(e) => setAbstainWhenUnsure(e.target.checked)}
                  className="rounded text-blue-600 accent-blue-600 cursor-pointer"
                />
                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Abstain When Unsure (96% Gate)
                </span>
              </label>
              <p className="text-[10px] text-neutral-400 pl-5 leading-tight">
                Instead of hallucinating low-probability tokens, honestly halts and notes uncertainty.
              </p>

              <label className="flex items-center gap-2 cursor-pointer select-none text-xs pt-1">
                <input
                  type="checkbox"
                  checked={constrainedJsonOnly}
                  onChange={(e) => setConstrainedJsonOnly(e.target.checked)}
                  className="rounded text-blue-600 accent-blue-600 cursor-pointer"
                />
                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Constrained Output (Strict JSON)
                </span>
              </label>
              <p className="text-[10px] text-neutral-400 pl-5 leading-tight">
                Enforces grammar masking so all decoded tokens conform strictly to JSON schema.
              </p>
            </div>
          </div>
        </div>
      </div>

      {currentModel && (
        <>
          <BuildAppModal
            model={currentModel}
            isOpen={buildAppModalOpen}
            onClose={() => setBuildAppModalOpen(false)}
            certification={currentModel.certification}
          />
          <FinetuneKitModal
            model={currentModel}
            isOpen={finetuneModalOpen}
            onClose={() => setFinetuneModalOpen(false)}
          />
        </>
      )}
    </div>
  );
};
