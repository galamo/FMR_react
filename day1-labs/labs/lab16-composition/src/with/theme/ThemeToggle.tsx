import Button from '@mui/material/Button';
import { use } from 'react';
import { ThemeContext } from './ThemeContext';

/** Nested deep inside the provider. Reads the context directly: nobody passed it props. */
export function ThemeToggle() {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('ThemeToggle must be used within ThemeProvider');
  return (
    <Button variant="contained" type="button" onClick={ctx.toggle}>
      Theme: {ctx.theme}
    </Button>
  );
}
