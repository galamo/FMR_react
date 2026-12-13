import { useState, type ReactNode } from 'react';
import { ThemeContext, type Theme } from './ThemeContext';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  // React 19 shorthand: the context is the provider. Not <ThemeContext.Provider>.
  return (
    <ThemeContext value={{ theme, toggle }}>
      <div style={{ background: theme === 'light' ? '#fff' : '#111', color: theme === 'light' ? '#111' : '#eee', padding: '1rem', borderRadius: 8 }}>
        {children}
      </div>
    </ThemeContext>
  );
}
