'use client';

import { useEffect, useState } from 'react';
import { Palette } from 'lucide-react';

const themes = [
  { id: 'parchment', name: 'Parchment & Ink', icon: '📜' },
  { id: 'midnight', name: 'Midnight Library', icon: '🌙' },
  { id: 'forest', name: 'Enchanted Forest', icon: '🌿' },
  { id: 'celestial', name: 'Celestial Archive', icon: '✨' },
];

export function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState('parchment');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('lorevault-theme');
    if (saved) {
      setCurrentTheme(saved);
      document.documentElement.setAttribute('data-theme', saved);
    }
  }, []);

  const handleThemeChange = (themeId: string) => {
    setCurrentTheme(themeId);
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('lorevault-theme', themeId);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-light)] hover:border-[var(--border-medium)] transition-all"
        title="Change theme"
      >
        <Palette className="h-4 w-4 text-[var(--text-muted)]" />
        <span className="text-sm text-[var(--text-secondary)]">
          {themes.find(t => t.id === currentTheme)?.icon}
        </span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)} 
          />
          <div className="absolute right-0 top-full mt-2 z-50 p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-light)] shadow-lg min-w-[200px] animate-scale-in">
            <p className="px-3 py-2 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              Choose Your Vibe
            </p>
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleThemeChange(theme.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  currentTheme === theme.id
                    ? 'bg-[var(--accent-glow)] text-[var(--text-primary)]'
                    : 'hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                <span className="text-xl">{theme.icon}</span>
                <span className="text-sm font-medium">{theme.name}</span>
                {currentTheme === theme.id && (
                  <span className="ml-auto text-[var(--accent-primary)]">✓</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
