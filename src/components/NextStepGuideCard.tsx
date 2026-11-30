import React from 'react';
import { ArrowRight, Compass, FlaskConical, Code2, HelpCircle, Target, Sparkles } from 'lucide-react';
import {
  LearningProgress,
  LabTabId,
  RevisionTabId,
  SectionId,
  TopicId,
} from '../types';

interface NextStepGuideCardProps {
  progress: LearningProgress;
  onNavigate: (section: SectionId) => void;
  onOpenTopic: (topic: TopicId) => void;
  onOpenLabTab: (tab: LabTabId) => void;
  onOpenRevisionTab: (tab: RevisionTabId) => void;
}

export const NextStepGuideCard: React.FC<NextStepGuideCardProps> = ({
  progress,
  onNavigate,
  onOpenTopic,
  onOpenLabTab,
  onOpenRevisionTab,
}) => {
  const lessonsDone = progress.completedLessons.length;
  const simRuns = progress.simulatorRuns;
  const challengesDone = progress.completedChallenges.length;
  const hasQuiz = Boolean(
    progress.quizScores.basics ||
      progress.quizScores.conditionals ||
      progress.quizScores.loops
  );

  let stepTag = 'STEP 1 · START HERE';
  let title = 'Lesson 1.1: Variables & Memory Boxes';
  let desc = '3 minute ka visual lesson complete karein aur apna pehla XP earn karein.';
  let cta = 'Start Lesson 1.1';
  let Icon = Compass;
  let onAction = () => onOpenTopic('basics');

  if (lessonsDone > 0 && simRuns === 0) {
    stepTag = 'STEP 2 · VISUALIZE';
    title = 'Try Your First 3D Hardware Simulator';
    desc = 'Traffic Signal ya Smart AC 3D simulator chala kar Python if/else ko live dekhein.';
    cta = 'Open Simulators';
    Icon = FlaskConical;
    onAction = () => onOpenLabTab('simulators');
  } else if (lessonsDone > 0 && challengesDone < 3) {
    stepTag = 'STEP 3 · HANDS-ON PRACTICE';
    title = 'Solve a Guided Python Coding Challenge';
    desc = `Abhi tak ${challengesDone}/60 challenges solve hue hain — agla challenge solve karke XP boost karein.`;
    cta = 'Solve Challenge';
    Icon = Code2;
    onAction = () => onNavigate('challenges');
  } else if (lessonsDone > 0 && !hasQuiz) {
    stepTag = 'STEP 4 · TEST & CERTIFY';
    title = 'Take a Topic Quiz & Unlock Scorecard';
    desc = 'Apni understanding test karein aur shareable Verified Scorecard PNG generate karein.';
    cta = 'Start Quiz';
    Icon = HelpCircle;
    onAction = () => onOpenRevisionTab('quizzes');
  } else if (lessonsDone > 0) {
    stepTag = 'RECOMMENDED NEXT';
    title = 'Fix Weak Spots & Master Edge Cases';
    desc = 'Jo questions galat hue the unhe revise karein ya Python Escape Room try karein.';
    cta = 'Open Smart Revision';
    Icon = Target;
    onAction = () => onOpenRevisionTab('weak-spots');
  }

  return (
    <section className="border-b border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#140505] py-5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E10906]/30 bg-gradient-to-r from-[#FFF5F5] via-white to-[#FFF8F5] dark:from-[#1f0809] dark:via-[#140505] dark:to-[#1a0709] p-4 sm:flex-row sm:items-center sm:p-5 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E10906] text-white shadow-sm">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#E10906]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {stepTag}
              </div>
              <h2 className="mt-0.5 font-display text-base font-extrabold text-[#100303] dark:text-white sm:text-lg">
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-[#6e6464] dark:text-[#b4a6a6]">
                {desc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onAction}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E10906] px-5 py-2.5 font-display text-xs font-semibold text-white shadow-xs transition hover:bg-[#c40805]"
          >
            <span>{cta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
