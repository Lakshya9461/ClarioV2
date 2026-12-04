import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStreamAnswer } from '../hooks/useStreamAnswer';
import { QuestionForm } from '../components/QuestionForm';
import { AnswerPanel } from '../components/AnswerPanel';
import {
  Layers,
  Cpu,
  BarChart2,
  Video,
} from 'lucide-react';

const DOMAIN_PILLARS = [
  { icon: Layers, label: 'State traces', desc: 'Step-by-step algorithm and stack inspection' },
  { icon: Cpu, label: 'Memory models', desc: 'Hardware architecture, cache, and heap layouts' },
  { icon: BarChart2, label: 'Complexity proofs', desc: 'Empirical runtime analysis and edge cases' },
  { icon: Video, label: 'Visual walk-throughs', desc: 'Focused concept summaries for viva preparation' },
];

export const Home = () => {
  const location = useLocation();
  const { state, ask, askFollowUp, simplify, reset } = useStreamAnswer();
  const isWorking = state.status === 'ASKING' || state.status === 'STREAMING';
  const hasActiveSession = state.status !== 'IDLE';

  useEffect(() => {
    if (location.state?.autoAsk && state.status === 'IDLE') {
      ask(location.state.autoAsk);
    }
  }, [location.state?.autoAsk]);

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-20">
      {/* ═══ Workstation Hero Section (Shown when no active inquiry) ═══ */}
      {!hasActiveSession && (
        <section className="home-hero space-y-6 p-5 sm:p-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-3 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-blue-200">
            <span className="home-status-dot" aria-hidden="true" />
            Engineering workbench
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl">
              Understand how code and systems <span className="text-blue-300">actually execute.</span>
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore algorithm traces, memory models, and guided concept practice from one workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
            {DOMAIN_PILLARS.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="capability-card p-3.5"
              >
                <div className="capability-icon">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-slate-100">{label}</div>
                <div className="text-[11px] leading-relaxed text-slate-400">{desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══ Inquiry Console ═══ */}
      {!hasActiveSession && (
        <div className="animate-fade-up">
          <QuestionForm onSubmit={ask} isLoading={isWorking} status={state.status} />
        </div>
      )}

      {/* ═══ Active Analysis & Continuous Discussion Session ═══ */}
      {hasActiveSession && (
        <div className="animate-fade-up">
          <AnswerPanel
            state={state}
            onSimplify={simplify}
            onReset={reset}
            onFollowUp={askFollowUp}
          />
        </div>
      )}

      {/* ═══ Idle State Placeholder ═══ */}
      {state.status === 'IDLE' && (
        <div className="animate-fade-up">
          <AnswerPanel state={state} onSimplify={simplify} onReset={reset} />
        </div>
      )}
    </div>
  );
};
