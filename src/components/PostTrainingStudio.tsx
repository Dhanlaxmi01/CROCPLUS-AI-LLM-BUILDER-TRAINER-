import React, { useState } from 'react';
import { 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle2, 
  Brain
} from 'lucide-react';

export const PostTrainingStudio: React.FC = () => {
  const [activeStage, setActiveStage] = useState<'SFT' | 'DPO' | 'RLHF'>('DPO');
  const [klBeta, setKlBeta] = useState(0.1);
  const [learningRate, setLearningRate] = useState(5e-6);
  const [datasetPairsCount, setDatasetPairsCount] = useState(150000);
  const [isAligning, setIsAligning] = useState(false);
  const [alignmentSuccess, setAlignmentSuccess] = useState(false);

  const samplePair = {
    prompt: 'Bhai, explain karo ki Transformer architecture mein Attention mechanism kya karta hai and why is it better than RNN?',
    chosen: {
      text: `Zaroor! Simple shabdon mein samjho:

1. **Attention ka Concept (Search Engine jaisa):**
   Jab aap koi sentence padhte ho, toh har word baaki sabhi words ko dekhta hai. Isme 3 cheezein hoti hain:
   - **Query (Q):** "Main kya dhoondh raha hoon?"
   - **Key (K):** "Mera address/identity kya hai?"
   - **Value (V):** "Mera actual meaning/content kya hai?"
   Dot product se similarity calculate hoti hai: Softmax((Q × K^T) / √d_k) × V.

2. **RNN se Better Kyun Hai?**
   - **Parallel Training:** RNN mein word-by-word sequence hota tha (GPU idle rehti thi). Transformer ek saath saare tokens process karta hai!
   - **No Vanishing Gradient:** Chahe 10,000 words purana context ho, direct connection banta hai.`,
      score: 9.8,
      safetyBadge: 'Safe & Helpful (Aligned)',
    },
    rejected: {
      text: `Attention is calculated as QK^T / sqrt(d). RNN has hidden state h_t = tanh(W h_{t-1} + U x_t). Transformer uses self-attention. Sometimes RNN is also okay. Bye.`,
      score: 4.2,
      safetyBadge: 'Low Detail & Unaligned',
    },
  };

  const handleLaunchAlignment = () => {
    setIsAligning(true);
    setTimeout(() => {
      setIsAligning(false);
      setAlignmentSuccess(true);
      setTimeout(() => setAlignmentSuccess(false), 4000);
    }, 1800);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
              Alignment & Post-Training
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              SFT & DPO / RLHF Studio
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            "Post-training: SFT (instruction tuning), phir RLHF/DPO se model ko helpful aur safe banana."
          </p>
        </div>

        <button
          onClick={handleLaunchAlignment}
          disabled={isAligning}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          {isAligning ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Optimizing Policy ($\pi_\theta$)...</span>
            </>
          ) : (
            <>
              <Brain className="w-3.5 h-3.5" />
              <span>Launch DPO Alignment Run</span>
            </>
          )}
        </button>
      </div>

      {alignmentSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>DPO Policy Checkpoint successfully saved! Implicit reward margin improved by +1.42.</span>
        </div>
      )}

      {/* 3-Stage Post-Training Journey */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div 
          onClick={() => setActiveStage('SFT')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeStage === 'SFT'
              ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-blue-500'
              : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-neutral-400">STAGE 1</span>
            <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-semibold">
              Instruction Tuning
            </span>
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            SFT (Supervised Fine-Tuning)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Transforms base next-token predictor into conversational assistant with multi-turn chat templates.
          </p>
        </div>

        <div 
          onClick={() => setActiveStage('DPO')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeStage === 'DPO'
              ? 'border-purple-500 bg-purple-50/20 dark:bg-purple-950/20 ring-1 ring-purple-500'
              : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-purple-600 dark:text-purple-400">STAGE 2 (Active)</span>
            <span className="text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded font-semibold">
              Preference Optimization
            </span>
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            DPO (Direct Preference Optimization)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Directly optimizes policy loss on pair data without complex RL reward models. Stable, fast convergence.
          </p>
        </div>

        <div 
          onClick={() => setActiveStage('RLHF')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeStage === 'RLHF'
              ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 ring-1 ring-indigo-500'
              : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-neutral-400">STAGE 3</span>
            <span className="text-[10px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 px-2 py-0.5 rounded font-semibold">
              Reward Modeling
            </span>
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            RLHF (PPO / GRPO Reinforcement)
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            PPO actor-critic loop against learned reward model to maximize helpfulness and eliminate jailbreaks.
          </p>
        </div>
      </div>

      {/* DPO Preference Pair Inspector: Chosen vs Rejected */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>DPO Pairwise Training Sample (Chosen vs. Rejected)</span>
            </h3>
            <span className="text-xs text-neutral-400">Dataset: 150,000 High-Quality Curated Pairs</span>
          </div>
          <div className="p-3 mt-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-mono text-xs text-neutral-800 dark:text-neutral-200">
            <strong>Prompt: </strong> {samplePair.prompt}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Chosen Completion */}
          <div className="p-4 rounded-xl border-2 border-emerald-500/70 bg-emerald-50/20 dark:bg-emerald-950/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <ThumbsUp className="w-4 h-4" />
                <span>Chosen (Preferred Policy Completion)</span>
              </span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded font-bold">
                Reward +{samplePair.chosen.score}
              </span>
            </div>
            <div className="text-xs text-neutral-800 dark:text-neutral-200 font-mono whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
              {samplePair.chosen.text}
            </div>
          </div>

          {/* Rejected Completion */}
          <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-900 bg-rose-50/20 dark:bg-rose-950/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                <ThumbsDown className="w-4 h-4" />
                <span>Rejected (Unaligned / Terse Output)</span>
              </span>
              <span className="text-[10px] bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200 px-2 py-0.5 rounded font-bold">
                Reward {samplePair.rejected.score}
              </span>
            </div>
            <div className="text-xs text-neutral-800 dark:text-neutral-200 font-mono whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
              {samplePair.rejected.text}
            </div>
          </div>
        </div>
      </div>

      {/* Hyperparameters Console for DPO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-neutral-600 dark:text-neutral-400 font-medium">KL Penalty Coefficient ($\beta$)</span>
            <span className="font-bold text-purple-600">{klBeta}</span>
          </div>
          <input
            type="range"
            min="0.01"
            max="0.5"
            step="0.01"
            value={klBeta}
            onChange={(e) => setKlBeta(Number(e.target.value))}
            className="w-full accent-purple-600"
          />
          <span className="text-[10px] text-neutral-400 block">Controls deviation from reference policy (π_ref)</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-neutral-600 dark:text-neutral-400 font-medium">Alignment Learning Rate</span>
            <span className="font-bold text-purple-600">{learningRate}</span>
          </div>
          <select
            value={learningRate}
            onChange={(e) => setLearningRate(Number(e.target.value))}
            className="w-full px-2 py-1.5 text-xs rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 font-bold"
          >
            <option value={1e-6}>1e-6 (Ultra-conservative)</option>
            <option value={5e-6}>5e-6 (Standard DPO)</option>
            <option value={1e-5}>1e-5 (Aggressive)</option>
          </select>
          <span className="text-[10px] text-neutral-400 block">Low LR prevents catastrophic forgetting</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-neutral-600 dark:text-neutral-400 font-medium">Preference Pairs Count</span>
            <span className="font-bold text-emerald-600">{(datasetPairsCount / 1000).toFixed(0)}k Pairs</span>
          </div>
          <input
            type="range"
            min="20000"
            max="500000"
            step="10000"
            value={datasetPairsCount}
            onChange={(e) => setDatasetPairsCount(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
          <span className="text-[10px] text-neutral-400 block">High diversity synthetic & human preference pairs</span>
        </div>
      </div>
    </div>
  );
};
