import React, { useState } from 'react';
import { 
  Rocket, 
  Download, 
  Terminal, 
  GitBranch, 
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { LLMArchitecture } from '../types';
import { BuildAppModal } from './BuildAppModal';
import { FinetuneKitModal } from './FinetuneKitModal';

interface MyModelsRegistryProps {
  models: LLMArchitecture[];
  onSelectForPlayground: (model: LLMArchitecture) => void;
  onDeploy: (model: LLMArchitecture) => void;
  onCompare: (model: LLMArchitecture) => void;
}

export const MyModelsRegistry: React.FC<MyModelsRegistryProps> = ({
  models,
  onSelectForPlayground,
  onDeploy,
  onCompare,
}) => {
  const [selectedModel, setSelectedModel] = useState<LLMArchitecture | null>(models[0] || null);
  const [buildAppTarget, setBuildAppTarget] = useState<LLMArchitecture | null>(null);
  const [finetuneTarget, setFinetuneTarget] = useState<LLMArchitecture | null>(null);

  const handleDownloadConfig = (model: LLMArchitecture) => {
    const configData = {
      architectures: [model.architectureType],
      model_type: "croc-transformer",
      num_hidden_layers: model.layers,
      hidden_size: model.hiddenDimension,
      num_attention_heads: model.attentionHeads,
      num_key_value_heads: model.kvHeads,
      intermediate_size: model.intermediateSize,
      max_position_embeddings: model.contextWindow,
      vocab_size: model.vocabSize,
      torch_dtype: model.precision,
      use_cache: true,
      rope_theta: 500000.0,
      bos_token_id: 1,
      eos_token_id: 2,
      crocplus_metadata: {
        trained_with: "CROCPLUS Enterprise LLM Builder",
        training_duration: model.trainingTimeEstimate,
        cluster: model.recommendedGpuCluster,
        audit_sha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
      }
    };

    const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${model.id}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Model Registry & Hub
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              My Trained LLM Models
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Browse stored models, inspect git-like version checkpoints, download Hugging Face configs, and manage live endpoints.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <span>{models.length} Production Models Stored</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Model Cards List */}
        <div className="lg:col-span-2 space-y-4">
          {models.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
                <Terminal className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">No Models in Registry</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                You haven't trained or registered any models yet. Launch training using the LLM Builder Wizard or train directly in the ₹0 Free Mode Studio.
              </p>
            </div>
          ) : (
            models.map((model) => {
              const isSelected = selectedModel?.id === model.id;
              return (
              <div
                key={model.id}
                onClick={() => setSelectedModel(model)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 shadow-md ring-1 ring-blue-500/30'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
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
                            : model.status === 'Training'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 animate-pulse'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {model.status}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed line-clamp-2">
                      {model.description}
                    </p>
                  </div>

                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg shrink-0">
                    {model.parametersB}B Params
                  </span>
                </div>

                {/* Specs Pill Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs">
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Architecture</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{model.architectureType}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Context Window</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{(model.contextWindow / 1024).toFixed(0)}k Tokens</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Precision</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200 uppercase">{model.precision}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Checkpoints</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{model.checkpoints?.length || 1} Saved</span>
                  </div>
                </div>

                {/* Quick Action Strip */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectForPlayground(model);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 transition-colors"
                    >
                      <Terminal className="w-3.5 h-3.5 text-blue-500" />
                      <span>Playground</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompare(model);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 transition-colors"
                    >
                      <GitBranch className="w-3.5 h-3.5 text-purple-500" />
                      <span>Compare</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setBuildAppTarget(model);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Build App</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFinetuneTarget(model);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1.5 transition-colors"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Fine-Tune Kit</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadConfig(model);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Config JSON</span>
                    </button>
                  </div>

                  {model.status !== 'Deployed' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeploy(model);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      <span>Deploy Endpoint</span>
                    </button>
                  )}
                </div>
              </div>
            );
          }))}
        </div>

        {/* Right Col: Version Control & Checkpoint History */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
            <GitBranch className="w-4 h-4 text-blue-600" />
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Version Control & Checkpoints
              </h3>
              <p className="text-[11px] text-neutral-500">
                {selectedModel?.name} commits
              </p>
            </div>
          </div>

          {selectedModel?.checkpoints && selectedModel.checkpoints.length > 0 ? (
            <div className="space-y-3">
              {selectedModel.checkpoints.map((cp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      {cp.version}
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      Step {cp.step.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span>Train Loss: <strong className="text-neutral-800 dark:text-neutral-200">{cp.loss}</strong></span>
                    <span>Weights: {cp.safetensorSizeGB} GB Safetensors</span>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[10px] text-neutral-400">
                    <span>{new Date(cp.createdAt).toLocaleDateString()}</span>
                    <button 
                      onClick={() => handleDownloadConfig(selectedModel)}
                      className="text-blue-600 hover:underline flex items-center gap-1 font-medium"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download Weights</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-neutral-400">
              No checkpoints committed yet for this model.
            </div>
          )}

          {/* Model Safety & Compliance Summary */}
          <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Security & Compliance Manifest</span>
            </div>
            <ul className="text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1">
              {selectedModel?.safetyFeatures.map((feat, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Standalone Chatbot App Export Modal */}
      {buildAppTarget && (
        <BuildAppModal
          model={buildAppTarget}
          isOpen={Boolean(buildAppTarget)}
          onClose={() => setBuildAppTarget(null)}
          certification={buildAppTarget.certification}
        />
      )}

      {/* Free GPU Fine-Tuning Kit & Report Importer Modal */}
      {finetuneTarget && (
        <FinetuneKitModal
          model={finetuneTarget}
          isOpen={Boolean(finetuneTarget)}
          onClose={() => setFinetuneTarget(null)}
          onImportReport={({ certification: importedCert }) => {
            if (importedCert) {
              finetuneTarget.certification = importedCert;
            }
          }}
        />
      )}
    </div>
  );
};
