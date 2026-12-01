import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  Code2,
  Activity,
  Layers,
  Clock,
  Sparkles,
  Sliders,
  CheckCircle2,
  ArrowRight,
  GitGraph,
  Maximize2,
  Minimize2,
  Keyboard,
  Presentation,
} from 'lucide-react';

export const AlgorithmVisualizer = ({ trace, customPrompt = '' }) => {
  const [selectedAlgorithmId, setSelectedAlgorithmId] = useState(() => {
    return trace?.comparison?.activeAlgorithm || trace?.algorithm || 'quicksort';
  });

  // Sync selected algorithm if trace prop changes
  useEffect(() => {
    if (trace?.comparison?.activeAlgorithm) {
      setSelectedAlgorithmId(trace.comparison.activeAlgorithm);
    } else if (trace?.algorithm) {
      setSelectedAlgorithmId(trace.algorithm);
    }
  }, [trace]);

  const activeTrace = useMemo(() => {
    if (trace?.comparison?.algorithms && Array.isArray(trace.comparison.algorithms)) {
      const match = trace.comparison.algorithms.find((a) => a.id === selectedAlgorithmId);
      if (match?.trace) {
        return {
          ...match.trace,
          comparison: trace.comparison,
        };
      }
    }
    return trace;
  }, [trace, selectedAlgorithmId]);

  if (!activeTrace || !Array.isArray(activeTrace.steps) || activeTrace.steps.length === 0) {
    return (
      <div
        role="region"
        aria-label="Algorithm Visualizer Empty State"
        className="p-8 text-center text-slate-400 bg-[#080c14] rounded-2xl border border-slate-800"
      >
        <Activity className="w-10 h-10 text-slate-600 mx-auto mb-2" />
        <p className="text-sm font-semibold text-white">No Visualization Trace Available</p>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Ask an algorithm question (e.g. Quicksort, Mergesort, Binary Search, BFS, or Recursion) to generate a step-by-step visual trace.
        </p>
      </div>
    );
  }

  const { algorithm, title, category, complexity, pseudocode = [], steps = [] } = activeTrace;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 0.5x, 1x, 1.5x, 2x
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef(null);
  const pseudocodeContainerRef = useRef(null);
  const codeLinesRef = useRef([]);

  // Handle switching algorithm tab in comparison mode
  const handleSelectAlgorithm = useCallback((algoId) => {
    if (algoId === selectedAlgorithmId) return;
    setSelectedAlgorithmId(algoId);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [selectedAlgorithmId]);

  // Handle Play/Pause
  const togglePlay = useCallback(() => {
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying((prev) => !prev);
  }, [currentStepIndex, steps.length]);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  }, [steps.length]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  const handleJumpToEnd = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(steps.length - 1);
  }, [steps.length]);

  const togglePresentation = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        if (currentStepIndex >= steps.length - 1) {
          setCurrentStepIndex(0);
        }
        setIsPlaying(true);
        try {
          if (containerRef.current?.requestFullscreen && !document.fullscreenElement) {
            containerRef.current.requestFullscreen().catch(() => {});
          }
        } catch (_) {}
      } else {
        setIsPlaying(false);
        try {
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        } catch (_) {}
      }
      return next;
    });
  }, [currentStepIndex, steps.length]);

  // Sync with browser native fullscreen exit (e.g. Esc key) and lock body scroll
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
        setIsPlaying(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Global & scoped keyboard controls for playback & stepping
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Do not intercept if user is typing in form controls
      if (e.target?.matches?.('input, textarea, select')) return;

      if (e.key === 'ArrowRight' || e.key === 'l' || (isFullscreen && e.key === 'PageDown')) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'h' || (isFullscreen && e.key === 'PageUp')) {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'End') {
        e.preventDefault();
        handleJumpToEnd();
      } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        togglePresentation();
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        setIsPlaying(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, togglePlay, handleReset, handleJumpToEnd, togglePresentation, isFullscreen]);

  // Playback timer loop
  useEffect(() => {
    let timer;
    if (isPlaying) {
      const delay = Math.max(300, Math.floor(1200 / playbackSpeed));
      timer = setTimeout(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, delay);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, steps.length, playbackSpeed]);

  const activeStep = steps[currentStepIndex] || steps[0];
  const { state = {}, description = '', codeLine = 0 } = activeStep;

  // Auto-scroll active pseudocode line into view smoothly
  useEffect(() => {
    if (codeLinesRef.current[codeLine]) {
      codeLinesRef.current[codeLine].scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [codeLine]);

  // Max value calculation for array bar height normalization
  const maxArrayVal = useMemo(() => {
    if (!state.array || !Array.isArray(state.array)) return 100;
    const vals = state.array.map((x) => Number(x.value) || 0);
    return Math.max(...vals, 10);
  }, [state.array]);

  // Helper for status colors of array bars
  const getBarColor = (status) => {
    switch (status) {
      case 'comparing':
        return 'bg-amber-400 text-black border-amber-300 shadow-lg shadow-amber-400/40 animate-pulse';
      case 'swapping':
        return 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/50 scale-105';
      case 'pivot':
        return 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-600/40';
      case 'sorted':
        return 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/30';
      case 'subrange':
        return 'bg-blue-500 text-white border-blue-400';
      case 'eliminated':
        return 'bg-slate-800 text-slate-500 opacity-30 border-slate-700';
      default:
        return 'bg-slate-700 hover:bg-slate-600 text-white border-slate-600';
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={title || 'Algorithm Execution Visualizer'}
      className={`bg-[#070b12] text-slate-200 overflow-hidden shadow-2xl focus:outline-none ${
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col rounded-none border-0'
          : 'w-full rounded-2xl border border-slate-800'
      }`}
    >
      {/* ── Presentation Progress Bar (Fullscreen Slideshow) ── */}
      {isFullscreen && (
        <div className="w-full h-1 bg-slate-900 shrink-0" aria-hidden="true">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      )}

      {/* ── Top Header Bar ── */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 bg-[#0a0f1a] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md shrink-0">
            {isFullscreen ? <Presentation className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-display font-bold text-white tracking-tight ${isFullscreen ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
                {title || 'Algorithm Execution Visualizer'}
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/25 lowercase">
                {category || 'algorithm'}
              </span>
              {isFullscreen && (
                <span className="px-2 py-0.5 text-[10px] font-mono rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  {isPlaying ? 'slideshow: playing' : 'slideshow: paused'}
                </span>
              )}
            </div>
            <p className={`font-mono text-slate-400 mt-0.5 ${isFullscreen ? 'text-xs sm:text-sm' : 'text-xs'}`}>
              {isFullscreen ? `Slide ${currentStepIndex + 1} of ${steps.length}` : `step ${currentStepIndex + 1} of ${steps.length}`} — {activeStep.state?.actionMessage || activeStep.description}
            </p>
          </div>
        </div>

        {/* Complexity Pills & Fullscreen Presentation Toggle */}
        <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
          {complexity?.timeAvg && (
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Time: <strong className="text-white">{complexity.timeAvg}</strong></span>
            </div>
          )}
          {complexity?.space && (
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Space: <strong className="text-white">{complexity.space}</strong></span>
            </div>
          )}
          <button
            type="button"
            onClick={togglePresentation}
            aria-label={isFullscreen ? 'Exit Presentation Slideshow (Esc or F)' : 'Start Presentation Slideshow (F)'}
            title={isFullscreen ? 'Exit Presentation (Esc or F)' : 'Presentation Slideshow (F)'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              isFullscreen
                ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4" />
                <span className="hidden sm:inline text-[11px]">Exit Slideshow</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span className="hidden sm:inline text-[11px]">Present</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Comparison Switcher Banner (when comparing e.g. Quicksort vs Mergesort) ── */}
      {trace?.comparison?.algorithms?.length > 1 && (
        <div className="px-4 sm:px-5 py-2.5 bg-[#0e1526] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <GitGraph className="w-3.5 h-3.5 text-blue-400" /> Compare:
            </span>
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#070b12] border border-slate-800">
              {trace.comparison.algorithms.map((algo) => {
                const isSelected = selectedAlgorithmId === algo.id;
                return (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => handleSelectAlgorithm(algo.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none flex items-center gap-2 ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{algo.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${isSelected ? 'bg-blue-700/80 text-blue-100' : 'bg-slate-800 text-slate-400'}`}>
                      {algo.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparative Metrics / Trade-offs */}
          {(() => {
            const currentMeta = trace.comparison.algorithms.find((a) => a.id === selectedAlgorithmId);
            return (
              <div className="text-[11px] font-mono text-slate-400 hidden lg:flex items-center gap-3">
                <span>
                  Space:{' '}
                  <strong className={currentMeta?.space === 'O(1)' || currentMeta?.space === 'O(log N)' ? 'text-emerald-400' : 'text-slate-300'}>
                    {currentMeta?.space || 'O(1)'}
                  </strong>
                </span>
                <span className="text-slate-700">|</span>
                <span>
                  Stable:{' '}
                  <strong className={currentMeta?.stable ? 'text-emerald-400' : 'text-amber-400'}>
                    {currentMeta?.stable ? 'Yes' : 'No'}
                  </strong>
                </span>
                <span className="text-slate-700">|</span>
                <span>
                  Worst-Case:{' '}
                  <strong className={currentMeta?.timeWorst === 'O(N log N)' ? 'text-emerald-400' : 'text-rose-400'}>
                    {currentMeta?.timeWorst || 'O(N²)'}
                  </strong>
                </span>
                {currentMeta?.paradigm && (
                  <>
                    <span className="text-slate-700">|</span>
                    <span className="text-slate-400 max-w-[220px] truncate" title={currentMeta.paradigm}>
                      {currentMeta.paradigm}
                    </span>
                  </>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ── Main Interactive Split Screen ── */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 ${isFullscreen ? 'flex-1 overflow-y-auto' : ''}`}>
        {/* ── Left / Center: Visual Data Structure Canvas (Col 7) ── */}
        <div className={`lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between bg-[#060910] relative ${isFullscreen ? 'min-h-[440px] sm:p-8' : 'min-h-[380px] sm:min-h-[420px]'}`}>
          {/* Floating Presentation Slide Navigation Arrows */}
          {isFullscreen && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                aria-label="Previous Slide (Left Arrow)"
                className="hidden sm:flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700/80 shadow-lg disabled:opacity-25 disabled:pointer-events-none transition-all focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={currentStepIndex === steps.length - 1}
                aria-label="Next Slide (Right Arrow)"
                className="hidden sm:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700/80 shadow-lg disabled:opacity-25 disabled:pointer-events-none transition-all focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Action Callout Banner */}
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between pb-4 border-b border-slate-800/60 mb-4"
          >
            <div className="flex items-center space-x-2.5">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 shrink-0">
                {activeStep.state?.action || 'RUNNING'}
              </span>
              <p className={`font-sans font-medium text-slate-200 ${isFullscreen ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}>
                {activeStep.description}
              </p>
            </div>
          </div>

          {/* 1. Array / Sorting View */}
          {state.array && Array.isArray(state.array) && (
            <div className="flex-1 flex flex-col justify-end items-center my-4">
              <div className="w-full flex items-end justify-center gap-2 sm:gap-3 px-2 h-52 sm:h-64">
                {state.array.map((item, idx) => {
                  const heightPercent = Math.max(15, Math.min(100, (item.value / maxArrayVal) * 100));
                  return (
                    <div key={idx} className="flex-1 max-w-[48px] flex flex-col items-center justify-end h-full group">
                      {/* Value label */}
                      <span className="text-xs font-mono font-bold text-white mb-1.5 drop-shadow">
                        {item.value}
                      </span>

                      {/* Bar element */}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-t-lg border transition-all duration-300 flex items-center justify-center font-mono text-xs font-bold ${getBarColor(
                          item.status
                        )}`}
                      >
                        <span className="hidden sm:inline opacity-80 text-[10px]">{item.status === 'pivot' ? 'P' : ''}</span>
                      </div>

                      {/* Index label below */}
                      <span className="text-[10px] font-mono text-slate-500 mt-2">
                        [{item.index ?? idx}]
                      </span>

                      {/* Pointer badges (low, high, pivot, i, j) */}
                      <div className="h-5 mt-1 flex flex-wrap items-center justify-center gap-1">
                        {state.pointers?.low === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-blue-600 text-white rounded">low</span>
                        )}
                        {state.pointers?.high === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-rose-600 text-white rounded">high</span>
                        )}
                        {state.pointers?.pivot === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-purple-600 text-white rounded">piv</span>
                        )}
                        {state.pointers?.mid === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-amber-500 text-black rounded">mid</span>
                        )}
                        {state.pointers?.i === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-indigo-500 text-white rounded">i</span>
                        )}
                        {state.pointers?.j === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-emerald-500 text-white rounded">j</span>
                        )}
                        {state.pointers?.k === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-cyan-500 text-black rounded">k</span>
                        )}
                        {state.pointers?.minIdx === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-amber-400 text-black rounded">min</span>
                        )}
                        {state.pointers?.key === idx && (
                          <span className="px-1 py-0.2 text-[9px] font-mono font-bold bg-purple-500 text-white rounded">key</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-6 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-700" /> Default</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-400" /> Comparing</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500" /> Swapping</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-purple-600" /> Pivot</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500" /> Subarray</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Sorted</span>
              </div>
            </div>
          )}

          {/* 2. Recursion / Call Stack View */}
          {activeStep.callStack && (
            <div className="flex-1 flex flex-col justify-center my-4 p-4 rounded-xl bg-[#0a0f1a] border border-slate-800">
              <div className="flex items-center justify-between mb-3 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1 text-purple-400 font-bold uppercase tracking-wider">
                  <Layers className="w-3.5 h-3.5 text-purple-400" /> Runtime Call Stack (Depth: {activeStep.callStack.length})
                </span>
                <span className="text-[10px] text-slate-500">LIFO Execution Context</span>
              </div>

              {activeStep.callStack.length === 0 ? (
                <div className="py-8 text-center text-slate-600 font-mono text-xs">
                  Stack empty. Execution completed.
                </div>
              ) : (
                <div className="flex flex-col-reverse gap-2 max-h-56 overflow-y-auto no-scrollbar">
                  {activeStep.callStack.map((frame, fIdx) => {
                    const isTop = fIdx === activeStep.callStack.length - 1;
                    return (
                      <div
                        key={fIdx}
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all font-mono text-xs ${
                          isTop
                            ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/20 scale-[1.01]'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <span className={`w-2 h-2 rounded-full ${isTop ? 'bg-purple-400 animate-pulse' : 'bg-slate-600'}`} />
                          <span className="font-bold">{frame.fn || 'function'}({frame.arg ?? frame.args})</span>
                        </div>
                        <span className="text-[10px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                          {isTop ? 'Active Frame' : 'Suspended'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. Graph View (BFS / DFS) */}
          {state.graphNodes && Array.isArray(state.graphNodes) && (
            <div className="flex-1 flex flex-col justify-center my-4 p-4 rounded-xl bg-[#0a0f1a] border border-slate-800">
              <div className="flex items-center justify-between mb-4 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-blue-400 font-bold uppercase tracking-wider">
                  <GitGraph className="w-4 h-4 text-blue-400" /> Graph Traversal Nodes
                </span>
                {state.queue && (
                  <span className="text-amber-400">Queue (FIFO): [{state.queue.join(', ')}]</span>
                )}
                {state.stack && (
                  <span className="text-purple-400">Stack (LIFO): [{state.stack.join(', ')}]</span>
                )}
              </div>

              {/* Node Grid representation */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 py-4">
                {state.graphNodes.map((node) => {
                  const isCurrent = node.status === 'current';
                  const isVisited = node.status === 'visited';
                  const isQueued = node.status === 'queued' || node.status === 'stacked';

                  return (
                    <div
                      key={node.id}
                      className={`h-16 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-blue-600 text-white border-blue-400 shadow-xl shadow-blue-500/40 scale-105'
                          : isVisited
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50'
                          : isQueued
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
                          : 'bg-slate-900 text-slate-500 border-slate-800'
                      }`}
                    >
                      <span className="font-display font-bold text-lg">{node.id}</span>
                      <span className="text-[9px] font-mono uppercase mt-0.5">
                        {node.status}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Visited Set: <strong>{`{${(state.visited || []).join(', ')}}`}</strong></span>
              </div>
            </div>
          )}

          {/* 4. Hardware / Architecture View (CPU vs RAM & Memory Hierarchy) */}
          {state.hardwareState && (
            <div className="flex-1 flex flex-col justify-center my-4 p-4 rounded-xl bg-[#0a0f1a] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-cyan-400" /> Hardware Execution State & Memory Hierarchy
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Active Bus: <strong className={state.busActive ? 'text-emerald-400' : 'text-slate-500'}>{state.busActive ? 'ACTIVE TRANSFER' : 'INTERNAL ALU'}</strong>
                </span>
              </div>

              {/* Data Flow Bus Indicator */}
              <div className="p-2.5 rounded-lg bg-[#070b14] border border-slate-800/90 text-xs font-mono flex items-center justify-between">
                <span className="text-slate-400">Data Bus Transfer:</span>
                <div className="flex items-center gap-2 text-cyan-300 font-bold">
                  <span>{state.source || 'Storage'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                  <span className="text-emerald-300">{state.target || 'CPU'}</span>
                </div>
              </div>

              {/* 4-Stage Hierarchy Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {/* 1. CPU */}
                <div className={`p-3 rounded-xl border transition-all ${
                  state.activeComponent?.includes('CPU')
                    ? 'bg-blue-600/20 border-blue-500 shadow-md shadow-blue-500/20'
                    : 'bg-slate-900/80 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-white uppercase font-mono">CPU Core</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">~0.3ns</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono space-y-0.5">
                    <div>Status: <strong className="text-white">{state.hardwareState.cpu?.status}</strong></div>
                    <div>PC: <span className="text-blue-300 font-bold">{state.hardwareState.cpu?.pc}</span></div>
                    <div className="text-[9px] text-slate-500 pt-1">
                      Regs: R1={state.hardwareState.cpu?.registers?.R1}, R2={state.hardwareState.cpu?.registers?.R2}, R3={state.hardwareState.cpu?.registers?.R3}
                    </div>
                  </div>
                </div>

                {/* 2. Cache */}
                <div className={`p-3 rounded-xl border transition-all ${
                  state.activeComponent?.includes('Cache')
                    ? 'bg-purple-600/20 border-purple-500 shadow-md shadow-purple-500/20'
                    : 'bg-slate-900/80 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-white uppercase font-mono">L1/L2 Cache</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">~1ns</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono space-y-0.5">
                    <div>State: <strong className="text-purple-300">{state.hardwareState.cache?.status}</strong></div>
                    <div>Tech: <span className="text-slate-300">Static RAM (SRAM)</span></div>
                    <div className="text-[9px] text-purple-400/80 pt-1">On-die silicon speed</div>
                  </div>
                </div>

                {/* 3. RAM */}
                <div className={`p-3 rounded-xl border transition-all ${
                  state.activeComponent?.includes('RAM')
                    ? 'bg-emerald-600/20 border-emerald-500 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-900/80 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-white uppercase font-mono">System RAM</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">~60ns</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono space-y-0.5">
                    <div>Buffer: <strong className="text-emerald-300">{state.hardwareState.ram?.status}</strong></div>
                    <div className="flex items-center gap-1">
                      Type: <span className="px-1 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">VOLATILE</span>
                    </div>
                    <div className="text-[9px] text-slate-500 pt-1">Capacitor charge refresh</div>
                  </div>
                </div>

                {/* 4. Storage Disk */}
                <div className={`p-3 rounded-xl border transition-all ${
                  state.activeComponent?.includes('Storage') || state.activeComponent?.includes('Disk')
                    ? 'bg-amber-600/20 border-amber-500 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900/80 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-white uppercase font-mono">Storage (SSD)</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">100k ns</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono space-y-0.5">
                    <div>State: <strong className="text-amber-300">{state.hardwareState.disk?.status}</strong></div>
                    <div className="flex items-center gap-1">
                      Type: <span className="px-1 py-0.2 rounded bg-blue-500/20 text-blue-300 text-[9px] font-bold">NON-VOLATILE</span>
                    </div>
                    <div className="text-[9px] text-slate-500 pt-1">Persistent NAND flash</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Pseudocode & Step Engine (Col 5) ── */}
        <div className="lg:col-span-5 p-5 sm:p-6 bg-[#080d17] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <span className="flex items-center gap-1.5 text-xs font-mono font-medium text-slate-300">
                <Code2 className="w-4 h-4 text-blue-400" /> active pseudocode
              </span>
              <span className="text-[11px] font-mono text-slate-500">line {codeLine + 1}</span>
            </div>

            {/* Pseudocode Editor Line-by-Line */}
            <div
              ref={pseudocodeContainerRef}
              tabIndex={0}
              role="region"
              aria-label="Synchronized Pseudocode Engine"
              className="bg-[#05080f] rounded-xl border border-slate-800/80 p-3.5 font-mono text-xs overflow-x-auto max-h-72 overflow-y-auto no-scrollbar space-y-1 focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              {pseudocode.map((line, lIdx) => {
                const isActiveLine = lIdx === codeLine;
                return (
                  <div
                    key={lIdx}
                    ref={(el) => (codeLinesRef.current[lIdx] = el)}
                    className={`flex items-center px-2 py-1 rounded transition-colors ${
                      isActiveLine
                        ? 'bg-blue-600/25 border-l-2 border-blue-400 text-white font-medium shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-6 shrink-0 text-slate-600 select-none text-[10px] tabular-nums">
                      {lIdx + 1}
                    </span>
                    <span className="flex-1 whitespace-pre">{line}</span>
                    {isActiveLine && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 ml-2 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Detail Card */}
          <div className="mt-5 p-4 rounded-xl bg-[#0e1422] border border-slate-800">
            <span className="text-[11px] font-mono text-slate-400 block mb-1">
              pedagogical insight
            </span>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {activeStep.description}
            </p>
          </div>
        </div>
      </div>

      {/* ── Bottom Controls Bar ── */}
      <div className="p-3 sm:p-4 border-t border-slate-800/80 bg-[#0a0f1a] flex flex-wrap items-center justify-between gap-3">
        {/* Playback Buttons */}
        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            type="button"
            onClick={handleReset}
            title="Reset to step 0 (Home)"
            aria-label="Reset to step 0 (Home)"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            title="Previous step (Left Arrow or H)"
            aria-label="Previous step (Left Arrow or H)"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            title={isPlaying ? 'Pause animation (Space or K)' : 'Play animation (Space or K)'}
            aria-label={isPlaying ? 'Pause animation (Space or K)' : 'Play animation (Space or K)'}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs flex items-center gap-1.5 transition-colors shadow-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-white" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Play</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={currentStepIndex === steps.length - 1}
            title="Next step (Right Arrow or L)"
            aria-label="Next step (Right Arrow or L)"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleJumpToEnd}
            title="Jump to final sorted state (End)"
            aria-label="Jump to final sorted state (End)"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Step Scrubber Slider */}
        <div className="flex-1 min-w-[140px] max-w-xs sm:max-w-md mx-1 sm:mx-2 flex items-center space-x-2 sm:space-x-3">
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={currentStepIndex}
            aria-label="Algorithm execution step scrubber"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={currentStepIndex + 1}
            aria-valuetext={`Step ${currentStepIndex + 1} of ${steps.length}: ${activeStep.state?.actionMessage || activeStep.description}`}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentStepIndex(Number(e.target.value));
            }}
            className="w-full accent-blue-500 cursor-pointer h-2 sm:h-1.5 bg-slate-800 rounded-lg focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none touch-pan-x"
          />
          <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
            {currentStepIndex + 1}/{steps.length}
          </span>
        </div>

        {/* Speed Selector & Keyboard Shortcut Hint */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-500 text-[10px] hidden sm:inline">Speed:</span>
          {[0.5, 1, 1.5, 2].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackSpeed(spd)}
              aria-label={`Set speed to ${spd}x`}
              aria-pressed={playbackSpeed === spd}
              className={`min-h-[32px] min-w-[32px] sm:min-h-[26px] sm:min-w-[26px] px-2 py-1 sm:py-0.5 rounded text-[11px] font-mono flex items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                playbackSpeed === spd
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {spd}x
            </button>
          ))}
          <span className="hidden lg:inline text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
            {'Space: play, ←/→: step, F: fullscreen'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmVisualizer;
