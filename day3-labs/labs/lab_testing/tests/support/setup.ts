// Runs before every unit and integration test file.
import '@testing-library/jest-dom/vitest'; // adds toBeInTheDocument, toBeDisabled, toHaveValue…
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup(); //             remove the component from the page
  vi.restoreAllMocks(); //  put the real functions back
});
