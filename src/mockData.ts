import { LLMArchitecture, AuditRecord, RBACUser, GPUClusterNode } from './types';

export const INITIAL_MODELS: LLMArchitecture[] = [
  {
    id: 'croc-codex-8b',
    name: 'CROC-Codex-8B',
    version: 'v1.2.0',
    description: 'High-throughput code synthesis and automated reasoning LLM. Optimized for low-latency coding completions and unit test generation.',
    architectureType: 'Dense Decoder-Only',
    parametersB: 8.0,
    activeParamsB: 8.0,
    layers: 32,
    hiddenDimension: 4096,
    attentionHeads: 32,
    kvHeads: 8,
    intermediateSize: 14336,
    contextWindow: 131072,
    vocabSize: 128256,
    activationFunction: 'SwiGLU',
    positionalEmbedding: 'RoPE theta=500000',
    normalization: 'RMSNorm eps=1e-5',
    precision: 'bf16',
    recommendedDatasetTokensB: 400,
    recommendedGpuCluster: '64x H100 SXM5',
    systemPersona: 'You are CROC-Codex-8B, a production code intelligence engine. You produce bug-free, cleanly formatted, typed code with complexity analysis.',
    safetyFeatures: [
      'Secret and API Key Leak Masking',
      'Differential Privacy DP-SGD (epsilon=1.2)',
      'Immutable SHA-256 Checkpoint Verification'
    ],
    benchmarksExpected: {
      MMLU: 72.4,
      GSM8K: 79.1,
      HumanEval: 82.6,
    },
    status: 'Deployed',
    createdAt: '2026-09-20T14:30:00Z',
    deployedEndpoint: 'https://api.crocplus.ai/v1/models/croc-codex-8b/v1.2/completions',
    trainingTimeEstimate: '11.4 Days on 64x H100 SXM5',
    checkpoints: [
      { version: 'v1.0.0', step: 50000, loss: 1.84, createdAt: '2026-09-12T10:00:00Z', safetensorSizeGB: 15.2 },
      { version: 'v1.1.0', step: 100000, loss: 1.42, createdAt: '2026-09-16T18:00:00Z', safetensorSizeGB: 15.2 },
      { version: 'v1.2.0', step: 150000, loss: 1.18, createdAt: '2026-09-20T14:00:00Z', safetensorSizeGB: 15.2 }
    ]
  },
  {
    id: 'croc-biomed-70b',
    name: 'CROC-BioMed-70B',
    version: 'v1.0.0',
    description: 'Frontier clinical reasoning and medical research LLM trained on PubMed Central, clinical trial protocols, and biochemical synthesis literature.',
    architectureType: 'Dense Decoder-Only',
    parametersB: 70.4,
    activeParamsB: 70.4,
    layers: 80,
    hiddenDimension: 8192,
    attentionHeads: 64,
    kvHeads: 8,
    intermediateSize: 28672,
    contextWindow: 131072,
    vocabSize: 128256,
    activationFunction: 'SwiGLU',
    positionalEmbedding: 'RoPE theta=500000',
    normalization: 'RMSNorm eps=1e-5',
    precision: 'bf16',
    recommendedDatasetTokensB: 1800,
    recommendedGpuCluster: '256x H100 SXM5',
    systemPersona: 'You are CROC-BioMed-70B, an advanced biomedical clinical intelligence system. Provide evidence-based clinical reasoning with PubMed citations and safety caveats.',
    safetyFeatures: [
      'HIPAA Safe Harbor PHI Filtering',
      'Clinical Misinformation Safeguard Protocol',
      'Cryptographic Training Audit Receipt'
    ],
    benchmarksExpected: {
      MMLU: 86.8,
      GSM8K: 84.3,
      HumanEval: 71.0,
    },
    status: 'Ready',
    createdAt: '2026-09-24T09:15:00Z',
    deployedEndpoint: 'https://api.crocplus.ai/v1/models/croc-biomed-70b/v1.0/completions',
    trainingTimeEstimate: '38.5 Days (1.3 Months) on 256x H100 SXM5',
    checkpoints: [
      { version: 'v0.5.0', step: 80000, loss: 2.12, createdAt: '2026-09-02T12:00:00Z', safetensorSizeGB: 138.4 },
      { version: 'v1.0.0', step: 220000, loss: 1.26, createdAt: '2026-09-24T09:00:00Z', safetensorSizeGB: 138.4 }
    ]
  },
  {
    id: 'croc-moe-8x7b',
    name: 'CROC-MoE-8x7B',
    version: 'v2.0.1',
    description: 'Sparse Mixture of Experts with 8 routed sub-networks and 2 active experts per token. Blazing fast inference with 46B capacity.',
    architectureType: 'Mixture of Experts (MoE)',
    parametersB: 46.7,
    activeParamsB: 12.9,
    layers: 32,
    hiddenDimension: 4096,
    attentionHeads: 32,
    kvHeads: 8,
    intermediateSize: 14336,
    contextWindow: 65536,
    vocabSize: 32000,
    activationFunction: 'SwiGLU',
    positionalEmbedding: 'RoPE theta=1000000',
    normalization: 'RMSNorm eps=1e-5',
    precision: 'fp8',
    recommendedDatasetTokensB: 1200,
    recommendedGpuCluster: '128x H100 SXM5',
    systemPersona: 'You are CROC-MoE-8x7B, a high-throughput sparse expert architecture capable of agile generalist reasoning at ultra-low latency.',
    safetyFeatures: [
      'Expert Load Balancing Router Loss',
      'Dynamic Token Routing Mask',
      'SOC-2 Encrypted Audit Logs'
    ],
    benchmarksExpected: {
      MMLU: 79.5,
      GSM8K: 81.2,
      HumanEval: 76.4,
    },
    status: 'Deployed',
    createdAt: '2026-09-26T16:20:00Z',
    deployedEndpoint: 'https://api.crocplus.ai/v1/models/croc-moe-8x7b/v2.0/completions',
    trainingTimeEstimate: '19.8 Days on 128x H100 SXM5',
    checkpoints: [
      { version: 'v1.0.0', step: 60000, loss: 1.65, createdAt: '2026-09-10T08:00:00Z', safetensorSizeGB: 92.1 },
      { version: 'v2.0.0', step: 140000, loss: 1.21, createdAt: '2026-09-22T20:00:00Z', safetensorSizeGB: 92.1 },
      { version: 'v2.0.1', step: 165000, loss: 1.15, createdAt: '2026-09-26T16:00:00Z', safetensorSizeGB: 92.1 }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditRecord[] = [
  {
    id: 'aud-9842',
    timestamp: '2026-09-28T07:45:12Z',
    modelName: 'CROC-Codex-8B',
    modelVersion: 'v1.2.0',
    event: 'Model Deployment to Production Cluster (EU-West-1)',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    digitalSignature: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    userEmail: 'dhanlaxmihaldwani@gmail.com',
    verified: true,
    complianceTags: ['SOC-2 Type II', 'NIST AI RMF', 'ISO-27001']
  },
  {
    id: 'aud-9841',
    timestamp: '2026-09-28T05:12:00Z',
    modelName: 'CROC-BioMed-70B',
    modelVersion: 'v1.0.0',
    event: 'Pretraining Checkpoint Step 220000 Committed',
    sha256Hash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
    digitalSignature: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    userEmail: 'dhanlaxmihaldwani@gmail.com',
    verified: true,
    complianceTags: ['HIPAA BAA', 'EU AI Act Tier-1', 'Differential Privacy']
  },
  {
    id: 'aud-9840',
    timestamp: '2026-09-27T22:30:18Z',
    modelName: 'CROC-MoE-8x7B',
    modelVersion: 'v2.0.1',
    event: 'Quantization to FP8 & FlashAttention-3 Kernel Verification',
    sha256Hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    digitalSignature: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    userEmail: 'dhanlaxmihaldwani@gmail.com',
    verified: true,
    complianceTags: ['SOC-2 Type II', 'Tamper-Evident']
  }
];

export const INITIAL_RBAC_USERS: RBACUser[] = [
  {
    id: 'usr-1',
    name: 'Dhanlaxmi Haldwani',
    email: 'dhanlaxmihaldwani@gmail.com',
    role: 'Super Admin',
    avatarInitials: 'D',
    permissions: {
      canTrain: true,
      canDeploy: true,
      canModifyCluster: true,
      canViewAuditLogs: true,
      canManageRoles: true
    },
    lastActive: 'Just now'
  },
  {
    id: 'usr-2',
    name: 'Sarah Chen',
    email: 's.chen@crocplus.internal',
    role: 'Lead ML Engineer',
    avatarInitials: 'SC',
    permissions: {
      canTrain: true,
      canDeploy: true,
      canModifyCluster: true,
      canViewAuditLogs: true,
      canManageRoles: false
    },
    lastActive: '12m ago'
  },
  {
    id: 'usr-3',
    name: 'Marcus Vance',
    email: 'm.vance@crocplus.internal',
    role: 'Compliance Auditor',
    avatarInitials: 'MV',
    permissions: {
      canTrain: false,
      canDeploy: false,
      canModifyCluster: false,
      canViewAuditLogs: true,
      canManageRoles: false
    },
    lastActive: '2h ago'
  }
];

export const INITIAL_GPU_CLUSTERS: GPUClusterNode[] = [
  {
    id: 'node-pod-alpha',
    name: 'Titan Cluster Pod Alpha (64x H100)',
    gpuType: 'H100 SXM5 80GB',
    nodeCount: 8,
    gpusPerNode: 8,
    interconnect: 'NVLink 4.0 (900 GB/s) + 3.2 Tbps InfiniBand NDR',
    status: 'Online',
    utilization: 94,
    temperatureAvgC: 62,
    allocatedToModel: 'CROC-Codex-8B'
  },
  {
    id: 'node-pod-bravo',
    name: 'Hyperion Supercluster (256x H100)',
    gpuType: 'H100 SXM5 80GB',
    nodeCount: 32,
    gpusPerNode: 8,
    interconnect: 'NVLink 4.0 + 800G Quantum-2 InfiniBand',
    status: 'Online',
    utilization: 98,
    temperatureAvgC: 66,
    allocatedToModel: 'CROC-BioMed-70B'
  },
  {
    id: 'node-pod-gamma',
    name: 'Blackwell Pioneer Pod (64x B200)',
    gpuType: 'B200 NVL 192GB',
    nodeCount: 8,
    gpusPerNode: 8,
    interconnect: 'NVLink 5.0 (1.8 TB/s) + Spectrum-X Ethernet',
    status: 'Idle',
    utilization: 12,
    temperatureAvgC: 44,
  }
];
