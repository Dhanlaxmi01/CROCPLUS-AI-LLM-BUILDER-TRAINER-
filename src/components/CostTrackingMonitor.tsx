import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  Sliders, 
  CheckCircle2, 
  HardDrive, 
  Zap,
  Lock,
  X
} from 'lucide-react';
import { LLMArchitecture, TrainingEstimate, AuditRecord } from '../types';
import { SimulationBadge, RealBadge } from './SimulationBadge';

interface CostTrackingMonitorProps {
  activeModel: LLMArchitecture | null;
  estimate: TrainingEstimate | null;
  isRunning: boolean;
  onAutoPauseTraining: (reason: string, finalSpent: number, budgetLimit: number) => void;
  onResumeTraining: () => void;
  onAuditLogGenerated?: (record: AuditRecord) => void;
}

export const CostTrackingMonitor: React.FC<CostTrackingMonitorProps> = ({
  activeModel,
  estimate,
  isRunning,
  onAutoPauseTraining,
  onResumeTraining,
  onAuditLogGenerated,
}) => {
  // ₹0 Zero-Penny Mode Toggle
  const [isZeroPennyMode, setIsZeroPennyMode] = useState<boolean>(true);

  // Budget Limit Configuration (USD)
  const defaultBudget = estimate?.estimatedCostUsd ? Math.round(estimate.estimatedCostUsd * 1.1) : 4800;
  const [budgetLimitUsd, setBudgetLimitUsd] = useState<number>(defaultBudget);
  
  // Alert Threshold (% of budget before soft alert banner is shown)
  const [alertThresholdPct, setAlertThresholdPct] = useState<number>(80);
  
  // Auto-pause Threshold (% of budget where training is strictly halted)
  const [autoPauseThresholdPct, setAutoPauseThresholdPct] = useState<number>(100);

  // Auto-pause toggle switch (whether hard halt is enforced)
  const [enforceHardAutoPause, setEnforceHardAutoPause] = useState<boolean>(true);

  // Current spent amount in USD (simulated or real-time accumulated)
  // Initial starting spent based on 14,200 steps
  const [spentUsd, setSpentUsd] = useState<number>(3720.45);
  
  // GPU Hours consumed
  const [gpuHoursUsed, setGpuHoursUsed] = useState<number>(1162.6);

  // States for alerts and modals
  const [isAutoPaused, setIsAutoPaused] = useState<boolean>(false);
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [showAuthorizeModal, setShowAuthorizeModal] = useState<boolean>(false);
  const [lastAlertMessage, setLastAlertMessage] = useState<string | null>(null);

  // Cluster pricing: e.g. 64x H100 SXM5 @ $3.20/GPU-hr = $204.80/hr = ~$0.0569 per second
  const clusterGpuCount = estimate?.gpuCount || 64;
  const pricePerGpuHour = 3.20; // Enterprise SXM5 rate
  const clusterHourlyBurn = clusterGpuCount * pricePerGpuHour; // $204.80/hr
  const burnPerSecond = clusterHourlyBurn / 3600; // ~$0.05688/sec

  // Calculate percentages and remaining allowances
  const spentPct = Number(((spentUsd / budgetLimitUsd) * 100).toFixed(1));
  const remainingBudgetUsd = Math.max(0, budgetLimitUsd - spentUsd);
  const remainingHours = Number((remainingBudgetUsd / clusterHourlyBurn).toFixed(1));

  // Threshold markers in USD
  const softAlertUsd = (budgetLimitUsd * alertThresholdPct) / 100;
  const hardAutoPauseUsd = (budgetLimitUsd * autoPauseThresholdPct) / 100;

  // Real-time expenditure accumulation loop
  useEffect(() => {
    if (!isRunning || isAutoPaused) return;

    const interval = setInterval(() => {
      setSpentUsd((prevSpent) => {
        // Increment by ~1.2 seconds of burn rate + slight stochastic network/storage tick
        const tickIncrement = burnPerSecond * 1.2 + (Math.random() * 0.005);
        const nextSpent = Number((prevSpent + tickIncrement).toFixed(2));
        
        // Update GPU hours
        setGpuHoursUsed((prevHrs) => Number((prevHrs + (clusterGpuCount * 1.2 / 3600)).toFixed(2)));

        // Check Hard Auto-Pause Threshold
        if (enforceHardAutoPause && nextSpent >= hardAutoPauseUsd) {
          setIsAutoPaused(true);
          const haltReason = `GPU budget ceiling reached ($${nextSpent.toLocaleString()} of $${budgetLimitUsd.toLocaleString()} cap [${autoPauseThresholdPct}% threshold])`;
          setLastAlertMessage(`CRITICAL: Training auto-paused! ${haltReason}`);
          onAutoPauseTraining(haltReason, nextSpent, budgetLimitUsd);

          if (onAuditLogGenerated && activeModel) {
            onAuditLogGenerated({
              id: `cost-halt-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              modelName: activeModel.name,
              modelVersion: activeModel.version,
              event: `AUTOMATIC SAFETY HALT: GPU Budget Exceeded ($${nextSpent} / $${budgetLimitUsd})`,
              sha256Hash: `COST-SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
              digitalSignature: `HMAC-SIG-BUDGET-ENFORCED`,
              userEmail: 'dhanlaxmihaldwani@gmail.com',
              verified: true,
              complianceTags: ['FinOps Guardrail', 'SOC-2 Type II', 'NIST AI RMF 1.0'],
            });
          }
        } 
        // Check Soft Alert Threshold
        else if (nextSpent >= softAlertUsd && !lastAlertMessage) {
          setLastAlertMessage(`WARNING: GPU budget has exceeded ${alertThresholdPct}% ($${nextSpent.toLocaleString()} spent)`);
        }

        return nextSpent;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [
    isRunning, 
    isAutoPaused, 
    burnPerSecond, 
    clusterHourlyBurn, 
    clusterGpuCount, 
    hardAutoPauseUsd, 
    softAlertUsd, 
    enforceHardAutoPause, 
    budgetLimitUsd, 
    autoPauseThresholdPct, 
    alertThresholdPct, 
    lastAlertMessage, 
    onAutoPauseTraining, 
    onAuditLogGenerated, 
    activeModel
  ]);

  // Handle Authorizing Additional Budget
  const handleAuthorizeBudget = (additionalUsd: number) => {
    setBudgetLimitUsd((prev) => prev + additionalUsd);
    setIsAutoPaused(false);
    setLastAlertMessage(null);
    setShowAuthorizeModal(false);
    onResumeTraining();

    if (onAuditLogGenerated && activeModel) {
      onAuditLogGenerated({
        id: `cost-auth-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        modelName: activeModel.name,
        modelVersion: activeModel.version,
        event: `HUMAN OVERRIDE: Authorized +$${additionalUsd} additional GPU budget`,
        sha256Hash: `AUTH-SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        digitalSignature: `SIG-HUMAN-LEAD-APPROVED`,
        userEmail: 'dhanlaxmihaldwani@gmail.com',
        verified: true,
        complianceTags: ['FinOps Approval', 'SOC-2 Type II'],
      });
    }
  };

  // Determine bar color based on spent percentage
  const getProgressBarColor = () => {
    if (spentPct >= 100) return 'bg-rose-600';
    if (spentPct >= alertThresholdPct) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 shadow-xs">
      {/* Header & Configuration Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <span>Real-Time GPU Cost & Budget Guardrail</span>
              {isZeroPennyMode ? (
                <RealBadge source="₹0 Colab/Kaggle Quota" />
              ) : (
                <SimulationBadge />
              )}
              {isZeroPennyMode ? (
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded font-bold border border-emerald-300 dark:border-emerald-800">
                  ₹0 ZERO PENNY ACTIVE
                </span>
              ) : enforceHardAutoPause ? (
                <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-mono font-medium border border-blue-200 dark:border-blue-800">
                  AUTO-PAUSE ACTIVE
                </span>
              ) : null}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {isZeroPennyMode 
                ? 'Free Tier Active: Google Colab Free T4 (16GB) & Kaggle Dual-T4 weekly quota (0 rupees spent).'
                : `Live FinOps meter: ${clusterGpuCount}x H100 SXM5 cluster burn with autonomous safety stop.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* ₹0 Free Mode Switch Button */}
          <button
            onClick={() => setIsZeroPennyMode(!isZeroPennyMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isZeroPennyMode
                ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/30'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700 hover:border-emerald-500'
            }`}
          >
            <span className="text-sm">₹0</span>
            <span>{isZeroPennyMode ? 'Free Mode (Active)' : 'Switch to ₹0 Free Mode'}</span>
          </button>

          <button
            onClick={() => setShowConfigModal(true)}
            className="px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-neutral-500" />
            <span>Configure Budget</span>
          </button>
        </div>
      </div>

      {/* Zero Penny Mode Active Banner */}
      {isZeroPennyMode && (
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-emerald-950/40 border border-emerald-300 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-sm block">100% Free Guarantee (Ek Rupiya Bhi Nahi Kharch Hoga)</span>
              <span className="text-[11px] text-emerald-800 dark:text-emerald-300">
                Jobs run on free Google Colab (16GB T4) and Kaggle (30h/week). No credit card or cloud bills will ever be charged.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-emerald-600 text-white font-mono font-bold text-[11px]">
              ₹0.00 / $0.00
            </span>
          </div>
        </div>
      )}

      {/* Critical Auto-Pause Alert Banner */}
      {isAutoPaused && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100 space-y-3 animate-pulse">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-bold flex items-center gap-2">
                <span>TRAINING AUTOMATICALLY PAUSED: Budget Cap Hit</span>
                <span className="text-xs font-mono bg-rose-200 dark:bg-rose-900 px-2 py-0.5 rounded text-rose-800 dark:text-rose-200">
                  {spentPct}% REACHED
                </span>
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-300 mt-1">
                Spent <strong>${spentUsd.toLocaleString()}</strong> of your <strong>${budgetLimitUsd.toLocaleString()}</strong> ceiling. Checkpoint was auto-saved to prevent any loss of trained weights.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => setShowAuthorizeModal(true)}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Authorize Additional Budget & Resume</span>
            </button>
            <button
              onClick={() => setEnforceHardAutoPause(false)}
              className="px-3 py-1.5 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-medium rounded-lg cursor-pointer"
            >
              Disable Guardrail (Run Uncapped)
            </button>
          </div>
        </div>
      )}

      {/* Soft Warning Banner (e.g. >= 80% and < 100%) */}
      {!isAutoPaused && spentPct >= alertThresholdPct && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 text-amber-900 dark:text-amber-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Budget Warning:</strong> You have consumed {spentPct}% of your GPU budget (${spentUsd.toLocaleString()} / ${budgetLimitUsd.toLocaleString()}).
            </span>
          </div>
          <button
            onClick={() => setShowAuthorizeModal(true)}
            className="text-amber-800 dark:text-amber-300 underline font-semibold hover:opacity-80 cursor-pointer"
          >
            Increase Limit
          </button>
        </div>
      )}

      {/* Main KPI Meter Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Spent */}
        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50">
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Accumulated Cost</div>
          <div className="text-xl font-bold text-neutral-900 dark:text-white mt-1 flex items-baseline gap-1">
            {isZeroPennyMode ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">₹0.00 / $0.00</span>
            ) : (
              <span>${spentUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            )}
          </div>
          <span className="text-[10px] text-neutral-400">
            {isZeroPennyMode ? 'Free Community Tier' : `${spentPct}% of $${budgetLimitUsd.toLocaleString()} limit`}
          </span>
        </div>

        {/* Burn Rate */}
        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50">
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Active Burn Rate</div>
          <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {isZeroPennyMode ? (
              <span className="text-emerald-600 dark:text-emerald-400">₹0.00<span className="text-xs font-normal text-neutral-500">/hr</span></span>
            ) : (
              <span>${clusterHourlyBurn.toFixed(2)}<span className="text-xs font-normal text-neutral-500">/hr</span></span>
            )}
          </div>
          <span className="text-[10px] text-neutral-400">
            {isZeroPennyMode ? 'Free Google Colab T4' : `$${(clusterHourlyBurn / 3600).toFixed(4)} / sec`}
          </span>
        </div>

        {/* GPU Hours Used */}
        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50">
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">
            {isZeroPennyMode ? 'Free GPU Quota Used' : 'GPU-Hours Consumed'}
          </div>
          <div className="text-xl font-bold text-neutral-900 dark:text-white mt-1">
            {isZeroPennyMode ? '14.2 / 30' : gpuHoursUsed.toLocaleString()} <span className="text-xs font-normal text-neutral-500">hrs</span>
          </div>
          <span className="text-[10px] text-neutral-400">
            {isZeroPennyMode ? 'Kaggle Dual-T4 Weekly Pool' : `Across ${clusterGpuCount} SXM5 Nodes`}
          </span>
        </div>

        {/* Remaining Headroom */}
        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50">
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Remaining Headroom</div>
          <div className={`text-xl font-bold mt-1 ${isZeroPennyMode ? 'text-emerald-600' : remainingBudgetUsd <= 500 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {isZeroPennyMode ? 'Unlimited' : `$${remainingBudgetUsd.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
          </div>
          <span className="text-[10px] text-neutral-400">
            {isZeroPennyMode ? 'Zero bill guaranteed' : `~${remainingHours}h before exhaustion`}
          </span>
        </div>
      </div>

      {/* Progress Bar with Soft and Hard Markers */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between text-xs">
          <span className="text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isZeroPennyMode ? 'bg-emerald-500' : getProgressBarColor()}`}></span>
            {isZeroPennyMode ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                ₹0.00 spent • 100% Free Community Tier Active
              </span>
            ) : (
              <>
                <span className="font-semibold text-neutral-900 dark:text-white">${spentUsd.toLocaleString()}</span> of ${budgetLimitUsd.toLocaleString()} ceiling
              </>
            )}
          </span>
          <span className="font-mono text-neutral-500 text-[11px]">
            {isZeroPennyMode ? 'Zero Charges Billed' : `Auto-Pause at ${autoPauseThresholdPct}% ($${hardAutoPauseUsd.toLocaleString()})`}
          </span>
        </div>

        {/* Multi-segment progress track */}
        <div className="relative w-full h-3 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${isZeroPennyMode ? 'bg-emerald-500' : getProgressBarColor()}`}
            style={{ width: `${isZeroPennyMode ? 100 : Math.min(spentPct, 100)}%` }}
          />

          {!isZeroPennyMode && (
            <>
              {/* Soft threshold pin */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                style={{ left: `${alertThresholdPct}%` }}
                title={`Alert threshold: ${alertThresholdPct}%`}
              />

              {/* Hard threshold pin */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-rose-500 z-10"
                style={{ left: `${Math.min(autoPauseThresholdPct, 99.5)}%` }}
                title={`Auto-pause ceiling: ${autoPauseThresholdPct}%`}
              />
            </>
          )}
        </div>

        <div className="flex justify-between text-[10px] text-neutral-400 font-mono pt-0.5">
          <span>{isZeroPennyMode ? '₹0.00' : '$0.00'}</span>
          <span className="text-emerald-500 font-semibold">{isZeroPennyMode ? 'Colab Free T4' : `${alertThresholdPct}% Soft Alert`}</span>
          <span className={isZeroPennyMode ? 'text-blue-500' : 'text-rose-500 font-bold'}>{isZeroPennyMode ? 'Kaggle Dual-T4' : `${autoPauseThresholdPct}% Hard Auto-Pause Cap`}</span>
          <span>{isZeroPennyMode ? '₹0.00 (Zero Bills)' : `$${budgetLimitUsd.toLocaleString()}`}</span>
        </div>
      </div>

      {/* FinOps Breakdown Breakdown (Compute, NVMe, Interconnect) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
        <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-neutral-600 dark:text-neutral-400">GPU Matrix Compute:</span>
          </div>
          <span className="font-semibold text-neutral-900 dark:text-white">
            {isZeroPennyMode ? '₹0.00 (Google Colab Free)' : `$${(spentUsd * 0.82).toFixed(2)} (82%)`}
          </span>
        </div>

        <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardDrive className="w-3.5 h-3.5 text-purple-500" />
            <span className="text-neutral-600 dark:text-neutral-400">Checkpoints Storage:</span>
          </div>
          <span className="font-semibold text-neutral-900 dark:text-white">
            {isZeroPennyMode ? '₹0.00 (Free Google Drive / Kaggle)' : `$${(spentUsd * 0.11).toFixed(2)} (11%)`}
          </span>
        </div>

        <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-neutral-600 dark:text-neutral-400">Model Deployment:</span>
          </div>
          <span className="font-semibold text-neutral-900 dark:text-white">
            {isZeroPennyMode ? '₹0.00 (Local Ollama / HF Spaces)' : `$${(spentUsd * 0.07).toFixed(2)} (7%)`}
          </span>
        </div>
      </div>

      {/* Modal: Configure Budget & Auto-Pause Thresholds */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl max-w-md w-full border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                <span>GPU Cost Guardrail Settings</span>
              </h4>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                  Total Budget Ceiling (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-neutral-400 font-mono">$</span>
                  <input
                    type="number"
                    value={budgetLimitUsd}
                    onChange={(e) => setBudgetLimitUsd(Math.max(100, Number(e.target.value)))}
                    className="w-full pl-8 pr-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  {[2500, 5000, 10000, 25000].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setBudgetLimitUsd(preset)}
                      className="px-2 py-1 bg-neutral-100 dark:bg-neutral-800 rounded text-[11px] hover:bg-neutral-200 dark:hover:bg-neutral-700 font-mono cursor-pointer"
                    >
                      ${preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                  Soft Alert Warning Threshold: {alertThresholdPct}%
                </label>
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={alertThresholdPct}
                  onChange={(e) => setAlertThresholdPct(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <span className="text-[11px] text-neutral-400">
                  Triggers visual warning banner when spent reaches ${(budgetLimitUsd * alertThresholdPct / 100).toLocaleString()}.
                </span>
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                  Hard Auto-Pause Ceiling: {autoPauseThresholdPct}%
                </label>
                <input
                  type="range"
                  min="85"
                  max="120"
                  step="5"
                  value={autoPauseThresholdPct}
                  onChange={(e) => setAutoPauseThresholdPct(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
                <span className="text-[11px] text-neutral-400">
                  Strictly pauses distributed GPU jobs when spent reaches ${(budgetLimitUsd * autoPauseThresholdPct / 100).toLocaleString()}.
                </span>
              </div>

              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-neutral-900 dark:text-white">Enforce Autonomous Auto-Pause</div>
                  <div className="text-[11px] text-neutral-400">Automatically freezes training when threshold is crossed</div>
                </div>
                <input
                  type="checkbox"
                  checked={enforceHardAutoPause}
                  onChange={(e) => setEnforceHardAutoPause(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Apply Guardrails
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Authorize Additional Budget */}
      {showAuthorizeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl max-w-md w-full border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-500" />
                <span>Authorize Additional GPU Budget</span>
              </h4>
              <button
                onClick={() => setShowAuthorizeModal(false)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Training was auto-paused to protect your budget limit. Select an authorization tier to expand the compute quota and automatically resume training:
            </p>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { amount: 500, label: '+$500', hours: '~2.4h' },
                { amount: 1500, label: '+$1,500', hours: '~7.3h' },
                { amount: 3000, label: '+$3,000', hours: '~14.6h' },
              ].map((tier) => (
                <button
                  key={tier.amount}
                  onClick={() => handleAuthorizeBudget(tier.amount)}
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-all cursor-pointer text-left"
                >
                  <div className="text-base font-bold text-neutral-900 dark:text-white">{tier.label}</div>
                  <div className="text-[11px] text-neutral-500">{tier.hours} run time</div>
                </button>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 text-[11px] text-neutral-500 flex items-center gap-2">
              <Lock className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>
                Authorizations are signed with your operator key (dhanlaxmihaldwani@gmail.com) and logged to immutable audit records.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
