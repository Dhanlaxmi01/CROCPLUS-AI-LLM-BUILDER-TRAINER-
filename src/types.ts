export type AgentId = 
  | 'orchestrator' 
  | 'collector' 
  | 'cleaner' 
  | 'tokenizer' 
  | 'architecture' 
  | 'trainer' 
  | 'evaluator' 
  | 'debugger' 
  | 'post_trainer' 
  | 'optimizer';

export type AgentStatus = 'idle' | 'working' | 'error' | 'completed' | 'paused' | 'waiting';

export interface AutonomousAgent {
  id: AgentId;
  name: string;
  role: string;
  description: string;
  avatarIcon: string;
  status: AgentStatus;
  currentTask: string;
  progressPct: number;
  memoryUsageMb: number;
  throughput: string;
  tasksCompleted: number;
  latestLog: string;
  specialization: string;
  logs: { timestamp: string; message: string; type: 'info' | 'warn' | 'error' | 'success' }[];
}

export interface ApprovalGate {
  id: string;
  type: 'BIG_SPEND' | 'PRODUCTION_DEPLOY' | 'CHECKPOINT_ROLLBACK';
  title: string;
  description: string;
  costEstimatedUsd: number;
  requestedByAgent: AgentId;
  timestamp: string;
  requiresAction: boolean;
}

export interface AutonomousCycleRecord {
  cycleNumber: number;
  timestamp: string;
  phase: 'Planning' | 'Data & Tokenizer' | 'Training & Loss' | 'Evaluation' | 'Auto-Debugging' | 'Post-Training (DPO)' | 'Optimization & Export';
  trainLoss: number;
  valLoss: number;
  evalScorePct: number;
  tokensProcessedB: number;
  gpuHoursUsed: number;
  costCycleUsd: number;
  improvementsApplied: string[];
  status: 'running' | 'success' | 'rolled_back' | 'target_achieved';
  lossSpikeHandled?: boolean;
}

export interface AutonomousBuildProject {
  id: string;
  name: string;
  goal: string;
  targetLanguage: string; // e.g. "Hindi + Hinglish + English", "Code Python/Rust", "Global Multilingual"
  modelSizeB: number; // e.g. 1B, 3B, 8B, 14B, 70B
  budgetLimitUsd: number;
  spentUsd: number;
  maxGpuHours: number;
  usedGpuHours: number;
  targetEvalScorePct: number;
  currentEvalScorePct: number;
  currentLoss: number;
  currentCycle: number;
  maxCycles: number;
  status: 'idle' | 'running' | 'paused' | 'waiting_approval' | 'completed' | 'stopped';
  complexityLevel: 'Compact' | 'Mid-Range' | 'Frontier MoE';
  activeAgentsCount: number;
  activeApprovalGate?: ApprovalGate | null;
  checkpointsSaved: number;
  rollbacksExecuted: number;
  modelArtifacts: {
    safetensorsUrl?: string;
    ggufQ4Url?: string;
    vllmEndpoint?: string;
    tokenizerJsonUrl?: string;
  };
  certification?: {
    score: number;
    verdict: 'certified' | 'good' | 'experimental' | 'unverified';
    heldOutCount: number;
    wordF1: number;
    exactMatch: number;
    validWordsPct: number;
    hasRepetitionLoop: boolean;
    missingChecks: string[];
    testedAt: string;
  };
}

export interface ModelCheckpoint {
  version: string;
  step: number;
  loss: number;
  createdAt: string;
  safetensorSizeGB: number;
}

