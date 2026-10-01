import React from 'react';
import { 
  Calendar, 
  Clock, 
  Terminal
} from 'lucide-react';
import { LLMArchitecture } from '../types';

interface HistoryViewProps {
  models: LLMArchitecture[];
  onSelectForPlayground: (model: LLMArchitecture) => void;
  onNavigateBuild: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  models,
  onSelectForPlayground,
  onNavigateBuild,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Audit & Build History
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              LLM Pretraining History
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Complete chronological record of all models trained, FLOPs consumed, checkpoints created, and deployment milestones.
          </p>
        </div>

        <button
          onClick={onNavigateBuild}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
        >
          Train New Model
        </button>
      </div>

      {/* Timeline List */}
      <div className="space-y-4">
        {models.map((model, idx) => (
          <div
            key={model.id}
            className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 transition-all space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      {model.name}
                    </h3>
                    <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {model.version}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        model.status === 'Deployed'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}
                    >
                      {model.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    <span>Trained on {new Date(model.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <Clock className="w-3 h-3" />
                    <span>Duration: {model.trainingTimeEstimate}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectForPlayground(model)}
                className="px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5"
              >
                <Terminal className="w-3.5 h-3.5 text-blue-500" />
                <span>Launch in Playground</span>
              </button>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {model.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-neutral-50 dark:bg-neutral-800/40 p-3 rounded-xl border border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-neutral-400 text-[10px] block">Cluster Hardware</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{model.recommendedGpuCluster}</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[10px] block">Total Parameters</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{model.parametersB} Billion</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[10px] block">Expected MMLU</span>
                <span className="font-semibold text-emerald-600">{model.benchmarksExpected.MMLU}%</span>
              </div>
              <div>
                <span className="text-neutral-400 text-[10px] block">Checkpoints Committed</span>
                <span className="font-semibold text-blue-600">{model.checkpoints?.length || 1} Snapshots</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
