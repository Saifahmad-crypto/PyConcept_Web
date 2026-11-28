import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Rocket, GitBranch, Repeat, Box, X, CheckCircle2, ArrowRight } from 'lucide-react';
import { TopicId } from '../types';
import { sounds } from '../utils/soundEffects';

interface SkillOnboardingModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTopic: (topic: TopicId) => void;
}

interface MiniQuestion {
  prompt: string;
  code: string;
  options: string[];
  correctIdx: number;
}

const PLACEMENT_QUESTIONS: MiniQuestion[] = [
  {
    prompt: 'What will this print?',
    code: 'x = 5\nprint(x * 2 + 1)',
    options: ['10', '11', '521', 'Error'],
    correctIdx: 1,
  },
  {
    prompt: 'What is the output?',
    code: 'score = 72\nif score >= 80:\n    print("A")\nelif score >= 60:\n    print("B")\nelse:\n    print("C")',
    options: ['A', 'B', 'C', 'A B'],
    correctIdx: 1,
  },
  {
    prompt: 'How many times does "Hi" print?',
    code: 'for i in range(1, 4):\n    print("Hi")',
    options: ['2 times', '3 times', '4 times', 'Infinite'],
    correctIdx: 1,
  },
];

export const SkillOnboardingModal: React.FC<SkillOnboardingModalProps> = ({
  open,
  onClose,
  onSelectTopic,
}) => {
  const [mode, setMode] = useState<'pick' | 'quiz' | 'result'>('pick');
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);

  if (!open) return null;

  const markDoneAndOpen = (topic: TopicId) => {
    try {
      localStorage.setItem('pyverse_onboarded_v1', '1');
    } catch {
      // ignore
    }
    sounds.playClick();
    onClose();
    onSelectTopic(topic);
  };

  const handleDismiss = () => {
    try {
      localStorage.setItem('pyverse_onboarded_v1', '1');
    } catch {
      // ignore
    }
    onClose();
  };

  const handleAnswer = (idx: number) => {
    const q = PLACEMENT_QUESTIONS[qIdx];
    const isRight = idx === q.correctIdx;
    const nextScore = isRight ? score + 1 : score;
    if (isRight) sounds.playCorrect();
    else sounds.playClick();

    if (qIdx + 1 < PLACEMENT_QUESTIONS.length) {
      setScore(nextScore);
      setQIdx(qIdx + 1);
    } else {
      setScore(nextScore);
      setMode('result');
      sounds.playLevelUp();
    }
  };

  const recommendedTopic: TopicId =
    score === 3 ? 'loops' : score >= 1 ? 'conditionals' : 'basics';

  const recommendationLabel =
    recommendedTopic === 'loops'
      ? 'Loops & Iteration (Applied)'
      : recommendedTopic === 'conditionals'
      ? 'Conditional Statements (if/elif/else)'
      : 'Python Basics (Variables & Types)';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#3A1D1D] bg-[#120405] p-6 text-white shadow-2xl"
        >
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close onboarding"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9a8585] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E10906]/40 bg-[#E10906]/10 px-3 py-1 text-xs font-mono text-[#ff6b6b]">
            <Sparkles className="h-3.5 w-3.5" />
            30-SECOND SMART START
          </div>

          {mode === 'pick' && (
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Aapka Python Level Kya Hai?
              </h2>
              <p className="mt-1 text-sm text-[#B8A8A8]">
                Sahi topic se shuru karein — ya 30-second ka 3-question check dein.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => markDoneAndOpen('basics')}
                  className="flex w-full items-center justify-between rounded-xl border border-[#2f1515] bg-[#1a0709] p-3.5 text-left transition hover:border-[#E10906]"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
                      <Box className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Bilkul Beginner Hoon</div>
                      <div className="text-xs text-[#9a8585]">Variables, Data Types, print() se start karein</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#9a8585]" />
                </button>

                <button
                  type="button"
                  onClick={() => markDoneAndOpen('conditionals')}
                  className="flex w-full items-center justify-between rounded-xl border border-[#2f1515] bg-[#1a0709] p-3.5 text-left transition hover:border-[#E10906]"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-amber-500/15 p-2 text-amber-400">
                      <GitBranch className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Basics Aate Hain</div>
                      <div className="text-xs text-[#9a8585]">if / elif / else & Decision Trees explore karein</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#9a8585]" />
                </button>

                <button
                  type="button"
                  onClick={() => markDoneAndOpen('loops')}
                  className="flex w-full items-center justify-between rounded-xl border border-[#2f1515] bg-[#1a0709] p-3.5 text-left transition hover:border-[#E10906]"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-500/15 p-2 text-blue-400">
                      <Repeat className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Loops & Challenges Chahiye</div>
                      <div className="text-xs text-[#9a8585]">for, while, range() & nested patterns par jayein</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#9a8585]" />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#2a1214] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setQIdx(0);
                    setScore(0);
                    setMode('quiz');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E10906] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#c40805]"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Take 30-Sec Quick Check (3 Qs)
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="text-xs text-[#9a8585] hover:text-white"
                >
                  Skip for now
                </button>
              </div>
            </div>
          )}

          {mode === 'quiz' && (
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-[#9a8585]">
                <span>Question {qIdx + 1} / {PLACEMENT_QUESTIONS.length}</span>
                <span>Skill Placement</span>
              </div>
              <h3 className="mt-2 text-lg font-bold">
                {PLACEMENT_QUESTIONS[qIdx].prompt}
              </h3>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-[#2c1515] bg-[#0a0203] p-3.5 font-mono text-xs text-emerald-300">
                {PLACEMENT_QUESTIONS[qIdx].code}
              </pre>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {PLACEMENT_QUESTIONS[qIdx].options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(idx)}
                    className="rounded-xl border border-[#321719] bg-[#1a0709] px-3.5 py-2.5 text-left font-mono text-xs text-white transition hover:border-[#E10906] hover:bg-[#E10906]/15"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'result' && (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-xl font-bold">
                Score: {score} / {PLACEMENT_QUESTIONS.length}
              </h3>
              <p className="mt-1 text-sm text-[#B8A8A8]">
                Aapke liye best starting path hai:
              </p>
              <div className="mt-3 rounded-xl border border-[#E10906]/40 bg-[#E10906]/10 px-4 py-3 text-sm font-semibold text-white">
                {recommendationLabel}
              </div>
              <button
                type="button"
                onClick={() => markDoneAndOpen(recommendedTopic)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E10906] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c40805]"
              >
                Start {recommendationLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