export interface LLMArchitecture {
  id: string;
  name: string;
  version: string;
  description: string;
  architectureType: 'Dense Decoder-Only' | 'Mixture of Experts (MoE)' | 'Encoder-Decoder';
  parametersB: number;
  activeParamsB: number;
  layers: number;
  hiddenDimension: number;
  attentionHeads: number;
  kvHeads: number;
  intermediateSize: number;
  contextWindow: number;
  vocabSize: number;
  activationFunction: 'SwiGLU' | 'GeLU' | 'Gated-Silu';
  positionalEmbedding: string;
  normalization: string;
  precision: 'bf16' | 'fp8' | 'fp16';
  recommendedDatasetTokensB: number;
  recommendedGpuCluster: string;
  systemPersona: string;
  safetyFeatures: string[];
  trainingSetup?: {
    learningRate: number;
    lrSchedule: 'Cosine with Warmup' | 'Warmup-Stable-Decay (WSD)' | 'Linear';
    warmupSteps: number;
    globalBatchSize: number;
    microBatchSize: number;
    gradientAccumulationSteps: number;
    gradientClippingNorm: number;
    weightDecay: number;
  };
  postTraining?: {
    sftTuned: boolean;
    dpoAligned: boolean;
    rlhfTrained: boolean;
    rewardModelScore: number;
    alignmentTags: string[];
  };
  benchmarksExpected: {
    MMLU: number;
    HellaSwag?: number;
    GSM8K: number;
    HumanEval: number;
    IndicMMLU?: number;
  };
  status: 'Draft' | 'Training' | 'Ready' | 'Deployed' | 'Failed';
  createdAt: string;
  deployedEndpoint?: string;
  trainingTimeEstimate?: string;
  checkpoints?: ModelCheckpoint[];
  certification?: {
    score: number;
    verdict: 'certified' | 'good' | 'experimental' | 'unverified';
    heldOutCount: number;
    wordF1: number;
    exactMatch: number;
    validWordsPct: number;
    hasRepetitionLoop: boolean;
    missingChecks: string[];
    testedAt: string;
  };
  finetuneKit?: {
    baseModel: string;
    script: string;
    colabUrl: string;
    datasetSplitSha256: string;
    reportLoaded?: boolean;
  };
}

export interface DataQualityDataset {
  id: string;
  name: string;
  domain: string;
  rawTokensB: number;
  cleanTokensB: number;
  deduplicationRatePct: number;
  qualityScorePct: number;
  languages: string[];
  piiScrubbedCount: number;
  perplexityFilteringThreshold: number;
  status: 'Cleaned' | 'Filtering' | 'Ready for Pretraining';
}

export interface BenchmarkResult {
  id: string;
  benchmarkName: string;
  category: 'Academic' | 'Code/Math' | 'Indic & Multilingual' | 'Custom Enterprise';
  score: number;
  baselineScore: number;
  deltaPct: number;
  metricLabel: string;
  status: 'Passed' | 'Improved' | 'Attention Needed';
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  modelName: string;
  modelVersion: string;
  event: string;
  sha256Hash: string;
  digitalSignature: string;
  userEmail: string;
  verified: boolean;
  complianceTags: string[];
}

export interface RBACUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Lead ML Engineer' | 'Data Scientist' | 'Compliance Auditor' | 'Viewer';
  avatarInitials: string;
  permissions: {
    canTrain: boolean;
    canDeploy: boolean;
    canModifyCluster: boolean;
    canViewAuditLogs: boolean;
    canManageRoles: boolean;
  };
  lastActive: string;
}

export interface GPUClusterNode {
  id: string;
  name: string;
  gpuType: 'H100 SXM5 80GB' | 'B200 NVL 192GB' | 'A100 80GB' | 'L40S 48GB';
  nodeCount: number;
  gpusPerNode: number;
  interconnect: string;
  status: 'Online' | 'Busy' | 'Idle' | 'Maintenance';
  utilization: number;
  temperatureAvgC: number;
  allocatedToModel?: string;
}

export interface TrainingEstimate {
  parametersB: number;
  datasetTokensB: number;
  gpuType: string;
  gpuCount: number;
  totalFlops: string;
  totalSeconds: number;
  totalHours: number;
  totalDays: number;
  totalMonths: number;
  totalYears: number;
  formattedDuration: string;
  estimatedCostUsd: number;
  vramPerGpuZeRO3GB: number;
  chinchillaOptimalTokensB: number;
  chinchillaAssessment: string;
}

export interface TrainingMetricPoint {
  step: number;
  epoch: number;
  trainingLoss: number;
  validationLoss: number;
  perplexity: number;
  learningRate: number;
  gpuMemoryGB: number;
  gpuTempC: number;
  mfuPercent: number;
  tokensPerSec: number;
  timestamp: string;
}

export interface PostTrainingJob {
  id: string;
  modelId: string;
  modelName: string;
  stage: 'SFT Instruction Tuning' | 'DPO Preference Alignment' | 'RLHF Reward Tuning';
  datasetPairsCount: number;
  klPenaltyBeta: number;
  rewardMargin: number;
  status: 'Completed' | 'Running' | 'Queued';
  safetyScore: number;
  helpfulnessScore: number;
}

