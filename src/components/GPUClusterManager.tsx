import React, { useState } from 'react';
import { 
  Plus
} from 'lucide-react';
import { GPUClusterNode } from '../types';

interface GPUClusterManagerProps {
  clusters: GPUClusterNode[];
  onAddClusterNode: (node: GPUClusterNode) => void;
}

type GpuClusterType = 'H100 SXM5 80GB' | 'B200 NVL 192GB' | 'A100 80GB' | 'L40S 48GB';

export const GPUClusterManager: React.FC<GPUClusterManagerProps> = ({
  clusters,
  onAddClusterNode,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPodName, setNewPodName] = useState('Helios Pod Delta (32x H100)');
  const [newGpuType, setNewGpuType] = useState<GpuClusterType>('H100 SXM5 80GB');

  const totalGpus = clusters.reduce((acc, c) => acc + c.nodeCount * c.gpusPerNode, 0);
  const activeGpus = clusters.filter(c => c.status === 'Online').reduce((acc, c) => acc + c.nodeCount * c.gpusPerNode, 0);

  const handleCreateNode = () => {
    const node: GPUClusterNode = {
      id: `pod-${Date.now().toString().slice(-4)}`,
      name: newPodName,
      gpuType: newGpuType,
      nodeCount: 4,
      gpusPerNode: 8,
      interconnect: 'NVLink 4.0 (900 GB/s) + Spectrum-X Ethernet',
      status: 'Online',
      utilization: 15,
      temperatureAvgC: 48,
    };
    onAddClusterNode(node);
    setShowAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Distributed Compute Fabric
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              GPU Resource Allocator
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Automated cluster orchestration, ZeRO-3 memory sharding, and InfiniBand interconnect fabric.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision GPU Pod</span>
        </button>
      </div>

      {/* Cluster Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Total Provisioned GPUs</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{totalGpus} GPUs</div>
          <span className="text-[10px] text-emerald-500 font-semibold">{activeGpus} Active in Pretraining</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Aggregate FLOPs</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">324.4 PFLOPS</div>
          <span className="text-[10px] text-neutral-400">Dense BF16 Tensor Cores</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Interconnect Bandwidth</div>
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">3.2 Tbps</div>
          <span className="text-[10px] text-neutral-400">InfiniBand NDR RoCE v2</span>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="text-xs text-neutral-500 font-medium">Mean Thermal Load</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">62.8°C</div>
          <span className="text-[10px] text-neutral-400">Direct Liquid Cooling (DLC)</span>
        </div>
      </div>

      {/* Active Cluster Pods */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
          Active Cluster Nodes & Supercluster Pods
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clusters.map((cluster) => (
            <div
              key={cluster.id}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4 shadow-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${cluster.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'}`}></span>
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">{cluster.name}</span>
                  </div>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                    {cluster.nodeCount * cluster.gpusPerNode}x {cluster.gpuType}
                  </span>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  cluster.status === 'Online' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {cluster.status}
                </span>
              </div>

              {/* Progress Utilization */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-600 dark:text-neutral-400">Utilization</span>
                  <span className="font-bold text-neutral-900 dark:text-white">{cluster.utilization}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cluster.utilization > 80 ? 'bg-blue-600' : 'bg-emerald-500'}`}
                    style={{ width: `${cluster.utilization}%` }}
                  ></div>
                </div>
              </div>

              {/* Hardware Specs */}
              <div className="text-[11px] space-y-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400">
                <div className="flex justify-between">
                  <span>Interconnect:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{cluster.interconnect.slice(0, 24)}...</span>
                </div>
                <div className="flex justify-between">
                  <span>Temperature:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{cluster.temperatureAvgC}°C</span>
                </div>
                {cluster.allocatedToModel && (
                  <div className="flex justify-between">
                    <span>Allocated Job:</span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{cluster.allocatedToModel}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal to add Pod */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Provision Distributed GPU Pod
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Pod Identifier
                </label>
                <input
                  type="text"
                  value={newPodName}
                  onChange={(e) => setNewPodName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Accelerator Type
                </label>
                <select
                  value={newGpuType}
                  onChange={(e) => setNewGpuType(e.target.value as GpuClusterType)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs"
                >
                  <option value="H100 SXM5 80GB">NVIDIA H100 SXM5 (80GB VRAM)</option>
                  <option value="B200 NVL 192GB">NVIDIA B200 NVL (192GB VRAM)</option>
                  <option value="A100 80GB">NVIDIA A100 SXM4 (80GB VRAM)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-600 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNode}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Provision & Join Cluster
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
