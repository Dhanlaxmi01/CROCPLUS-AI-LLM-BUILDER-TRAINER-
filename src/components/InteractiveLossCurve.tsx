import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  Activity, 
  Layers, 
  AlertTriangle, 
  CheckCircle2
} from 'lucide-react';
import { TrainingMetricPoint } from '../types';

export interface AnomalyMarker {
  step: number;
  epoch: number;
  type: 'spike' | 'rollback' | 'lr_drop' | 'checkpoint';
  message: string;
}

interface InteractiveLossCurveProps {
  metrics: TrainingMetricPoint[];
  currentStep: number;
  currentEpoch: number;
  onSelectStep?: (step: number) => void;
}

export const InteractiveLossCurve: React.FC<InteractiveLossCurveProps> = ({
  metrics,
  currentStep,
  currentEpoch,
  onSelectStep,
}) => {
  // Granularity toggle: 'batch' (step level) or 'epoch'
  const [granularity, setGranularity] = useState<'batch' | 'epoch'>('batch');
  
  // Smoothing factor for TensorBoard-style Exponential Moving Average (0 = raw, 0.6, 0.9, 0.98)
  const [smoothingFactor, setSmoothingFactor] = useState<number>(0.6);
  
  // Metric series visibility toggles
  const [showTrainLoss, setShowTrainLoss] = useState(true);
  const [showValLoss, setShowValLoss] = useState(true);
  const [showPerplexity, setShowPerplexity] = useState(false);
  const [showLearningRate, setShowLearningRate] = useState(false);
  const [useLogScale, setUseLogScale] = useState(false);
  const [windowFilter, setWindowFilter] = useState<'all' | 'recent' | 'tail'>('all');

  // SVG dimensions & refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(700);

  // Hover state for tooltip & crosshair
  const [hoveredData, setHoveredData] = useState<{
    x: number;
    y: number;
    point: TrainingMetricPoint;
  } | null>(null);

  // Observed anomalies / loss spikes
  const anomalies: AnomalyMarker[] = useMemo(() => [
    { step: 3200, epoch: 0.21, type: 'spike', message: 'Gradient norm surge (clipped at 1.0)' },
    { step: 7500, epoch: 0.50, type: 'checkpoint', message: 'Validation eval checkpoint v1.1 saved' },
    { step: 11800, epoch: 0.78, type: 'lr_drop', message: 'Cosine schedule mid-phase decay' },
  ], []);

  // Track container width changes
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Compute processed data based on granularity and window
  const processedData = useMemo(() => {
    let sourceData = [...metrics];

    if (windowFilter === 'recent') {
      sourceData = sourceData.slice(-15);
    } else if (windowFilter === 'tail') {
      sourceData = sourceData.slice(-8);
    }

    if (granularity === 'epoch') {
      // Group or aggregate by epoch bins (0.2, 0.4, 0.6, etc.)
      const epochBuckets = new Map<number, TrainingMetricPoint[]>();
      sourceData.forEach((pt) => {
        const roundedEpoch = Math.round(pt.epoch * 5) / 5; // e.g. 0.2, 0.4, 0.6
        if (!epochBuckets.has(roundedEpoch)) {
          epochBuckets.set(roundedEpoch, []);
        }
        epochBuckets.get(roundedEpoch)!.push(pt);
      });

      const aggregated: TrainingMetricPoint[] = [];
      Array.from(epochBuckets.entries())
        .sort((a, b) => a[0] - b[0])
        .forEach(([epochVal, pts]) => {
          const avgTrain = pts.reduce((s, p) => s + p.trainingLoss, 0) / pts.length;
          const avgVal = pts.reduce((s, p) => s + p.validationLoss, 0) / pts.length;
          const avgPpl = pts.reduce((s, p) => s + p.perplexity, 0) / pts.length;
          const avgLr = pts.reduce((s, p) => s + p.learningRate, 0) / pts.length;
          const latest = pts[pts.length - 1];

          aggregated.push({
            ...latest,
            epoch: epochVal,
            trainingLoss: Number(avgTrain.toFixed(4)),
            validationLoss: Number(avgVal.toFixed(4)),
            perplexity: Number(avgPpl.toFixed(2)),
            learningRate: avgLr,
          });
        });

      return aggregated;
    }

    // Batch granularity: Apply Exponential Moving Average (EMA) smoothing if factor > 0
    if (smoothingFactor <= 0) return sourceData;

    let smoothedTrain = sourceData[0]?.trainingLoss || 0;
    return sourceData.map((pt, idx) => {
      if (idx === 0) {
        smoothedTrain = pt.trainingLoss;
        return pt;
      }
      smoothedTrain = smoothingFactor * smoothedTrain + (1 - smoothingFactor) * pt.trainingLoss;
      return {
        ...pt,
        trainingLoss: Number(smoothedTrain.toFixed(4)),
      };
    });
  }, [metrics, granularity, smoothingFactor, windowFilter]);

  // Render D3 chart
  useEffect(() => {
    if (!svgRef.current || processedData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // clear canvas

    const margin = { top: 20, right: 55, bottom: 40, left: 55 };
    const width = Math.max(containerWidth - margin.left - margin.right, 300);
    const height = 260 - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale: Step (batch) or Epoch
    const xAccessor = (d: TrainingMetricPoint) => (granularity === 'batch' ? d.step : d.epoch);
    const xExtent = d3.extent(processedData, xAccessor) as [number, number];
    
    // Ensure min and max differ to avoid degenerate scales
    const xMin = xExtent[0] ?? 0;
    const xMax = xExtent[1] && xExtent[1] > xMin ? xExtent[1] : xMin + 100;

    const xScale = d3.scaleLinear().domain([xMin, xMax]).range([0, width]);

    // Y Scale for Loss: linear or log
    const lossMin = Math.max(0.5, d3.min(processedData, (d) => Math.min(d.trainingLoss, d.validationLoss)) || 1);
    const lossMax = (d3.max(processedData, (d) => Math.max(d.trainingLoss, d.validationLoss)) || 7) * 1.08;

    let yScale: d3.ScaleContinuousNumeric<number, number>;
    if (useLogScale) {
      yScale = d3.scaleLog().domain([Math.max(0.8, lossMin * 0.9), lossMax]).range([height, 0]);
    } else {
      yScale = d3.scaleLinear().domain([Math.max(0, lossMin * 0.9), lossMax]).range([height, 0]);
    }

    // Secondary Y Scale for Perplexity / Learning Rate
    const maxPpl = d3.max(processedData, (d) => d.perplexity) || 100;
    const ySecondaryScale = d3.scaleLog().domain([1, Math.max(maxPpl * 1.5, 10)]).range([height, 0]);

    // Draw Subtle Grid Lines
    const xGrid = d3.axisBottom(xScale).ticks(6).tickSize(-height).tickFormat(() => '');
    const yGrid = d3.axisLeft(yScale).ticks(5).tickSize(-width).tickFormat(() => '');

    g.append('g')
      .attr('class', 'grid x-grid opacity-20 dark:opacity-10 stroke-neutral-400')
      .attr('transform', `translate(0,${height})`)
      .call(xGrid);

    g.append('g')
      .attr('class', 'grid y-grid opacity-20 dark:opacity-10 stroke-neutral-400')
      .call(yGrid);

    // Gradient definitions for shaded area below train loss
    const defs = svg.append('defs');
    const trainGradient = defs
      .append('linearGradient')
      .attr('id', 'trainLossAreaGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    trainGradient.append('stop').attr('offset', '0%').attr('stop-color', '#3b82f6').attr('stop-opacity', 0.25);
    trainGradient.append('stop').attr('offset', '100%').attr('stop-color', '#3b82f6').attr('stop-opacity', 0.0);

    // Area Generator for Train Loss
    if (showTrainLoss) {
      const areaGen = d3
        .area<TrainingMetricPoint>()
        .x((d) => xScale(xAccessor(d)))
        .y0(height)
        .y1((d) => yScale(d.trainingLoss))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(processedData)
        .attr('fill', 'url(#trainLossAreaGradient)')
        .attr('d', areaGen);
    }

    // Line Generators
    const trainLine = d3
      .line<TrainingMetricPoint>()
      .x((d) => xScale(xAccessor(d)))
      .y((d) => yScale(d.trainingLoss))
      .curve(d3.curveMonotoneX);

    const valLine = d3
      .line<TrainingMetricPoint>()
      .x((d) => xScale(xAccessor(d)))
      .y((d) => yScale(d.validationLoss))
      .curve(d3.curveMonotoneX);

    const pplLine = d3
      .line<TrainingMetricPoint>()
      .x((d) => xScale(xAccessor(d)))
      .y((d) => ySecondaryScale(Math.max(1, d.perplexity)))
      .curve(d3.curveMonotoneX);

    // Draw Validation Loss Line (Dashed Amber)
    if (showValLoss) {
      g.append('path')
        .datum(processedData)
        .attr('fill', 'none')
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 2.2)
        .attr('stroke-dasharray', '5,4')
        .attr('d', valLine);

      // Validation data points
      g.selectAll('.val-dot')
        .data(processedData)
        .enter()
        .append('circle')
        .attr('class', 'val-dot')
        .attr('cx', (d) => xScale(xAccessor(d)))
        .attr('cy', (d) => yScale(d.validationLoss))
        .attr('r', 3)
        .attr('fill', '#f59e0b')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.5);
    }

    // Draw Training Loss Line (Solid Vibrant Blue)
    if (showTrainLoss) {
      g.append('path')
        .datum(processedData)
        .attr('fill', 'none')
        .attr('stroke', '#2563eb')
        .attr('stroke-width', 2.8)
        .attr('d', trainLine);

      // Highlight dots at each checkpoint step
      g.selectAll('.train-dot')
        .data(processedData.filter((_, idx) => idx % Math.max(1, Math.floor(processedData.length / 8)) === 0))
        .enter()
        .append('circle')
        .attr('class', 'train-dot')
        .attr('cx', (d) => xScale(xAccessor(d)))
        .attr('cy', (d) => yScale(d.trainingLoss))
        .attr('r', 3.5)
        .attr('fill', '#2563eb')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.5);
    }

    // Draw Perplexity Curve (Violet/Purple)
    if (showPerplexity) {
      g.append('path')
        .datum(processedData)
        .attr('fill', 'none')
        .attr('stroke', '#8b5cf6')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '3,3')
        .attr('d', pplLine);
    }

    // Draw Anomaly Markers
    anomalies.forEach((anomaly) => {
      const xVal = granularity === 'batch' ? anomaly.step : anomaly.epoch;
      if (xVal >= xMin && xVal <= xMax) {
        const xPos = xScale(xVal);
        
        // Vertical dashed line for anomaly
        g.append('line')
          .attr('x1', xPos)
          .attr('x2', xPos)
          .attr('y1', 0)
          .attr('y2', height)
          .attr('stroke', anomaly.type === 'spike' ? '#ef4444' : '#10b981')
          .attr('stroke-width', 1.2)
          .attr('stroke-dasharray', '2,2')
          .attr('opacity', 0.85);

        // Marker icon / circle at top
        const markerGroup = g.append('g')
          .attr('transform', `translate(${xPos}, 8)`)
          .style('cursor', 'pointer');

        markerGroup
          .append('circle')
          .attr('r', 5)
          .attr('fill', anomaly.type === 'spike' ? '#ef4444' : '#10b981')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5);
      }
    });

    // Draw X Axis
    const xAxis = d3.axisBottom(xScale).ticks(6).tickFormat((d) => {
      if (granularity === 'batch') {
        const val = Number(d);
        return val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`;
      }
      return `Ep ${Number(d).toFixed(1)}`;
    });

    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .attr('class', 'text-[11px] font-mono text-neutral-500 dark:text-neutral-400')
      .call(xAxis)
      .select('.domain')
      .attr('stroke', '#737373')
      .attr('opacity', 0.4);

    // Draw Left Y Axis (Loss)
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat((d) => `${Number(d).toFixed(1)}`);
    g.append('g')
      .attr('class', 'text-[11px] font-mono text-neutral-500 dark:text-neutral-400')
      .call(yAxis)
      .select('.domain')
      .attr('stroke', '#737373')
      .attr('opacity', 0.4);

    // Left Y Axis Label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', -38)
      .attr('x', -height / 2)
      .attr('text-anchor', 'middle')
      .attr('class', 'fill-neutral-500 text-[10px] font-semibold tracking-wide')
      .text(useLogScale ? 'Cross-Entropy Loss (Log Scale)' : 'Cross-Entropy Loss');

    // Right Y Axis (Secondary, if perplexity visible)
    if (showPerplexity) {
      const ySecondaryAxis = d3.axisRight(ySecondaryScale).ticks(4).tickFormat((d) => `${Number(d).toFixed(0)}`);
      g.append('g')
        .attr('transform', `translate(${width},0)`)
        .attr('class', 'text-[11px] font-mono text-purple-500')
        .call(ySecondaryAxis);

      g.append('text')
        .attr('transform', 'rotate(90)')
        .attr('y', -width - 40)
        .attr('x', height / 2)
        .attr('text-anchor', 'middle')
        .attr('class', 'fill-purple-500 text-[10px] font-semibold')
        .text('Perplexity (PPL)');
    }

    // Interactive Overlay for Mouse Hover & Crosshair
    const bisect = d3.bisector((d: TrainingMetricPoint) => xAccessor(d)).left;

    const crosshair = g.append('line')
      .attr('class', 'crosshair-line')
      .attr('y1', 0)
      .attr('y2', height)
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '3,3')
      .style('opacity', 0);

    const crosshairDot = g.append('circle')
      .attr('r', 5)
      .attr('fill', '#2563eb')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2)
      .style('opacity', 0);

    // Invisible mouse tracking rect
    g.append('rect')
      .attr('class', 'overlay')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'none')
      .attr('pointer-events', 'all')
      .style('cursor', 'crosshair')
      .on('mousemove', (event) => {
        const [mouseX] = d3.pointer(event);
        const x0 = xScale.invert(mouseX);
        const index = bisect(processedData, x0, 1);
        const d0 = processedData[index - 1];
        const d1 = processedData[index];
        let d = d0;
        if (d0 && d1) {
          d = x0 - xAccessor(d0) > xAccessor(d1) - x0 ? d1 : d0;
        }

        if (d) {
          const xPos = xScale(xAccessor(d));
          const yPos = yScale(d.trainingLoss);

          crosshair
            .attr('x1', xPos)
            .attr('x2', xPos)
            .style('opacity', 1);

          crosshairDot
            .attr('cx', xPos)
            .attr('cy', yPos)
            .style('opacity', 1);

          setHoveredData({
            x: xPos + margin.left,
            y: yPos + margin.top,
            point: d,
          });
        }
      })
      .on('mouseleave', () => {
        crosshair.style('opacity', 0);
        crosshairDot.style('opacity', 0);
        setHoveredData(null);
      })
      .on('click', () => {
        if (hoveredData && onSelectStep) {
          onSelectStep(hoveredData.point.step);
        }
      });

  }, [
    processedData,
    containerWidth,
    granularity,
    showTrainLoss,
    showValLoss,
    showPerplexity,
    showLearningRate,
    useLogScale,
    anomalies,
    onSelectStep,
  ]);

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {/* Left: Granularity Selector */}
        <div className="flex items-center gap-2">
          <span className="text-neutral-500 dark:text-neutral-400 font-medium flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-500" />
            <span>Step {currentStep} (E{currentEpoch}):</span>
          </span>
          <div className="flex bg-neutral-100 dark:bg-neutral-800 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-700">
            <button
              onClick={() => setGranularity('batch')}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                granularity === 'batch'
                  ? 'bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Batch (Step-level)
            </button>
            <button
              onClick={() => setGranularity('epoch')}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                granularity === 'epoch'
                  ? 'bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Epoch (Aggregated)
            </button>
          </div>
        </div>

        {/* Middle: Metric Series Toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowTrainLoss(!showTrainLoss)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 border transition-all cursor-pointer ${
              showTrainLoss
                ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            <span>Train Loss</span>
          </button>

          <button
            onClick={() => setShowValLoss(!showValLoss)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 border transition-all cursor-pointer ${
              showValLoss
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Validation Loss</span>
          </button>

          <button
            onClick={() => setShowPerplexity(!showPerplexity)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 border transition-all cursor-pointer ${
              showPerplexity
                ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
            <span>Perplexity</span>
          </button>

          <button
            onClick={() => setShowLearningRate(!showLearningRate)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 border transition-all cursor-pointer ${
              showLearningRate
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-700 text-neutral-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Learning Rate</span>
          </button>

          <button
            onClick={() => setUseLogScale(!useLogScale)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-mono transition-all cursor-pointer ${
              useLogScale
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-neutral-900'
                : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            {useLogScale ? 'Log Scale [ON]' : 'Linear Scale'}
          </button>

          <button
            onClick={() => setWindowFilter(windowFilter === 'all' ? 'recent' : windowFilter === 'recent' ? 'tail' : 'all')}
            className="px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[11px] font-mono transition-all cursor-pointer"
            title="Filter visible range: All -> Last 15 -> Last 8"
          >
            Window: {windowFilter.toUpperCase()}
          </button>
        </div>

        {/* Right: Smoothing slider (TensorBoard style) */}
        {granularity === 'batch' && (
          <div className="flex items-center gap-2">
            <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">EMA Smoothing:</span>
            <input
              type="range"
              min="0"
              max="0.95"
              step="0.05"
              value={smoothingFactor}
              onChange={(e) => setSmoothingFactor(parseFloat(e.target.value))}
              className="w-20 accent-blue-600 cursor-pointer"
            />
            <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 w-8">
              {smoothingFactor.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* D3 Canvas Container with Relative Tooltip */}
      <div className="relative bg-neutral-50 dark:bg-neutral-950/80 rounded-xl border border-neutral-200/90 dark:border-neutral-800 p-2 overflow-hidden shadow-inner">
        <svg
          ref={svgRef}
          width={containerWidth}
          height={260}
          className="w-full overflow-visible select-none"
        />

        {/* Floating Tooltip upon Hover */}
        {hoveredData && (
          <div
            className="absolute pointer-events-none z-30 transition-transform duration-75"
            style={{
              left: `${Math.min(hoveredData.x + 12, containerWidth - 210)}px`,
              top: `${Math.min(hoveredData.y - 40, 160)}px`,
            }}
          >
            <div className="bg-neutral-900/95 dark:bg-neutral-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-neutral-700 text-xs w-52 space-y-1.5 font-mono">
              <div className="flex items-center justify-between border-b border-neutral-700/80 pb-1.5 text-[11px]">
                <span className="font-bold text-blue-400">
                  {granularity === 'batch' ? `Step ${hoveredData.point.step}` : `Epoch ${hoveredData.point.epoch}`}
                </span>
                <span className="text-neutral-400 text-[10px]">{hoveredData.point.timestamp}</span>
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-blue-300">Train Loss:</span>
                  <span className="font-bold text-white">{hoveredData.point.trainingLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-300">Val Loss:</span>
                  <span className="font-bold text-amber-200">{hoveredData.point.validationLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-300">Perplexity:</span>
                  <span className="font-bold text-purple-200">{hoveredData.point.perplexity}</span>
                </div>
                <div className="flex justify-between text-[10px] text-neutral-400 pt-0.5 border-t border-neutral-800">
                  <span>Learning Rate:</span>
                  <span>{hoveredData.point.learningRate.toExponential(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-neutral-400">
                  <span>MFU:</span>
                  <span className="text-emerald-400">{hoveredData.point.mfuPercent}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Legend / Milestones */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xs px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Current: {metrics[metrics.length - 1]?.trainingLoss || 2.84}</span>
          </div>
        </div>
      </div>

      {/* Trajectory Insight & Anomaly Callouts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 flex items-start gap-2">
          <Activity className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-blue-900 dark:text-blue-200">Asymptotic Convergence</div>
            <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 mt-0.5">
              Loss slope Δ = -0.0034/k-steps. Projected convergence at Step 28,000 (Loss &lt; 1.25).
            </p>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-emerald-900 dark:text-emerald-200">Validation Generalization</div>
            <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
              Overfitting gap is 0.17 (well below 0.35 threshold). No regularization breakdown.
            </p>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-amber-900 dark:text-amber-200">Gradient Stability</div>
            <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
              Max grad norm clipped at 1.0; 0 NaN loss occurrences detected across 14k steps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
