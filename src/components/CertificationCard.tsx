import React from 'react';
import { 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Play, 
  RefreshCw
} from 'lucide-react';
import { CertificationMetrics } from '../lib/certify';

interface CertificationCardProps {
  certification?: CertificationMetrics | null;
  modelName: string;
  onRunCertification?: () => void;
  onBuildApp?: () => void;
  isRunning?: boolean;
}

export const CertificationCard: React.FC<CertificationCardProps> = ({
  certification,
  modelName,
  onRunCertification,
  onBuildApp,
  isRunning = false,
}) => {
  // If no certification provided yet
  const cert: CertificationMetrics = certification || {
    score: 0,
    verdict: 'unverified',
    heldOutCount: 0,
    wordF1: 0,
    exactMatch: 0,
    validWordsPct: 0,
    hasRepetitionLoop: false,
    missingChecks: ['No held-out test set evaluated yet. Click Run Verification below.'],
    testedAt: new Date().toISOString(),
  };

  const isCertified = cert.verdict === 'certified';
  const isGood = cert.verdict === 'good';
  const isUnverified = cert.verdict === 'unverified';

  return (
    <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
            isCertified ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400' :
            isGood ? 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400' :
            isUnverified ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500' :
            'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
          }`}>
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                96% Quality Certification Gate
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isCertified ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' :
                isGood ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300 dark:border-blue-800' :
                isUnverified ? 'bg-neutral-50 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700' :
                'bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800'
              }`}>
                {cert.verdict.toUpperCase()}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
              Strict mathematical held-out evaluation: Target &gt;= 96.0% Word F1, Exact Match &gt;= 85%, zero repetition loops.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onRunCertification && (
            <button
              onClick={onRunCertification}
              disabled={isRunning}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Evaluating...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-blue-600" />
                  <span>Run Verification</span>
                </>
              )}
            </button>
          )}

          {onBuildApp && (
            <button
              onClick={onBuildApp}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Build Chatbot App</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[10px] text-neutral-500 font-medium">Measured Word F1</div>
          <div className={`text-xl font-black mt-1 ${cert.wordF1 >= 96 ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'}`}>
            {isUnverified ? '--' : `${cert.wordF1}%`}
          </div>
          <span className="text-[10px] text-neutral-400 font-semibold">Goal: &gt;= 96.0%</span>
        </div>

        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[10px] text-neutral-500 font-medium">Exact Match Rate</div>
          <div className={`text-xl font-black mt-1 ${cert.exactMatch >= 85 ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'}`}>
            {isUnverified ? '--' : `${cert.exactMatch}%`}
          </div>
          <span className="text-[10px] text-neutral-400 font-semibold">Goal: &gt;= 85.0%</span>
        </div>

        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[10px] text-neutral-500 font-medium">Valid Words</div>
          <div className={`text-xl font-black mt-1 ${cert.validWordsPct >= 90 ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'}`}>
            {isUnverified ? '--' : `${cert.validWordsPct}%`}
          </div>
          <span className="text-[10px] text-neutral-400 font-semibold">Goal: &gt;= 90.0%</span>
        </div>

        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[10px] text-neutral-500 font-medium">Held-Out Test Cases</div>
          <div className="text-xl font-black text-neutral-900 dark:text-white mt-1">
            {cert.heldOutCount}
          </div>
          <span className="text-[10px] text-neutral-400 font-semibold">Min: 10 cases</span>
        </div>
      </div>

      {/* Missing checks / Gate requirements */}
      {cert.missingChecks && cert.missingChecks.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Missing Requirements for 96% Certification:</span>
          </div>
          <ul className="space-y-1 pl-5 list-disc text-[11px] text-amber-800 dark:text-amber-300">
            {cert.missingChecks.map((check, idx) => (
              <li key={idx}>{check}</li>
            ))}
          </ul>
        </div>
      )}

      {isCertified && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>Certified Model Quality:</strong> {modelName} passed all held-out criteria with {cert.wordF1}% F1 and 0 repetition loops!
          </span>
        </div>
      )}
    </div>
  );
};
