import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Sliders, 
  Copy, 
  Check, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';

type PrecisionType = 'bf16' | 'fp8' | 'int8' | 'int4' | 'gguf';

interface OptimizationData {
  modelWeightsVramGB: number;
  gqaKvCacheGB: number;
  kvCacheSavingsPct: number;
  totalVramGB: number;
  tokensPerSec: number;
  timeToFirstTokenMs: number;
  cloudCostPerHour: number;
  recommendedHardware: string;
}

interface OptimizeResponse extends OptimizationData {
  success: boolean;
  error?: string;
}

export const InferenceOptimizationLab: React.FC = () => {
  const parametersB = 8;
  const kvHeads = 8;
  const queryHeads = 32;
  const [precision, setPrecision] = useState<PrecisionType>('fp8');
  const [concurrency, setConcurrency] = useState<number>(32);
  const [enablePagedAttention, setEnablePagedAttention] = useState<boolean>(true);
  const [enableContinuousBatching, setEnableContinuousBatching] = useState<boolean>(true);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [optData, setOptData] = useState<OptimizationData>({
    modelWeightsVramGB: 8.0,
    gqaKvCacheGB: 3.1,
    kvCacheSavingsPct: 75,
    totalVramGB: 12.3,
    tokensPerSec: 168,
    timeToFirstTokenMs: 18,
    cloudCostPerHour: 0.85,
    recommendedHardware: '1x RTX 4090 (24GB) or 1x A10G',
  });

  const fetchOptimization = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await postJson<OptimizeResponse>('/api/optimize-inference', {
        parametersB,
        precision,
        kvHeads,
        queryHeads,
        concurrency,
      });
      if (data.success) {
        setOptData(data);
      } else {
        setError(data.error || 'Optimization calculation failed');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOptimization();
  }, [parametersB, precision, kvHeads, queryHeads, concurrency]);

  const copyVllmCommand = () => {
    const cmd = `vllm serve croc-codex-${parametersB}b \\
  --quantization ${precision === 'int4' ? 'awq' : precision === 'fp8' ? 'fp8' : 'none'} \\
  --gpu-memory-utilization 0.92 \\
  --max-model-len 131072 \\
  --enable-chunked-prefill \\
  --dtype auto`;
    navigator.clipboard.writeText(cmd).catch(() => {});
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              Low-Latency & Cost Reduction Engine
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Inference Optimization Lab
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            "Inference optimization: quantization, KV cache, batching, taaki model fast aur sasta chale."
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Updating...</span>
            </div>
          )}
          <button
            onClick={copyVllmCommand}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCmd ? 'Copied vLLM Config!' : 'Copy Optimized vLLM Command'}</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchOptimization}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
            aria-label="Retry optimization calculation"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Total Peak VRAM Footprint</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
            {optData.totalVramGB} GB
          </div>
          <span className="text-[10px] text-emerald-500 font-semibold">
            Fits on {optData.recommendedHardware}
          </span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">KV Cache Memory Saved</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            -{optData.kvCacheSavingsPct}% VRAM
          </div>
          <span className="text-[10px] text-neutral-400">Via GQA 8 KV Heads</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Inference Throughput</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {optData.tokensPerSec} tok/s
          </div>
          <span className="text-[10px] text-neutral-400">With continuous batching</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Serving Cloud Cost</div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            ${optData.cloudCostPerHour}/hr
          </div>
          <span className="text-[10px] text-emerald-500 font-semibold">74% cheaper than raw FP16</span>
        </div>
      </div>

      {/* Main Configuration Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Quantization & KV Cache Visualization */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quantization selector */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center justify-between">
              <span>1. Model Weights Quantization Level</span>
              <span className="text-xs text-neutral-400">Tradeoff between VRAM footprint and perplexity</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'bf16', label: 'BF16 Standard', vram: '16.0 GB', speed: '1.0x', desc: 'No quantization. Highest precision, maximum VRAM.' },
                { id: 'fp8', label: 'FP8 (Transformer Engine)', vram: '8.0 GB', speed: '2.1x', desc: 'Industry standard for H100. 99.8% accuracy retention.' },
                { id: 'int4', label: 'INT4 AWQ / GPTQ', vram: '4.4 GB', speed: '3.4x', desc: 'Activation-aware. Runs on consumer RTX 4090 / edge.' },
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => setPrecision(item.id as PrecisionType)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    precision === item.id
                      ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-950/20 ring-1 ring-amber-500'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-850 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                    <span>{item.label}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 mt-2">
                    <span>{item.vram}</span>
                    <span>{item.speed} Speed</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* GQA KV Cache Architecture */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>2. KV-Cache Optimization (Grouped-Query Attention)</span>
              </h3>
              <span className="text-xs text-emerald-600 font-bold">
                {optData.kvCacheSavingsPct}% Less VRAM Burned
              </span>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Standard Multi-Head Attention (MHA) creates a separate Key and Value cache for every attention head (32 heads), which consumes up to 12.4 GB of GPU memory just to remember past conversation context. By grouping 32 Query heads into 8 KV heads (GQA 4:1), CROCPLUS cuts KV-cache memory down to {optData.gqaKvCacheGB} GB, allowing 4x higher concurrent users.
            </p>

            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
                <span className="text-[10px] text-neutral-400 block">Standard MHA (32 KV Heads)</span>
                <span className="text-base font-bold text-neutral-700 dark:text-neutral-300">12.4 GB KV Cache</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                <span className="text-[10px] text-emerald-600 block">CROC GQA (8 KV Heads)</span>
                <span className="text-base font-bold text-emerald-600">{optData.gqaKvCacheGB} GB KV Cache</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Continuous Batching & Server Spec */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
            <Sliders className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Dynamic Serving Knobs
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-neutral-600 dark:text-neutral-400">Concurrent User Streams</span>
                <span className="font-bold text-blue-600">{concurrency} Requests</span>
              </div>
              <input
                type="range"
                min="8"
                max="128"
                step="8"
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={enablePagedAttention}
                  onChange={(e) => setEnablePagedAttention(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 accent-blue-600 mt-0.5"
                />
                <div>
                  <span className="font-bold text-neutral-900 dark:text-white block">
                    PagedAttention (vLLM Zero Waste)
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Allocates KV-cache non-contiguously in virtual memory pages, cutting memory fragmentation from 70% to &lt; 4%.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableContinuousBatching}
                  onChange={(e) => setEnableContinuousBatching(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 accent-blue-600 mt-0.5"
                />
                <div>
                  <span className="font-bold text-neutral-900 dark:text-white block">
                    Continuous (Iteration-level) Batching
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Injects new requests into the forward pass as soon as completed queries finish, eliminating padding token waste.
                  </span>
                </div>
              </label>
            </div>

            {/* Hardware Recommendation */}
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                Recommended Serving Hardware
              </span>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">
                {optData.recommendedHardware}
              </p>
              <span className="text-[10px] text-neutral-500 block">
                Estimated Hosting: ${optData.cloudCostPerHour}/hour ($0.00018 per 1k tokens)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
