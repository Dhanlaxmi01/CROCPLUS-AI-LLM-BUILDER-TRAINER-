/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { HeroHome } from './components/HeroHome';
import { LLMBuilderWizard } from './components/LLMBuilderWizard';
import { LiveTrainingDashboard } from './components/LiveTrainingDashboard';
import { Playground } from './components/Playground';
import { ModelComparisonArena } from './components/ModelComparisonArena';
import { MyModelsRegistry } from './components/MyModelsRegistry';
import { HistoryView } from './components/HistoryView';
import { GPUClusterManager } from './components/GPUClusterManager';
import { SecurityAuditLogs } from './components/SecurityAuditLogs';
import { RBACManager } from './components/RBACManager';
import { SettingsModal } from './components/SettingsModal';
import { DataQualityStudio } from './components/DataQualityStudio';
import { TokenizerStudio } from './components/TokenizerStudio';
import { PostTrainingStudio } from './components/PostTrainingStudio';
import { EvaluationHarness } from './components/EvaluationHarness';
import { InferenceOptimizationLab } from './components/InferenceOptimizationLab';
import { AutonomousMultiAgentDashboard } from './components/AutonomousMultiAgentDashboard';
import { ZeroCostStudio } from './components/ZeroCostStudio';
import { ErrorBoundary } from './components/ErrorBoundary';

