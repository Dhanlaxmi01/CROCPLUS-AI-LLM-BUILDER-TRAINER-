import React, { useState } from 'react';
import { 
  Plus, 
  Mic, 
  Sparkles, 
  ArrowRight, 
  Code, 
  Clock, 
  Database, 
  Cpu, 
  ShieldCheck, 
  GitBranch, 
  Layers, 
  ChevronRight,
  Heart
} from 'lucide-react';

interface HeroHomeProps {
  onStartBuild: (promptText: string) => void;
  onNavigate: (view: string) => void;
}

export const HeroHome: React.FC<HeroHomeProps> = ({ onStartBuild, onNavigate }) => {
  const [prompt, setPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);

  const quickPrompts = [
    {
      title: '₹0 Free Mode (Ek Rupiya Nahi Lagega)',
      prompt: 'Build and train a real custom LLM completely free for ₹0.00 using Google Colab Free T4 (16GB), Kaggle Dual-GPU, and Unsloth 4-bit QLoRA.',
      icon: Heart,
      badge: '100% Free',
      view: 'zero-cost',
    },
    {
      title: '24/7 Multi-Agent Swarm',
      prompt: 'Launch autonomous 10-agent continuous loop (Orchestrator, Collector, Cleaner, Tokenizer, Architecture, Trainer, Evaluator, Debugger, Post-Trainer, Optimizer) to build and refine custom LLM.',
      icon: Sparkles,
      badge: '10 Agents',
      view: 'autonomous-loop',
    },
    {
      title: 'Data Quality: Clean > Kachra',
      prompt: 'Execute MinHash LSH deduplication, perplexity heuristic filter, and Indian PII sanitization on a 500B web scrape corpus.',
      icon: Database,
      badge: 'Data Studio',
      view: 'data-quality',
    },
    {
      title: 'Indic & Hinglish BPE Tokenizer',
      prompt: 'Train a custom 128k BPE subword tokenizer optimized for Hindi and Hinglish token fertility to cut inference cost by 70%.',
      icon: Code,
      badge: 'Tokenizer',
      view: 'tokenizer-studio',
    },
    {
      title: 'Decoder-Only: RoPE, RMSNorm, GQA',
      prompt: 'Configure a Decoder-Only Transformer with RoPE theta=500000, RMSNorm eps=1e-5, Grouped-Query Attention 4:1, and SwiGLU activations.',
      icon: Layers,
      badge: 'Architecture',
    },
    {
      title: 'Post-Training: SFT & DPO / RLHF',
      prompt: 'Run Direct Preference Optimization (DPO) with KL penalty beta=0.1 to align policy for high helpfulness and zero hallucination.',
      icon: Sparkles,
      badge: 'Alignment',
      view: 'post-training',
    },
    {
      title: 'Benchmarks & MMLU / HellaSwag',
      prompt: 'Run full academic evaluation suite on MMLU 5-shot, HellaSwag, GSM8K CoT, and custom enterprise test sets.',
      icon: Clock,
      badge: 'Evaluation',
      view: 'eval-benchmarks',
    },
    {
      title: 'Inference Opt: FP8, INT4 & KV-Cache',
      prompt: 'Optimize inference with FP8 Transformer Engine, INT4 AWQ quantization, and GQA KV-cache compression on vLLM.',
      icon: Cpu,
      badge: 'Optimization',
      view: 'inference-lab',
    },
  ];

interface SpeechEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface WindowWithSpeech {
  SpeechRecognition?: new () => {
    onstart: () => void;
    onresult: (e: SpeechEvent) => void;
    onerror: () => void;
    onend: () => void;
    start: () => void;
  };
  webkitSpeechRecognition?: new () => {
    onstart: () => void;
    onresult: (e: SpeechEvent) => void;
    onerror: () => void;
    onend: () => void;
    start: () => void;
  };
}

  const handleMicClick = () => {
    const win = window as unknown as WindowWithSpeech;
    const SpeechClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechClass) {
      const recognition = new SpeechClass();
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (e: SpeechEvent) => {
        const transcript = e.results[0]?.[0]?.transcript || '';
        setPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } else {
      setIsListening(true);
      setTimeout(() => {
        setPrompt('Build a 7B parameter reasoning LLM with low-latency streaming and 131k context window.');
        setIsListening(false);
      }, 1200);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (prompt.trim()) {
      onStartBuild(prompt.trim());
    } else {
      onStartBuild('Build an advanced 8B parameter production-ready LLM with automated GPU cluster allocation');
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col justify-between max-w-4xl mx-auto px-4 py-8 lg:py-12">
      {/* Top / Center Section */}
      <div className="flex flex-col items-center text-center space-y-6">
        
        {/* Distinctive Star / Sparkle Icon (Google AI Studio aesthetic) */}
        <div className="relative group cursor-pointer" onClick={() => onNavigate('new-llm')}>
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
            {/* Elegant 4-point star SVG */}
            <svg 
              viewBox="0 0 100 100" 
              className="w-14 h-14 sm:w-16 sm:h-16 text-blue-500/80 dark:text-blue-400/90 transition-transform duration-500 group-hover:scale-110 drop-shadow-sm"
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5"
            >
              <path 
                d="M50 5 C50 30 70 50 95 50 C70 50 50 70 50 95 C50 70 30 50 5 50 C30 50 50 30 50 5 Z" 
                className="fill-blue-50/40 dark:fill-blue-950/20"
              />
            </svg>
          </div>
          <div className="absolute inset-0 bg-blue-400/10 rounded-full blur-xl -z-10 group-hover:bg-blue-400/20 transition-all"></div>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-neutral-900 dark:text-white">
            Build your frontier LLMs with CROCPLUS
          </h1>
          <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto font-normal">
            Autonomous LLM architecture synthesis, Chinchilla pre-build training duration estimator, 
            distributed GPU allocation, and encrypted audit-ready telemetry.
          </p>
        </div>

        {/* The Sleek Iridescent Prompt Box (Screenshot 2 exact vibe) */}
        <div className="w-full max-w-2xl mt-4">
          <form 
            onSubmit={handleSubmit}
            className="relative p-[1.5px] rounded-3xl bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-500 shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all focus-within:shadow-indigo-500/25"
          >
            <div className="bg-white dark:bg-neutral-900 rounded-[22px] p-3 sm:p-4 flex flex-col justify-between min-h-[140px] sm:min-h-[160px]">
              {/* Text Input */}
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Describe an LLM and let CROCPLUS do the rest (e.g. 8B code model, 70B biomedical reasoning, MoE 8x7B)..."
                className="w-full bg-transparent resize-none outline-none text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 text-sm sm:text-base leading-relaxed h-20 sm:h-24"
              />

              {/* Action Bar Inside Prompt Box */}
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
                {/* Left attachment button */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPrompt((p) => p + ' [Dataset: HuggingFace FineWeb-Edu 250B tokens, Precision: BF16, FlashAttention-3]');
                    }}
                    title="Attach Dataset / Hyperparameters"
                    className="w-8 h-8 rounded-full border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className="hidden sm:inline text-[11px] text-neutral-400">
                    Press Enter to calculate timeline & architecture
                  </span>
                </div>

                {/* Right buttons: Mic & Sparkle Submit */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMicClick}
                    title="Dictate prompt"
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                      isListening
                        ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 animate-pulse'
                        : 'border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  <button
                    type="submit"
                    title="Generate Architecture & Build LLM"
                    className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-sm shadow-blue-600/30 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Suggestion Chips Below Prompt Box (Screenshot 2) */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto w-full py-1 scrollbar-none">
          {quickPrompts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => {
                  if (item.view) {
                    onNavigate(item.view);
                  } else {
                    setPrompt(item.prompt);
                    onStartBuild(item.prompt);
                  }
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full border border-neutral-200 dark:border-neutral-700/80 bg-white/80 dark:bg-neutral-900/80 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-200 transition-all shadow-xs shrink-0 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700"
              >
                <Icon className="w-3.5 h-3.5 text-blue-500" />
                <span>{item.title}</span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* ₹0 Free Mode Callout Banner */}
        <div 
          onClick={() => onNavigate('zero-cost')}
          className="mt-6 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-emerald-950/40 border border-emerald-300 dark:border-emerald-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs cursor-pointer hover:border-emerald-500 transition-all shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              ₹0
            </div>
            <div>
              <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <span>I Don't Have A Penny? Build Your LLM 100% Free!</span>
                <span className="text-[10px] bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded font-bold">
                  Zero Rupees Needed
                </span>
              </div>
              <p className="text-neutral-600 dark:text-neutral-400 text-[11px] mt-0.5">
                Use Google Colab Free (T4 16GB) + Kaggle (30h/wk) with Unsloth 4-bit QLoRA. Ek rupiya nahi lagega!
              </p>
            </div>
          </div>
          <button className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 flex items-center gap-1 shadow-xs cursor-pointer">
            <span>Launch ₹0 Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Feature Capabilities Grid */}
      <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Enterprise Frontier LLM Pipelines
          </h3>
          <button 
            onClick={() => onNavigate('dashboard')}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
          >
            <span>View Live Cluster Telemetry</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
          {/* Card 1: Estimated Time */}
          <div 
            onClick={() => onNavigate('new-llm')}
            className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2.5">
              <Clock className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors">
              Pre-Build Time Estimator
            </h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
              Mathematically calculates exact training duration (Days, Months, Years) & FLOPs before running.
            </p>
          </div>

          {/* Card 2: GPU Allocation */}
          <div 
            onClick={() => onNavigate('gpu-clusters')}
            className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2.5">
              <Cpu className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors">
              Automated GPU Allocation
            </h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
              Distributed ZeRO-3, Megatron-LM tensor slicing & NVLink interconnect optimization.
            </p>
          </div>

          {/* Card 3: Encrypted Audit Logs */}
          <div 
            onClick={() => onNavigate('security-audit')}
            className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors">
              Encrypted Audit Logs
            </h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
              Immutable SHA-256 telemetry receipts, SOC-2 Type II, HIPAA & EU AI Act compliance.
            </p>
          </div>

          {/* Card 4: Version Control & Arena */}
          <div 
            onClick={() => onNavigate('compare-arena')}
            className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2.5">
              <GitBranch className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors">
              Version Control & Arena
            </h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
              Multi-checkpoint version tagging (v1.0.0, v1.1.0) with side-by-side output evaluation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
