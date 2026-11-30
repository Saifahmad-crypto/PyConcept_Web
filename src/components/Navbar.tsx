import React, { useState } from 'react';
import {
  Compass,
  FlaskConical,
  Gamepad2,
  Code2,
  Sparkles,
  BookOpen,
  Search,
  BarChart3,
  SlidersHorizontal,
  Menu,
  X,
  ArrowRight,
  Layers,
  Github,
  Instagram,
  Linkedin,
  Twitter,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  ChevronDown,
} from 'lucide-react';
import { sounds } from '../utils/soundEffects';
import { SectionId, UserPreferences } from '../types';
import { getLearnerLevel } from '../data/ecosystemData';
import { PyVerseLogo } from './PyVerseLogo';
import { useDarkMode } from '../hooks/useDarkMode';
import { useLanguage } from '../hooks/useLanguage';
import { t } from '../data/translations';

interface NavbarProps {
  activeSection: SectionId;
  xp: number;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onOpenSearch: () => void;
  onNavigate: (section: SectionId) => void;
}

const NAV_ITEM_IDS: Array<{
  id: SectionId;
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  matchSections?: SectionId[];
}> = [
  { id: 'home', key: 'nav.home', icon: Layers },
  { id: 'learn', key: 'nav.learn', icon: Compass },
  {
    id: 'lab',
    key: 'nav.lab',
    icon: FlaskConical,
    matchSections: ['lab', 'simulators'],
  },
  {
    id: 'games',
    key: 'nav.games',
    icon: Gamepad2,
    matchSections: ['games', 'challenges'],
  },
  {
    id: 'studio',
    key: 'nav.studio',
    icon: Code2,
    matchSections: ['studio', 'playground'],
  },
  { id: 'tutor', key: 'nav.tutor', icon: Sparkles },
  {
    id: 'revision',
    key: 'nav.revision',
    icon: BookOpen,
    matchSections: ['revision', 'quiz'],
  },
  { id: 'progress', key: 'nav.progress', icon: BarChart3 },
];

