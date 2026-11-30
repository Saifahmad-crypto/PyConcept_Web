import React from 'react';
import { Layers, Compass, FlaskConical, Code2, Sparkles } from 'lucide-react';
import { SectionId } from '../types';
import { sounds } from '../utils/soundEffects';

interface MobileBottomNavProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

const MOBILE_TABS: Array<{
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  match?: SectionId[];
}> = [
  { id: 'home', label: 'Home', icon: Layers },
  { id: 'learn', label: 'Learn', icon: Compass },
  { id: 'lab', label: 'Lab', icon: FlaskConical, match: ['lab', 'simulators'] },
  { id: 'studio', label: 'Studio', icon: Code2, match: ['studio', 'playground', 'challenges'] },
  { id: 'tutor', label: 'AI Tutor', icon: Sparkles },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FFFFFF]/95 dark:bg-[#0f0303]/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-1 py-1.5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.match
            ? tab.match.includes(activeSection)
            : activeSection === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playClick();
                onNavigate(tab.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#E10906]'
                  : 'text-[#8A8585] dark:text-[#9a8585] hover:text-[#100303] dark:hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? 'text-[#E10906]' : ''}`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
