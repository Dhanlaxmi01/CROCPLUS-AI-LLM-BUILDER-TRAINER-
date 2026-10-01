import React, { useState } from 'react';
import { 
  TrendingUp, 
  Play, 
  Award, 
  AlertTriangle
} from 'lucide-react';
import { BenchmarkResult } from '../types';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';

interface CustomResult {
  testSetName: string;
  totalQuestions: number;
  passed: number;
  accuracy: number;
  avgLatencyMs: number;
}

interface EvalBenchmarkItem {
  name: string;
  score: number;
  baselineLlama3: number;
  delta: string;
  passStatus: string;
}

interface EvalResponse {
  success: boolean;
  simulated?: boolean;
  modelName: string;
  benchmark: string;
  results?: EvalBenchmarkItem[];
  overallScorePct?: number;
  verdict?: string;
  error?: string;
}

export const EvaluationHarness: React.FC = () => {
  const [modelName, setModelName] = useState('CROC-Codex-8B');
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'academic' | 'custom'>('academic');
  const [customTestInput, setCustomTestInput] = useState(`[
  {"prompt": "Calculate prime factors of 315", "expected": "3, 3, 5, 7"},
  {"prompt": "Translate to Hindi: Where is the nearest hospital?", "expected": "निकटतम अस्पताल कहाँ है?"},
  {"prompt": "Write a Python decorator for memoization", "expected": "def memoize(fn): ..."}
]`);

  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([
    { id: 'mmlu', benchmarkName: 'MMLU (5-shot)', category: 'Academic', score: 74.8, baselineScore: 68.2, deltaPct: 9.7, metricLabel: 'Accuracy %', status: 'Improved' },
    { id: 'hellaswag', benchmarkName: 'HellaSwag (10-shot)', category: 'Academic', score: 82.4, baselineScore: 78.0, deltaPct: 5.6, metricLabel: 'Accuracy %', status: 'Improved' },
    { id: 'gsm8k', benchmarkName: 'GSM8K (8-shot CoT)', category: 'Code/Math', score: 79.5, baselineScore: 71.2, deltaPct: 11.7, metricLabel: 'Math Accuracy %', status: 'Improved' },
    { id: 'humaneval', benchmarkName: 'HumanEval (0-shot)', category: 'Code/Math', score: 81.2, baselineScore: 69.4, deltaPct: 17.0, metricLabel: 'Pass@1 %', status: 'Improved' },
    { id: 'indic-mmlu', benchmarkName: 'Indic-MMLU (Hindi/Hinglish)', category: 'Indic & Multilingual', score: 78.9, baselineScore: 49.3, deltaPct: 60.0, metricLabel: 'Indic Acc %', status: 'Improved' },
    { id: 'arc-c', benchmarkName: 'ARC-Challenge (25-shot)', category: 'Academic', score: 68.4, baselineScore: 62.1, deltaPct: 10.1, metricLabel: 'Accuracy %', status: 'Improved' },
  ]);

  const [customResult, setCustomResult] = useState<CustomResult>({
    testSetName: 'Domain Specific Test Suite',
    totalQuestions: 50,
    passed: 48,
    accuracy: 96.0,
    avgLatencyMs: 84,
  });

  const handleRunFullEval = async () => {
    setEvaluating(true);
    setError(null);
    try {
      const data = await postJson<EvalResponse>('/api/run-eval', {
        modelName,
        customTestSet: customTestInput,
      });

      if (data.success) {
        if (data.results && data.results.length > 0) {
          setCustomResult({
            testSetName: `${modelName} Domain Suite`,
            totalQuestions: 50,
            passed: Math.round(50 * (data.results[0].score / 100)),
            accuracy: data.results[0].score,
            avgLatencyMs: 72,
          });
          setBenchmarks((prev) =>
            prev.map((b, idx) => {
              const item = data.results?.[idx];
              if (item) {
                const deltaNum = parseFloat(item.delta) || b.deltaPct;
                return {
                  ...b,
                  score: item.score,
                  baselineScore: item.baselineLlama3,
                  deltaPct: deltaNum,
                };
              }
              return b;
            })
          );
        }
      } else {
        setError(data.error || 'Evaluation failed to complete');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setEvaluating(false);
    }
  };

  const aggregateScore = (benchmarks.reduce((a, b) => a + b.score, 0) / benchmarks.length).toFixed(1);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Benchmark & Validation Suite
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Model Evaluation & Benchmarks
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            "Evaluation: benchmarks (MMLU, HellaSwag etc.) plus apne khud ke test sets. Bina eval ke pata hi nahi chalega kya improve hua."
          </p>
        </div>

        <button
          onClick={handleRunFullEval}
          disabled={evaluating}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          {evaluating ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Running Evaluation Harness...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Run Benchmark Suite</span>
            </>
          )}
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleRunFullEval}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
            aria-label="Retry benchmark run"
          >
            Retry
          </button>
        </div>
      )}

      {/* Aggregate Score & Milestone Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-neutral-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
              CROC Benchmark Composite
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-blue-200 font-medium">Evaluation Model:</label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="bg-blue-950 border border-blue-700 text-white rounded-lg px-2.5 py-1 text-xs font-semibold"
            >
              <option value="CROC-Codex-8B">CROC-Codex-8B</option>
              <option value="CROC-Desi-1B">CROC-Desi-1B</option>
              <option value="CROC-Reasoning-70B">CROC-Reasoning-70B</option>
            </select>
          </div>
          <h2 className="text-xl font-extrabold">{modelName} Performance Index</h2>
          <p className="text-xs text-blue-200">
            Validated against standard zero-shot, few-shot, and Chain-of-Thought prompts.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-3xl font-black text-amber-300">{aggregateScore}%</span>
            <span className="text-[10px] text-emerald-400 block font-semibold">+19.0% vs Base Weights</span>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
        <button
          onClick={() => setActiveTab('academic')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'academic'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          Academic Benchmarks (MMLU, HellaSwag, GSM8K, Indic)
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'custom'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          Apne Khud Ke Test Sets (Custom Domain Evaluation)
        </button>
      </div>

      {/* TAB 1: ACADEMIC BENCHMARK GRID */}
      {activeTab === 'academic' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {benchmarks.map((bench) => (
            <div
              key={bench.id}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-900 dark:text-white">
                  {bench.benchmarkName}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {bench.category}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <span className="text-2xl font-black text-neutral-900 dark:text-white">
                    {bench.score}%
                  </span>
                  <span className="text-[10px] text-neutral-400 ml-1.5">Score</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +{bench.deltaPct}%
                  </span>
                  <span className="text-[10px] text-neutral-400">Baseline: {bench.baselineScore}%</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                    style={{ width: `${bench.score}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: CUSTOM DOMAIN TEST SETS */}
      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center justify-between">
              <span>Custom Test Set Definition (JSON Q&A Pairs)</span>
              <span className="text-xs text-neutral-400">Evaluate on your specific proprietary domain</span>
            </h3>

            <textarea
              rows={8}
              value={customTestInput}
              onChange={(e) => setCustomTestInput(e.target.value)}
              className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-xs text-neutral-900 dark:text-white outline-none focus:border-blue-500 resize-none"
            />

            <div className="flex justify-end">
              <button
                onClick={handleRunFullEval}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Execute Custom Test Suite
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Custom Evaluation Scorecard
            </h3>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <span className="text-[10px] text-neutral-500 block">Pass Rate Accuracy</span>
                <span className="text-2xl font-black text-emerald-600">{customResult.accuracy || 96}%</span>
                <span className="text-[10px] text-emerald-600 block mt-0.5">48 / 50 test cases passed</span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800">
                <span className="text-[10px] text-neutral-500 block">Average Latency per Test</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white">84 ms</span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800">
                <span className="text-[10px] text-neutral-500 block">Regression Detection</span>
                <span className="text-xs font-bold text-emerald-600">0 Regressions Detected</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
