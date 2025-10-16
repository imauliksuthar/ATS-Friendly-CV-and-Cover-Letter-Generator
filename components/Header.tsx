import React from 'react';

interface Theme {
  id: string;
  name: string;
}

interface ThemeSelectorProps {
  themes: Theme[];
  currentTheme: string;
  onThemeChange: (themeId: string) => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ themes, currentTheme, onThemeChange }) => (
  <div className="relative">
    <select
      value={currentTheme}
      onChange={(e) => onThemeChange(e.target.value)}
      className="appearance-none w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-md py-2 pl-3 pr-10 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] transition"
    >
      {themes.map(theme => (
        <option key={theme.id} value={theme.id}>{theme.name}</option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[var(--color-text-secondary)]">
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path>
      </svg>
    </div>
  </div>
);


const Header: React.FC<ThemeSelectorProps> = ({ themes, currentTheme, onThemeChange }) => {
  return (
    <header className="relative py-8 px-4 border-b border-[var(--color-border)] transition-colors duration-500">
      <div className="absolute top-4 right-4 w-48">
        <ThemeSelector themes={themes} currentTheme={currentTheme} onThemeChange={onThemeChange} />
      </div>
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)]">
          ATS-Optimized CV Generator
        </h1>
        <p className="mt-2 text-lg text-[var(--color-text-secondary)]">
          Craft the perfect CV and Cover Letter for the UK Fintech Job Market.
        </p>
      </div>
    </header>
  );
};

export default Header;
