import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Filter, 
  Sliders, 
  AlertTriangle
} from 'lucide-react';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';

interface CleanDataMetrics {
  minHashLshBuckets: number;
  semDeDupSimilarityThreshold: number;
  fastTextLanguageFilterAcc: string;
  heuristicsPassRate: string;
}

interface CleanDataResponse {
  success: boolean;
  rawTokensB: number;
  cleanTokensB: number;
  discardedTokensB: number;
  deduplicationRatePct: number;
  lowQualityPerplexityRemovedPct: number;
  piiScrubbedCount: number;
  qualityScorePct: number;
  metrics: CleanDataMetrics;
  verdict: string;
  error?: string;
}

interface ActiveDatasetState {
  cleanTokensB: number;
  discardedTokensB: number;
  dedupPct: number;
  lowQualityPct: number;
  piiScrubbed: string;
  qualityScore: number;
}

export const DataQualityStudio: React.FC = () => {
  const [rawTokens, setRawTokens] = useState(500);
  const [domain, setDomain] = useState('Hindi, Hinglish & Multilingual Web Corpus');
  const [dedupThreshold, setDedupThreshold] = useState(0.85);
  const [perplexityThreshold, setPerplexityThreshold] = useState(120);
  const [enablePiiScrubber, setEnablePiiScrubber] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDataset, setActiveDataset] = useState<ActiveDatasetState>({
    cleanTokensB: 335.8,
    discardedTokensB: 164.2,
    dedupPct: 34.2,
    lowQualityPct: 12.8,
    piiScrubbed: '72.5M entities',
    qualityScore: 96.4,
  });

  const handleCleanData = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = await postJson<CleanDataResponse>('/api/clean-data', {
        rawTokensB: rawTokens,
        domain,
      });

      if (data.success) {
        setActiveDataset({
          cleanTokensB: data.cleanTokensB,
          discardedTokensB: data.discardedTokensB,
          dedupPct: data.deduplicationRatePct,
          lowQualityPct: data.lowQualityPerplexityRemovedPct,
          piiScrubbed: `${(data.piiScrubbedCount / 1e6).toFixed(1)}M entities`,
          qualityScore: data.qualityScorePct,
        });
      } else {
        setError(data.error || 'Failed to curate dataset');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              Data Quality & Curation Engine
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Data Quality Studio
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            "Data quality: sabse bada factor. Clean, deduplicated, diverse data &gt; zyada lekin kachra data."
          </p>
        </div>

        <button
          onClick={handleCleanData}
          disabled={isProcessing}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          {isProcessing ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Deduplicating & Sanitizing...</span>
            </>
          ) : (
            <>
              <Filter className="w-3.5 h-3.5" />
              <span>Run MinHash Curation Pipeline</span>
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
            onClick={handleCleanData}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
            aria-label="Retry curation"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hero Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Raw Input Volume</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{rawTokens}B Tokens</div>
          <span className="text-[10px] text-neutral-400">Unfiltered web crawl / docs</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Clean High-Entropy Yield</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {activeDataset.cleanTokensB}B Tokens
          </div>
          <span className="text-[10px] text-emerald-500 font-semibold">100% Pretrain-Ready</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Duplicates Purged</div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
            {activeDataset.dedupPct}% Removed
          </div>
          <span className="text-[10px] text-neutral-400">MinHash LSH & SemDeDup</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Data Quality Index</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {activeDataset.qualityScore} / 100
          </div>
          <span className="text-[10px] text-blue-500 font-semibold">Grade A+ (FineWeb-Edu standard)</span>
        </div>
      </div>

      {/* Main 2-column curation interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Pipeline stages & Visual yield breakdown */}
        <div className="lg:col-span-2 space-y-6">
          {/* Visual Yield Bar */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center justify-between">
              <span>Data Sanitization & Yield Breakdown</span>
              <span className="text-xs text-neutral-500 font-normal">
                {activeDataset.cleanTokensB}B Clean ({Math.round((activeDataset.cleanTokensB / rawTokens) * 100)}% yield)
              </span>
            </h3>

            {/* Segmented bar */}
            <div className="w-full h-4 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden flex">
              <div 
                className="h-full bg-emerald-500" 
                style={{ width: `${(activeDataset.cleanTokensB / rawTokens) * 100}%` }}
                title="Clean High-Quality Tokens"
              ></div>
              <div 
                className="h-full bg-rose-500" 
                style={{ width: `${activeDataset.dedupPct}%` }}
                title="Duplicates & Spam"
              ></div>
              <div 
                className="h-full bg-amber-500" 
                style={{ width: `${activeDataset.lowQualityPct}%` }}
                title="Perplexity & Junk Filter"
              ></div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-neutral-700 dark:text-neutral-300">Clean Tokens ({activeDataset.cleanTokensB}B)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="text-neutral-700 dark:text-neutral-300">MinHash Duplicates ({activeDataset.dedupPct}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-neutral-700 dark:text-neutral-300">Low-PPL Junk ({activeDataset.lowQualityPct}%)</span>
              </div>
            </div>
          </div>

          {/* Curation Pipeline Stages */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Deep Curation Filtering Steps</span>
            </h3>

            <div className="space-y-3">
              {/* Step 1 */}
              <div className="p-3.5 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-850/60 flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      MinHash LSH & SemDeDup (Exact + Semantic Deduplication)
                    </span>
                    <span className="text-[10px] bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded font-semibold">
                      -34.2% Junk
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    Splits documents into 5-gram shingles, indexes across 128 MinHash permutations, and clusters semantic duplicates at 0.85 cosine similarity. Eliminates synthetic repetition loops.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-3.5 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-850/60 flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      KenLM & CCNet Perplexity Heuristic Quality Filtering
                    </span>
                    <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded font-semibold">
                      -12.8% Unnatural
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    Evaluates perplexity under a 5-gram language model. Discards SEO keyword spam, HTML scraps, automated boilerplate, and corrupted OCR text.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-3.5 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-850/60 flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      Indian & Multilingual PII & Credential Sanitization
                    </span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded font-semibold">
                      {activeDataset.piiScrubbed} Scrubbed
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    Detects and redacts Aadhaar IDs, PAN numbers, Indian phone numbers, emails, passwords, and private API keys before tokenization.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Curation Controls & Dataset Preset */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
            <Sliders className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Curation Thresholds
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Data Domain & Target Focus
            </label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white"
            >
              <option value="Hindi, Hinglish & Multilingual Web Corpus">Hindi, Hinglish & Multilingual Web Corpus</option>
              <option value="Code & Technical Reasoning (GitHub/StackOverflow)">Code & Technical Reasoning (GitHub/StackOverflow)</option>
              <option value="STEM, Mathematics & High-Entropy Textbooks">STEM, Mathematics & High-Entropy Textbooks</option>
              <option value="Conversational Dialogues & Instruction Pairs">Conversational Dialogues & Instruction Pairs</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Dataset Ingestion Volume (Tokens)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="50"
                max="5000"
                step="50"
                value={rawTokens}
                onChange={(e) => setRawTokens(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs font-bold text-neutral-900 dark:text-white"
              />
              <span className="text-xs text-neutral-400 font-bold">Billion</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-600 dark:text-neutral-400">MinHash Deduplication Strictness</span>
              <span className="font-semibold text-emerald-600">{dedupThreshold}</span>
            </div>
            <input
              type="range"
              min="0.70"
              max="0.95"
              step="0.05"
              value={dedupThreshold}
              onChange={(e) => setDedupThreshold(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-600 dark:text-neutral-400">Max Perplexity Cutoff</span>
              <span className="font-semibold text-emerald-600">{perplexityThreshold}</span>
            </div>
            <input
              type="range"
              min="80"
              max="200"
              step="10"
              value={perplexityThreshold}
              onChange={(e) => setPerplexityThreshold(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={enablePiiScrubber}
              onChange={(e) => setEnablePiiScrubber(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
            />
            <span className="text-neutral-800 dark:text-neutral-200 font-medium">
              Enable Strict Indian PII Scrubber (Aadhaar / PAN)
            </span>
          </label>

          {/* Golden Rule Callout */}
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-1">
            <div className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
              The Golden Rule of LLMs
            </div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
              "Clean, deduplicated, diverse data &gt; zyada lekin kachra data." High-quality filtered 300B tokens outperform 1 Trillion dirty tokens on MMLU and reasoning tasks every time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
