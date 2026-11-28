import React, { useMemo, useState } from 'react';
import { Target, CheckCircle2, XCircle, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../data/curriculumData';
import { QuizScoreRecord } from '../../types';
import { clearMissedQuestionId, getMissedQuestionIds } from '../../utils/weakSpots';
import { sounds } from '../../utils/soundEffects';
import { CodeBlock } from '../CodeBlock';

interface WeakSpotsPanelProps {
  quizScores: {
    basics?: QuizScoreRecord | null;
    conditionals: QuizScoreRecord | null;
    loops: QuizScoreRecord | null;
  };
  onOpenInStudio: (code: string) => void;
}

export const WeakSpotsPanel: React.FC<WeakSpotsPanelProps> = ({
  quizScores,
  onOpenInStudio,
}) => {
  const [missedIds, setMissedIds] = useState<string[]>(() => getMissedQuestionIds());
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean>(false);
  const [clearedCount, setClearedCount] = useState<number>(0);

  const deck = useMemo(() => {
    const missed = QUIZ_QUESTIONS.filter((q) => missedIds.includes(q.id));
    if (missed.length > 0) return missed;
    // Fallback: tricky edge-case questions so the mode is always useful
    return QUIZ_QUESTIONS.filter((q) => q.difficulty === 'Hard' || q.difficulty === 'Medium').slice(0, 6);
  }, [missedIds]);

  const isUsingMissed = missedIds.length > 0 && QUIZ_QUESTIONS.some((q) => missedIds.includes(q.id));
  const currentQ = deck[activeIdx % Math.max(1, deck.length)];

  const topicStats = useMemo(() => {
    const rows = [
      { id: 'basics', label: 'Python Basics', record: quizScores.basics },
      { id: 'conditionals', label: 'Conditionals (if/elif/else)', record: quizScores.conditionals },
      { id: 'loops', label: 'Loops & Iteration', record: quizScores.loops },
    ];
    return rows.map((r) => {
      const pct = r.record && r.record.total > 0 ? Math.round((r.record.bestScore / r.record.total) * 100) : null;
      return { ...r, pct };
    });
  }, [quizScores]);

  const handleCheck = () => {
    if (selectedOpt === null || !currentQ) return;
    setChecked(true);
    if (selectedOpt === currentQ.correctIndex) {
      sounds.playCorrect();
      if (isUsingMissed) {
        clearMissedQuestionId(currentQ.id);
        setClearedCount((c) => c + 1);
      }
    } else {
      sounds.playIncorrect();
    }
  };

  const handleNext = () => {
    if (isUsingMissed && checked && selectedOpt === currentQ?.correctIndex) {
      const updated = getMissedQuestionIds();
      setMissedIds(updated);
      setActiveIdx(0);
    } else {
      setActiveIdx((i) => (i + 1) % deck.length);
    }
    setSelectedOpt(null);
    setChecked(false);
  };

  return (
    <div className="space-y-6">
      {/* Weakness Radar */}
      <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E10906]/15 text-[#E10906]">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#100303] dark:text-[#f0eaea]">
                Fix My Weak Spots — Smart Revision
              </h3>
              <p className="text-xs text-[#8A8585] dark:text-[#9a8585]">
                {isUsingMissed
                  ? `${deck.length} missed question(s) queued — sahi solve karte hi list se clear ho jayenge!`
                  : 'Koi pending missed question nahi hai — niche Tricky Edge-Cases Practice Deck loaded hai.'}
              </p>
            </div>
          </div>
          {clearedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-500">
              <Sparkles className="h-3.5 w-3.5" />
              {clearedCount} Weak Spot(s) Fixed!
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {topicStats.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] p-3.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#100303] dark:text-[#f0eaea]">
                <span>{t.label}</span>
                <span className="font-mono text-[#E10906]">
                  {t.pct !== null ? `${t.pct}%` : 'Not attempted'}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DFDF] dark:bg-[#2a1214]">
                <div
                  className={`h-full rounded-full transition-all ${
                    t.pct === null
                      ? 'w-0'
                      : t.pct >= 80
                      ? 'bg-emerald-500'
                      : t.pct >= 60
                      ? 'bg-amber-500'
                      : 'bg-[#E10906]'
                  }`}
                  style={{ width: `${t.pct ?? 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Repair Question Card */}
      {currentQ && (
        <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-[#E10906]/30 bg-[#E10906]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-[#E10906]">
              {isUsingMissed ? 'MISSED QUESTION REPAIR' : 'TRICKY EDGE-CASE DRILL'} • {currentQ.topic.toUpperCase()}
            </span>
            <span className="font-mono text-xs text-[#8A8585]">
              Card {(activeIdx % deck.length) + 1} / {deck.length}
            </span>
          </div>

          <h4 className="mt-4 font-display text-lg font-bold text-[#100303] dark:text-white">
            {currentQ.question}
          </h4>

          {currentQ.code && (
            <div className="mt-3 space-y-2">
              <CodeBlock code={currentQ.code} compact />
              <button
                type="button"
                onClick={() => onOpenInStudio(currentQ.code!)}
                className="text-xs font-semibold text-[#E10906] hover:underline"
              >
                Open in Playground →
              </button>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isCorrectOpt = idx === currentQ.correctIndex;
              let btnCls =
                'border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] text-[#100303] dark:text-[#f0eaea] hover:border-[#E10906]';

              if (checked) {
                if (isCorrectOpt) {
                  btnCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                } else if (isSelected) {
                  btnCls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                }
              } else if (isSelected) {
                btnCls = 'border-[#E10906] bg-[#E10906]/10 text-[#100303] dark:text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checked}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedOpt(idx);
                  }}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left font-mono text-xs transition ${btnCls}`}
                >
                  <span>{opt}</span>
                  {checked && isCorrectOpt && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {checked && isSelected && !isCorrectOpt && <XCircle className="h-4 w-4 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {checked && (
            <div className="mt-4 rounded-xl border border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] p-4 text-xs leading-relaxed text-[#4A4545] dark:text-[#CFC8C8]">
              <span className="font-bold text-[#100303] dark:text-white">Concept Explanation: </span>
              {currentQ.explanation}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            {!checked ? (
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={handleCheck}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E10906] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#c40805] disabled:opacity-50"
              >
                Verify Answer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E10906] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#c40805]"
              >
                {isUsingMissed && selectedOpt === currentQ.correctIndex
                  ? 'Mark Fixed & Next'
                  : 'Next Question'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMissedIds(getMissedQuestionIds());
                setActiveIdx(0);
                setSelectedOpt(null);
                setChecked(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#8A8585] hover:text-[#100303] dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh Deck
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
