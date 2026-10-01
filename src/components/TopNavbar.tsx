import React from 'react';
import { Menu, Settings, Sparkles, Terminal, Plus } from 'lucide-react';

interface TopNavbarProps {
  onToggleSidebar: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenSettings: () => void;
  activeTrainingCount: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onToggleSidebar,
  activeView,
  setActiveView,
  onOpenSettings,
  activeTrainingCount,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 flex items-center justify-between">
      {/* Left section: Hamburger & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle menu"
          className="p-2 -ml-1 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div 
            onClick={() => setActiveView('home')}
            className="flex items-center gap-1.5 cursor-pointer font-semibold text-neutral-900 dark:text-white"
          >
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="tracking-tight">CROCPLUS</span>
          </div>
          <span className="text-neutral-300 dark:text-neutral-700">/</span>
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 capitalize">
            {activeView.replace('-', ' ')}
          </span>
        </div>
      </div>

      {/* Middle section: Cluster Status Pill */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-xs">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-neutral-700 dark:text-neutral-300 font-medium">H100 & B200 Supercluster:</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">328 GPUs Online</span>
        {activeTrainingCount > 0 && (
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
            {activeTrainingCount} Active Run
          </span>
        )}
      </div>

      {/* Right section: Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveView('zero-cost')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer ring-2 ring-emerald-500/20 animate-pulse"
          title="100% Free LLM Training with Google Colab & Kaggle"
        >
          <span className="font-extrabold text-amber-200">₹0</span>
          <span>Free Mode</span>
        </button>

        <button
          onClick={() => setActiveView('autonomous-loop')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span className="hidden sm:inline">24/7 Agent Swarm</span>
        </button>

        <button
          onClick={() => setActiveView('playground')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Terminal className="w-3.5 h-3.5 text-blue-500" />
          <span>Playground</span>
        </button>

        <button
          onClick={() => setActiveView('new-llm')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Build LLM</span>
        </button>

        <button
          onClick={onOpenSettings}
          aria-label="Settings"
          className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
