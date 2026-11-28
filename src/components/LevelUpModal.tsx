import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Sparkles, ArrowRight, X } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

interface LevelUpModalProps {
  levelInfo: {
    level: number;
    title: string;
    xp: number;
  } | null;
  onClose: () => void;
}

const CONFETTI_COLORS = ['#E10906', '#F59E0B', '#22C55E', '#3B82F6', '#EC4899', '#FBBF24'];

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ levelInfo, onClose }) => {
  useEffect(() => {
    if (levelInfo) {
      sounds.playLevelUp();
    }
  }, [levelInfo]);

  if (!levelInfo) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/40 bg-[#120405] p-6 text-center text-white shadow-2xl"
        >
          {/* Decorative Confetti Particles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, i) => (
              <motion.span
                key={i}
                initial={{
                  x: `${(i * 19) % 100}%`,
                  y: -12,
                  rotate: 0,
                  opacity: 1,
                }}
                animate={{
                  y: 340,
                  rotate: 360 * (i % 2 === 0 ? 1 : -1),
                  opacity: 0,
                }}
                transition={{
                  duration: 1.8 + (i % 4) * 0.35,
                  delay: (i % 5) * 0.08,
                  ease: 'easeOut',
                }}
                className="absolute h-2.5 w-1.5 rounded-xs"
                style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close level up modal"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9a8585] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15 text-amber-400 shadow-lg">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-bold uppercase text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            LEVEL UP UNLOCKED!
          </div>

          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white">
            Level {levelInfo.level}
          </h2>
          <p className="mt-1 font-mono text-sm font-semibold text-[#E10906]">
            {levelInfo.title}
          </p>
          <p className="mt-2 text-xs text-[#B8A8A8]">
            Aapne <span className="font-mono font-bold text-white">{levelInfo.xp} XP</span> cross kar liya hai! Aise hi streak aur mastery build karte rahein.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E10906] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#c40805]"
          >
            Keep Coding
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