import { 
  INITIAL_MODELS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_RBAC_USERS, 
  INITIAL_GPU_CLUSTERS 
} from './mockData';
import { 
  LLMArchitecture, 
  TrainingEstimate, 
  AuditRecord, 
  RBACUser, 
  GPUClusterNode,
  ModelCheckpoint
} from './types';
import { MessageSquare, LayoutDashboard, BookOpen } from 'lucide-react';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeView, setActiveView] = useState<string>('home');

  // Application Data States
  const [models, setModels] = useState<LLMArchitecture[]>(INITIAL_MODELS);
  const [activeModel, setActiveModel] = useState<LLMArchitecture | null>(INITIAL_MODELS[0]);
  const [activeEstimate, setActiveEstimate] = useState<TrainingEstimate | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>(INITIAL_AUDIT_LOGS);
  const [rbacUsers, setRbacUsers] = useState<RBACUser[]>(INITIAL_RBAC_USERS);
  const [gpuClusters, setGpuClusters] = useState<GPUClusterNode[]>(INITIAL_GPU_CLUSTERS);

  // Cross-view state transfers
  const [builderPrompt, setBuilderPrompt] = useState<string>('');
  const [arenaModelA, setArenaModelA] = useState<LLMArchitecture | undefined>(undefined);
  const [arenaPrompt, setArenaPrompt] = useState<string | undefined>(undefined);

  // Handlers
  const handleStartBuildFromHome = (promptText: string) => {
    setBuilderPrompt(promptText);
    setActiveView('new-llm');
  };

  const handleLaunchTraining = (newModel: LLMArchitecture, estimate: TrainingEstimate) => {
    setModels((prev) => [newModel, ...prev.filter((m) => m.id !== newModel.id)]);
    setActiveModel(newModel);
    setActiveEstimate(estimate);
    setActiveView('dashboard');
  };

  const handleDeployModel = (deployedModel: LLMArchitecture) => {
    setModels((prev) => prev.map((m) => (m.id === deployedModel.id ? deployedModel : m)));
    setActiveModel(deployedModel);
  };

  const handleSaveCheckpoint = (model: LLMArchitecture, checkpoint: ModelCheckpoint) => {
    setModels((prev) =>
      prev.map((m) => {
        if (m.id === model.id) {
          const currentCps = m.checkpoints || [];
          return { ...m, checkpoints: [checkpoint, ...currentCps] };
        }
        return m;
      })
    );
  };

  const handleAuditLogGenerated = (record: AuditRecord) => {
    setAuditLogs((prev) => [record, ...prev.slice(0, 49)]);
  };

  const handleSelectForPlayground = (model: LLMArchitecture) => {
    setActiveModel(model);
    setActiveView('playground');
  };

  const handleSendToArena = (model: LLMArchitecture, promptText: string) => {
    setArenaModelA(model);
    setArenaPrompt(promptText);
    setActiveView('compare-arena');
  };

  const handleUpdateUserPermissions = (userId: string, permissionKey: string, val: boolean) => {
    setRbacUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            permissions: { ...u.permissions, [permissionKey]: val },
          };
        }
        return u;
      })
    );
  };

  const handleAddUser = (newUser: RBACUser) => {
    setRbacUsers((prev) => [...prev, newUser]);
  };

  const handleAddClusterNode = (node: GPUClusterNode) => {
    setGpuClusters((prev) => [...prev, node]);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors">
      {/* Sidebar Navigation Drawer */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-72 flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Sticky Top Navbar */}
        <TopNavbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenSettings={() => setSettingsOpen(true)}
          activeTrainingCount={models.filter((m) => m.status === 'Training').length}
        />

        {/* View Switcher */}
        <main className="flex-1">
          <ErrorBoundary key={activeView} fallbackTitle={`Error in ${activeView} view`} onReset={() => setActiveView('home')}>
          {activeView === 'home' && (
            <HeroHome
              onStartBuild={handleStartBuildFromHome}
              onNavigate={(view) => setActiveView(view)}
            />
          )}

          {activeView === 'new-llm' && (
            <LLMBuilderWizard
              initialPrompt={builderPrompt}
              onLaunchTraining={handleLaunchTraining}
              onCancel={() => setActiveView('home')}
            />
          )}

          {activeView === 'dashboard' && (
            <LiveTrainingDashboard
              activeModel={activeModel}
              estimate={activeEstimate}
              onDeployModel={handleDeployModel}
              onTestInPlayground={handleSelectForPlayground}
              onSaveCheckpoint={handleSaveCheckpoint}
              onAuditLogGenerated={handleAuditLogGenerated}
            />
          )}

          {activeView === 'playground' && (
            <Playground
              models={models}
              selectedModel={activeModel}
              onSelectModel={setActiveModel}
              onSendToArena={handleSendToArena}
            />
          )}

          {activeView === 'compare-arena' && (
            <ModelComparisonArena
              models={models}
              initialModelA={arenaModelA}
              initialPrompt={arenaPrompt}
            />
          )}

          {activeView === 'my-models' && (
            <MyModelsRegistry
              models={models}
              onSelectForPlayground={handleSelectForPlayground}
              onDeploy={handleDeployModel}
              onCompare={(m) => {
                setArenaModelA(m);
                setActiveView('compare-arena');
              }}
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              models={models}
              onSelectForPlayground={handleSelectForPlayground}
              onNavigateBuild={() => setActiveView('new-llm')}
            />
          )}

          {activeView === 'gpu-clusters' && (
            <GPUClusterManager
              clusters={gpuClusters}
              onAddClusterNode={handleAddClusterNode}
            />
          )}

          {activeView === 'security-audit' && (
            <SecurityAuditLogs logs={auditLogs} />
          )}

          {activeView === 'team-rbac' && (
            <RBACManager
              users={rbacUsers}
              onUpdateUserPermissions={handleUpdateUserPermissions}
              onAddUser={handleAddUser}
            />
          )}

          {activeView === 'autonomous-loop' && (
            <AutonomousMultiAgentDashboard />
          )}

          {activeView === 'data-quality' && (
            <DataQualityStudio />
          )}

          {activeView === 'tokenizer-studio' && (
            <TokenizerStudio />
          )}

          {activeView === 'post-training' && (
            <PostTrainingStudio />
          )}

          {activeView === 'eval-benchmarks' && (
            <EvaluationHarness />
          )}

          {activeView === 'inference-lab' && (
            <InferenceOptimizationLab />
          )}

          {activeView === 'zero-cost' && (
            <ZeroCostStudio 
              onNavigateToBuilder={() => setActiveView('new-llm')}
              onSelectModelForFreeTraining={(m) => {
                setModels((prev) => [m, ...prev.filter((existing) => existing.id !== m.id)]);
                setActiveModel(m);
                setActiveView('dashboard');
              }}
              onModelTrainedAndReady={(newModel) => {
                setModels((prev) => [newModel, ...prev.filter((existing) => existing.id !== newModel.id)]);
                setActiveModel(newModel);
                setActiveView('playground');
              }}
            />
          )}

          {activeView === 'docs' && (
            <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-200 dark:border-neutral-800">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h1 className="text-2xl font-bold">CROCPLUS Documentation & Scaling Laws</h1>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  1. The Chinchilla Scaling Law Pre-Build Estimator
                </h2>
                <p>
                  CROCPLUS calculates the compute required for pretraining via Kaplan & Hoffmann (Chinchilla) scaling:
                  <code className="block my-2 p-2 rounded bg-neutral-100 dark:bg-neutral-800 font-mono text-[11px]">
                    FLOPs = 6 × Parameters (P) × Dataset Tokens (D)
                  </code>
                  Given an allocated cluster of <code className="font-mono">N</code> GPUs with peak floating-point throughput <code className="font-mono">TFLOPS</code> and Model FLOPs Utilization <code className="font-mono">MFU</code>:
                  <code className="block my-2 p-2 rounded bg-neutral-100 dark:bg-neutral-800 font-mono text-[11px]">
                    Duration (seconds) = FLOPs / (N_gpus × TFLOPS × 10^12 × MFU)
                  </code>
                </p>

                <h2 className="text-sm font-bold text-neutral-900 dark:text-white pt-2">
                  2. Distributed Memory Sharding (ZeRO-3 & Megatron-LM)
                </h2>
                <p>
                  To eliminate out-of-memory errors on large models (e.g. 70B parameters), optimizer states, gradients, and model weights are partitioned across the cluster nodes. Activation checkpointing and FlashAttention-3 reduce peak activation memory by up to 70%.
                </p>

                <h2 className="text-sm font-bold text-neutral-900 dark:text-white pt-2">
                  3. Audit Receipts & Zero-Fake Data Guarantee
                </h2>
                <p>
                  Every training loss milestone emits an HMAC-SHA256 hash committed to the audit vault. This gives enterprise compliance teams proof of data privacy, differential privacy bounds, and training fidelity.
                </p>
              </div>
            </div>
          )}
          </ErrorBoundary>
        </main>

        {/* Bottom Floating Navigation Pill (Matches Screenshot 1 & 2 "Chat" vs "Preview") */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 lg:hidden">
          <div className="flex items-center p-1 rounded-full bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 shadow-xl">
            <button
              onClick={() => setActiveView('home')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeView === 'home' || activeView === 'playground'
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Prompt</span>
            </button>

            <button
              onClick={() => setActiveView(activeModel?.status === 'Training' ? 'dashboard' : 'my-models')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeView === 'dashboard' || activeView === 'my-models'
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Studio / Live</span>
            </button>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
