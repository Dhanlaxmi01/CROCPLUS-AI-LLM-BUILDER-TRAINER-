import React, { useState } from 'react';
import { 
  Sparkles, 
  Zap, 
  Clock, 
  ThumbsUp, 
  GitCompare,
  AlertTriangle,
  Bot
} from 'lucide-react';
import { LLMArchitecture } from '../types';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';

interface ModelComparisonArenaProps {
  models: LLMArchitecture[];
  initialModelA?: LLMArchitecture;
  initialPrompt?: string;
}

interface ModelComparisonResult {
  name: string;
  version: string;
  output: string;
  latencyMs: number;
  tokens: number;
  score: number;
}

interface CompareResponse {
  success: boolean;
  simulated?: boolean;
  comparison?: {
    modelA: ModelComparisonResult;
    modelB: ModelComparisonResult;
  };
  error?: string;
}

export const ModelComparisonArena: React.FC<ModelComparisonArenaProps> = ({
  models,
  initialModelA,
  initialPrompt = 'Write a thread-safe LRU Cache in Python with O(1) get and put operations, including unit tests.',
}) => {
  const [modelAId, setModelAId] = useState(initialModelA?.id || models[0]?.id || '');
  const [modelBId, setModelBId] = useState(models[1]?.id || models[0]?.id || '');
  const [prompt, setPrompt] = useState(initialPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [resultA, setResultA] = useState<ModelComparisonResult | null>(null);
  const [resultB, setResultB] = useState<ModelComparisonResult | null>(null);
  const [voted, setVoted] = useState<'A' | 'B' | null>(null);

  const modelA = models.find((m) => m.id === modelAId) || models[0];
  const modelB = models.find((m) => m.id === modelBId) || models[1] || models[0];

  const handleCompare = async () => {
    if (!prompt.trim() || isLoading || !modelA || !modelB) return;
    setIsLoading(true);
    setError(null);
    setResultA(null);
    setResultB(null);
    setVoted(null);

    try {
      const data = await postJson<CompareResponse>('/api/compare-models', {
        modelA: { name: modelA.name, version: modelA.version, specialty: modelA.description },
        modelB: { name: modelB.name, version: modelB.version, specialty: modelB.description },
        prompt,
      });

      if (data.success && data.comparison) {
        setResultA(data.comparison.modelA);
        setResultB(data.comparison.modelB);
      } else {
        setError(data.error || 'Failed to compare models');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setIsLoading(false);
    }
  };

  if (!models || models.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
          <Bot className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">No Models Available</h2>
        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
          Create or train at least one model first using the LLM Builder Wizard or ₹0 Free Studio to compare outputs.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
              Model Comparison Arena
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Side-by-Side Model Evaluation
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Compare model output quality, latency, and token density across different architectures or version checkpoints.
          </p>
        </div>

        {/* Action button */}
        <button
          onClick={handleCompare}
          disabled={isLoading || !prompt.trim()}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          aria-label="Run side-by-side comparison"
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Evaluating Both Models...</span>
            </>
          ) : (
            <>
              <GitCompare className="w-3.5 h-3.5" />
              <span>Run Comparison</span>
            </>
          )}
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleCompare}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
            aria-label="Retry comparison"
          >
            Retry
          </button>
        </div>
      )}

      {/* Shared Prompt Input */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="comparison-prompt" className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Benchmark Evaluation Query</span>
          </label>
          <div className="text-[11px] text-neutral-400">
            Same prompt evaluated simultaneously on both candidate models
          </div>
        </div>

        <textarea
          id="comparison-prompt"
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter prompt to compare..."
          className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/70 text-sm text-neutral-900 dark:text-white outline-none focus:border-purple-500 resize-none font-mono"
        />
      </div>

      {/* Dual Column Arena */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model A Card */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Model A Selector */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Candidate A
                </span>
                <select
                  value={modelAId}
                  onChange={(e) => setModelAId(e.target.value)}
                  className="block mt-1 text-sm font-bold text-neutral-900 dark:text-white bg-transparent outline-none cursor-pointer"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.version} • {m.parametersB}B)
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[10px] bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded text-neutral-600 dark:text-neutral-300">
                {modelA?.architectureType}
              </span>
            </div>

            {/* Output */}
            {isLoading ? (
              <div className="py-16 text-center text-xs text-neutral-400">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Generating response...
              </div>
            ) : resultA ? (
              <div className="text-xs text-neutral-800 dark:text-neutral-200 font-mono whitespace-pre-wrap leading-relaxed max-h-[360px] overflow-y-auto">
                {resultA.output}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-neutral-400">
                Waiting for comparison run...
              </div>
            )}
          </div>

          {/* Model A Footer / Metrics */}
          {resultA && (
            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-neutral-500 dark:text-neutral-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{resultA.latencyMs}ms</span>
                </span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>{resultA.tokens} tokens</span>
                </span>
              </div>

              <button
                onClick={() => setVoted('A')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  voted === 'A'
                    ? 'bg-blue-600 text-white'
                    : 'border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{voted === 'A' ? 'Preferred Candidate' : 'Vote A'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Model B Card */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Model B Selector */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Candidate B
                </span>
                <select
                  value={modelBId}
                  onChange={(e) => setModelBId(e.target.value)}
                  className="block mt-1 text-sm font-bold text-neutral-900 dark:text-white bg-transparent outline-none cursor-pointer"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.version} • {m.parametersB}B)
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[10px] bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded text-neutral-600 dark:text-neutral-300">
                {modelB?.architectureType}
              </span>
            </div>

            {/* Output */}
            {isLoading ? (
              <div className="py-16 text-center text-xs text-neutral-400">
                <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Generating response...
              </div>
            ) : resultB ? (
              <div className="text-xs text-neutral-800 dark:text-neutral-200 font-mono whitespace-pre-wrap leading-relaxed max-h-[360px] overflow-y-auto">
                {resultB.output}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-neutral-400">
                Waiting for comparison run...
              </div>
            )}
          </div>

          {/* Model B Footer / Metrics */}
          {resultB && (
            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-neutral-500 dark:text-neutral-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{resultB.latencyMs}ms</span>
                </span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>{resultB.tokens} tokens</span>
                </span>
              </div>

              <button
                onClick={() => setVoted('B')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  voted === 'B'
                    ? 'bg-purple-600 text-white'
                    : 'border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{voted === 'B' ? 'Preferred Candidate' : 'Vote B'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
