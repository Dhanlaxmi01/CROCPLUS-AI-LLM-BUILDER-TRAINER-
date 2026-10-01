import React from 'react';
import { Activity, ShieldCheck } from 'lucide-react';

interface SimulationBadgeProps {
  label?: string;
  tooltip?: string;
  className?: string;
}

export const SimulationBadge: React.FC<SimulationBadgeProps> = ({
  label = 'SIMULATION',
  tooltip = 'Values are simulated for demonstration purposes without paid cloud API calls.',
  className = '',
}) => {
  return (
    <span
      title={tooltip}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800/80 ${className}`}
    >
      <Activity className="w-2.5 h-2.5" />
      <span>{label}</span>
    </span>
  );
};

interface RealBadgeProps {
  source?: string;
  className?: string;
}

export const RealBadge: React.FC<RealBadgeProps> = ({
  source = 'Local Engine',
  className = '',
}) => {
  return (
    <span
      title={`Computed via real mathematical execution (${source}).`}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/80 ${className}`}
    >
      <ShieldCheck className="w-2.5 h-2.5" />
      <span>REAL: {source}</span>
    </span>
  );
};
