import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Globe,
  AlertTriangle
} from 'lucide-react';
import { postJson, describeError } from '../lib/api';
import { SimulationBadge } from './SimulationBadge';

interface TokenInfo {
  text: string;
  id: number;
}

interface TokenizerResult {
  tokenCount: number;
  fertilityRatio: number;
  tokens: TokenInfo[];
  efficiencyRating: string;
}

interface TokenizeResponse {
  success: boolean;
  simulated?: boolean;
  text: string;
  vocabSize: number;
  wordCount?: number;
  crocIndicTokenizer: TokenizerResult;
  standardBaselineTokenizer: TokenizerResult;
  compressionAdvantagePct: number;
  speedupFactor: number;
  recommendation: string;
  error?: string;
}

export const TokenizerStudio: React.FC = () => {
  const [inputText, setInputText] = useState(
    'नमस्ते दोस्तों! आज हम CROCPLUS में नया LLM ट्रेन कर रहे हैं। Model ka loss bohot low ho gaya hai!'
  );
  const [vocabSize, setVocabSize] = useState(128256);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenData, setTokenData] = useState<TokenizeResponse | null>(null);

  const fetchTokenization = async (textToTokenize: string) => {
    if (!textToTokenize.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await postJson<TokenizeResponse>('/api/tokenize-preview', {
        text: textToTokenize,
        vocabSize,
      });
      if (data.success) {
        setTokenData(data);
      } else {
        setError(data.error || 'Failed to tokenize text');
      }
    } catch (err: unknown) {
      setError(describeError(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTokenization(inputText);
  }, [vocabSize]);

  const handleTestSample = (sample: string) => {
    setInputText(sample);
    fetchTokenization(sample);
  };

  // Color palette for token chips
  const tokenColors = [
    'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border-blue-300 dark:border-blue-700',
    'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200 border-purple-300 dark:border-purple-700',
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
    'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200 border-amber-300 dark:border-amber-700',
    'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 border-rose-300 dark:border-rose-700',
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700',
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Subword Vocabulary Architecture
            </span>
            <SimulationBadge />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              BPE Tokenizer Studio (Indic & Hinglish)
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            "Tokenizer: BPE jaisa tokenizer, apni language (Hindi/Hinglish) ke hisaab se train karo, warna model inefficient hoga."
          </p>
        </div>

        <button
          onClick={() => fetchTokenization(inputText)}
          disabled={isLoading}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Tokenizing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze Token Fertility</span>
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
            onClick={() => fetchTokenization(inputText)}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
            aria-label="Retry tokenization"
          >
            Retry
          </button>
        </div>
      )}

      {/* Input Box & Quick Samples */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-blue-600" />
            <span>Input Text for Tokenization Inspection</span>
          </label>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-neutral-400">Quick Samples:</span>
            <button
              onClick={() => handleTestSample('नमस्ते भारत! हमारा AI मॉडल पूरी तरह से भारतीय भाषाओं के लिए तैयार है।')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Hindi Pure
            </button>
            <span className="text-neutral-300">•</span>
            <button
              onClick={() => handleTestSample('arre yaar model training bohot fast ho rahi hai, zero loss spikes!')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Hinglish
            </button>
            <span className="text-neutral-300">•</span>
            <button
              onClick={() => handleTestSample('def train_croc_llm(data, lr=3e-4): # FastAttention aur GQA use karo')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Code + Hinglish
            </button>
          </div>
        </div>

        <textarea
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type Hindi, Hinglish, English or Code..."
          className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/70 text-sm text-neutral-900 dark:text-white outline-none focus:border-blue-500 font-mono resize-none"
        />

        <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
          <span>Words count: <strong>{tokenData?.wordCount || 1}</strong> words</span>
          <div className="flex items-center gap-2">
            <span>Vocabulary Size:</span>
            <select
              value={vocabSize}
              onChange={(e) => setVocabSize(Number(e.target.value))}
              className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 font-bold"
            >
              <option value={32000}>32,000 (Standard)</option>
              <option value={64000}>64,000 (Indic Extended)</option>
              <option value={128256}>128,256 (CROC Frontier)</option>
              <option value={256000}>256,000 (Massive Multilingual)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Comparison: CROC Indic-BPE vs Standard English Baseline */}
      {tokenData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: CROC Indic-BPE (Optimized) */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border-2 border-emerald-500/80 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  CROC Indic-BPE (Language Optimized)
                </span>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white mt-1">
                  Native Devanagari & Hinglish Morphemes
                </h3>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {tokenData.crocIndicTokenizer.tokenCount}
                </span>
                <span className="text-[10px] text-neutral-400 block">Total Tokens</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <span className="text-[10px] text-neutral-500 block">Token Fertility</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {tokenData.crocIndicTokenizer.fertilityRatio} tok/word
                </span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <span className="text-[10px] text-neutral-500 block">Cost Reduction</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  -{tokenData.compressionAdvantagePct}% Cheaper
                </span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <span className="text-[10px] text-neutral-500 block">Generation Speed</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {tokenData.speedupFactor}x Faster
                </span>
              </div>
            </div>

            {/* Tokenized Chips visualization */}
            <div>
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
                Color-Coded Token Sequence:
              </span>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 max-h-48 overflow-y-auto">
                {tokenData.crocIndicTokenizer.tokens.map((tok: TokenInfo, idx: number) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono font-medium border ${
                      tokenColors[idx % tokenColors.length]
                    }`}
                  >
                    <span>{tok.text}</span>
                    <span className="text-[9px] opacity-60">#{tok.id}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Standard Baseline BPE (Un-optimized) */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                  Standard English Baseline (Generic BPE)
                </span>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white mt-1">
                  Fragmented Byte-Fallback
                </h3>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                  {tokenData.standardBaselineTokenizer.tokenCount}
                </span>
                <span className="text-[10px] text-neutral-400 block">Total Tokens</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                <span className="text-[10px] text-neutral-500 block">Token Fertility</span>
                <span className="font-bold text-rose-700 dark:text-rose-300">
                  {tokenData.standardBaselineTokenizer.fertilityRatio} tok/word
                </span>
              </div>
              <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                <span className="text-[10px] text-neutral-500 block">Bloat Penalty</span>
                <span className="font-bold text-rose-600">
                  +{Math.round((tokenData.standardBaselineTokenizer.tokenCount / tokenData.crocIndicTokenizer.tokenCount) * 100 - 100)}%
                </span>
              </div>
              <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                <span className="text-[10px] text-neutral-500 block">Inference Speed</span>
                <span className="font-bold text-neutral-600 dark:text-neutral-400">
                  Sluggish (High KV)
                </span>
              </div>
            </div>

            {/* Tokenized Chips visualization */}
            <div>
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
                Fragmented Token Sequence (Broken into byte pieces):
              </span>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 max-h-48 overflow-y-auto">
                {tokenData.standardBaselineTokenizer.tokens.map((tok: TokenInfo, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-mono border bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                  >
                    <span>{tok.text}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Why This Matters Callout */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white space-y-2">
        <h4 className="text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Why Custom Tokenizer Training is Critical for Indic & Hinglish</span>
        </h4>
        <p className="text-xs text-blue-100 leading-relaxed">
          Standard tokenizers (like GPT-4 and LLaMA) allocate 98% of their vocabulary to English and code. For Indian languages, characters get split into 3 to 5 raw byte tokens each. Training a specialized BPE tokenizer with 128k vocabulary puts full Hindi syllables in the dictionary, cutting inference costs by 70% and allowing 3x longer context in the same 128k window!
        </p>
      </div>
    </div>
  );
};