const SOCIAL_LINKS = [
  { href: 'https://x.com/Saif4hmad', Icon: Twitter, label: 'X', title: 'X: @Saif4hmad' },
  { href: 'https://github.com/saifahmad-crypto', Icon: Github, label: 'GitHub', title: 'GitHub: saifahmad-crypto' },
  { href: 'https://www.instagram.com/saif_4hmad', Icon: Instagram, label: 'Instagram', title: 'Instagram: @saif_4hmad' },
  { href: 'https://www.linkedin.com/in/saif-ahmad-tech', Icon: Linkedin, label: 'LinkedIn', title: 'LinkedIn: saif-ahmad-tech' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  xp,
  preferences,
  onUpdatePreferences,
  onOpenSearch,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const { isDark, toggle: toggleDark } = useDarkMode();
  const { lang, isHinglish, toggleLanguage } = useLanguage();

  const levelInfo = getLearnerLevel(xp);

  const handleNav = (id: SectionId) => {
    onNavigate(id);
    setMobileOpen(false);
    setPrefsOpen(false);
    setPracticeOpen(false);
  };

  const socialBtn =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FFFFFF]/95 dark:bg-[#0f0303]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Zone 1: PyVerse Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="rounded-lg shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906]"
          aria-label="PyVerse Landing Page"
          title="PyVerse Landing Page"
        >
          <PyVerseLogo size="md" />
        </button>

        {/* Zone 2: Clean Desktop Navigation (Games & Revision grouped under Practice) */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
          {NAV_ITEM_IDS.filter((item) => item.id !== 'games' && item.id !== 'revision').map((item) => {
            const Icon = item.icon;
            const isActive = item.matchSections
              ? item.matchSections.includes(activeSection)
              : activeSection === item.id;
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs 2xl:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] ${
                    isActive
                      ? 'bg-[#FFF1F1] dark:bg-[#2a0808] font-semibold text-[#100303] dark:text-[#f0eaea]'
                      : 'text-[#8A8585] dark:text-[#9a8585] hover:bg-[#F1EEEE] dark:hover:bg-[#1a0808] hover:text-[#100303] dark:hover:text-[#f0eaea]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#E10906]' : 'text-[#8A8585] dark:text-[#9a8585]'}`}
                    aria-hidden="true"
                  />
                  <span>{t(lang, item.key)}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 -bottom-[11px] h-[2px] bg-[#E10906]"
                    />
                  )}
                </button>

                {item.id === 'studio' && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setPracticeOpen((v) => !v)}
                      aria-expanded={practiceOpen}
                      className={`relative inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs 2xl:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] ${
                        activeSection === 'games' || activeSection === 'revision' || activeSection === 'quiz'
                          ? 'bg-[#FFF1F1] dark:bg-[#2a0808] font-semibold text-[#100303] dark:text-[#f0eaea]'
                          : 'text-[#8A8585] dark:text-[#9a8585] hover:bg-[#F1EEEE] dark:hover:bg-[#1a0808] hover:text-[#100303] dark:hover:text-[#f0eaea]'
                      }`}
                    >
                      <Gamepad2 className="h-3.5 w-3.5 shrink-0 text-[#E10906]" aria-hidden="true" />
                      <span>Practice</span>
                      <ChevronDown className={`h-3 w-3 transition-transform ${practiceOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {practiceOpen && (
                      <div className="absolute left-0 top-10 z-50 w-48 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#140505] p-1.5 shadow-xl">
                        <button
                          type="button"
                          onClick={() => handleNav('games')}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#100303] dark:text-[#f0eaea] hover:bg-[#FFF1F1] dark:hover:bg-[#2a0808]"
                        >
                          <Gamepad2 className="h-3.5 w-3.5 text-[#E10906]" />
                          {t(lang, 'nav.games')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNav('revision')}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#100303] dark:text-[#f0eaea] hover:bg-[#FFF1F1] dark:hover:bg-[#2a0808]"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#E10906]" />
                          {t(lang, 'nav.revision')}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Search */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] px-2.5 text-xs font-medium text-[#8A8585] dark:text-[#9a8585] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] shrink-0"
            aria-label="Search PyVerse (Ctrl+K)"
            title="Search PyVerse (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-[#100303] dark:text-[#9a8585]" aria-hidden="true" />
            <span className="hidden 2xl:inline">Search</span>
            <kbd className="hidden 2xl:inline rounded border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#221010] px-1 font-mono text-[10px] text-[#8A8585] dark:text-[#9a8585]">
              ⌘K
            </kbd>
          </button>

          {/* Dark mode toggle */}
          <button
            type="button"
            onClick={toggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          {/* Sound effects toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !preferences.soundEffects;
              onUpdatePreferences({ soundEffects: next });
              if (next) sounds.playCorrect();
            }}
            aria-label={preferences.soundEffects ? 'Sound effects enabled. Click to mute.' : 'Sound effects muted. Click to enable.'}
            title={preferences.soundEffects ? 'Sound: On' : 'Sound: Muted'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] shrink-0 ${
              preferences.soundEffects
                ? 'border-[#E10906] bg-[#FFF1F1] dark:bg-[#2a0808] text-[#E10906]'
                : 'border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]'
            }`}
          >
            {preferences.soundEffects ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          </button>

          {/* Language toggle — desktop */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language EN / Hinglish"
            title={isHinglish ? 'Switch to English' : 'हिंग्लिश में बदलें'}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] px-2.5 text-xs font-semibold transition-colors hover:border-[#E10906] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] shrink-0 whitespace-nowrap"
          >
            <span className={!isHinglish ? 'text-[#E10906] font-bold' : 'text-[#8A8585] dark:text-[#9a8585]'}>EN</span>
            <span className="text-[#8A8585] dark:text-[#9a8585]">/</span>
            <span className={isHinglish ? 'text-[#E10906] font-bold' : 'text-[#8A8585] dark:text-[#9a8585]'}>हिंग्लिश</span>
          </button>

          {/* Preferences */}
          <button
            type="button"
            onClick={() => setPrefsOpen((v) => !v)}
            aria-expanded={prefsOpen}
            aria-label="Learning preferences and accessibility"
            title="Learning preferences & accessibility"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906] shrink-0 ${
              prefsOpen
                ? 'border-[#E10906] bg-[#FFF1F1] dark:bg-[#2a0808] text-[#E10906]'
                : 'border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* XP Pill — visible only on 2xl screens (1536px+) to guarantee 0 overflow on 1280-1500px desktop */}
          <button
            type="button"
            onClick={() => handleNav('progress')}
            className="hidden 2xl:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] px-2.5 text-xs font-semibold text-[#100303] dark:text-[#f0eaea] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906]"
            aria-label="View Progress & XP"
          >
            <span className="h-2 w-2 rounded-full bg-[#E10906]" aria-hidden="true" />
            <span className="font-mono tabular-nums">{xp} XP</span>
            <span className="text-[11px] font-medium text-[#8A8585] dark:text-[#9a8585]">
              · L{levelInfo.current.level}
            </span>
          </button>

          {/* Start Learning CTA — always fully visible, never cut */}
          <button
            type="button"
            onClick={() => handleNav('learn')}
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E10906] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#C40705] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#100303]"
          >
            <span>{t(lang, 'nav.startLearning')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {/* Hamburger */}
          <button
            type="button"
            onClick={() => { setMobileOpen((prev) => !prev); setPrefsOpen(false); }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#1a0808] text-[#100303] dark:text-[#f0eaea] hover:bg-[#F1EEEE] dark:hover:bg-[#221010] xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10906]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Preferences Popover */}
          {prefsOpen && (
            <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-4 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#F1EEEE] dark:border-[#3a1a1a] pb-2">
                <span className="font-display text-xs font-bold text-[#100303] dark:text-[#f0eaea]">
                  Preferences &amp; Accessibility
                </span>
                <button type="button" onClick={() => setPrefsOpen(false)}
                  className="text-xs font-medium text-[#8A8585] dark:text-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]">
                  Close
                </button>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#8A8585] dark:text-[#9a8585]">
                  Preferred Learning Mode
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#221010] p-1">
                  {(['guided', 'explorer', 'challenge'] as const).map((m) => (
                    <button key={m} type="button" onClick={() => onUpdatePreferences({ preferredMode: m })}
                      className={`rounded-md py-1 text-[11px] font-semibold capitalize transition-colors ${
                        preferences.preferredMode === m
                          ? 'bg-[#100303] dark:bg-[#f0eaea] text-white dark:text-[#100303]'
                          : 'text-[#8A8585] dark:text-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]'
                      }`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#100303] dark:text-[#f0eaea]">Readable Text Size</span>
                <div className="inline-flex rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#221010] p-0.5">
                  {(['normal', 'large'] as const).map((sz) => (
                    <button key={sz} type="button" onClick={() => onUpdatePreferences({ fontSize: sz })}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${
                        preferences.fontSize === sz
                          ? 'bg-[#100303] dark:bg-[#f0eaea] text-white dark:text-[#100303]'
                          : 'text-[#8A8585] dark:text-[#9a8585]'
                      }`}>
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span className="font-medium text-[#100303] dark:text-[#f0eaea]">Sound Effects (SFX)</span>
                <input type="checkbox" checked={preferences.soundEffects}
                  onChange={(e) => {
                    const next = e.target.checked;
                    onUpdatePreferences({ soundEffects: next });
                    if (next) sounds.playCorrect();
                  }}
                  className="h-4 w-4 accent-[#E10906]" />
              </label>

              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span className="font-medium text-[#100303] dark:text-[#f0eaea]">Reduce Animations</span>
                <input type="checkbox" checked={preferences.reducedMotion}
                  onChange={(e) => onUpdatePreferences({ reducedMotion: e.target.checked })}
                  className="h-4 w-4 accent-[#E10906]" />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav aria-label="Mobile navigation"
          className="border-t border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] px-4 py-4 xl:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NAV_ITEM_IDS.map((item) => {
              const Icon = item.icon;
              const isActive = item.matchSections
                ? item.matchSections.includes(activeSection)
                : activeSection === item.id;
              return (
                <button key={item.id} type="button" onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border border-[#E10906] bg-[#FFF1F1] dark:bg-[#2a0808] font-semibold text-[#100303] dark:text-[#f0eaea]'
                      : 'border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]'
                  }`}>
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#E10906]' : 'text-[#8A8585] dark:text-[#9a8585]'}`} aria-hidden="true" />
                  <span className="truncate">{t(lang, item.key)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E5DFDF] dark:border-[#3a1a1a] pt-3">
            <div className="flex items-center gap-1.5">
              {SOCIAL_LINKS.map(({ href, Icon, label, title }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]"
                  aria-label={label} title={title}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
              {/* Dark toggle — mobile */}
              <button type="button" onClick={toggleDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] text-[#8A8585] dark:text-[#9a8585] transition-colors hover:border-[#100303] dark:hover:border-[#9a8585] hover:text-[#100303] dark:hover:text-[#f0eaea]">
                {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              </button>
              {/* Language toggle — mobile */}
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Toggle language EN / Hinglish"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] px-2 text-xs font-semibold transition-colors hover:border-[#E10906]"
              >
                <span className={!isHinglish ? 'text-[#E10906] font-bold' : 'text-[#8A8585] dark:text-[#9a8585]'}>EN</span>
                <span className="text-[#8A8585] dark:text-[#9a8585]">/</span>
                <span className={isHinglish ? 'text-[#E10906] font-bold' : 'text-[#8A8585] dark:text-[#9a8585]'}>हिंग्लिश</span>
              </button>
            </div>
            <button type="button" onClick={() => handleNav('learn')}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E10906] px-4 text-xs font-semibold text-white">
              {t(lang, 'nav.startLearning')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
