import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { typecheckFiles } from '@shared/testing/typecheck';
import * as kit from './panel-kit';
import { ReturnsWidget } from './ReturnsWidget';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(path.join(here, file), 'utf8');

describe('Ex 2 · the public entry', () => {
  it('exports the components only (no internal helpers)', () => {
    expect(Object.keys(kit).sort()).toEqual(['Panel', 'SearchField']);
  });

  it('SearchField exposes exactly { focus, clear } through its ref', async () => {
    const ref = createRef<kit.SearchFieldHandle>();
    const onSearch = vi.fn();
    render(<kit.SearchField ref={ref} label="Search" onSearch={onSearch} />);
    expect(Object.keys(ref.current ?? {}).sort()).toEqual(['clear', 'focus']);

    act(() => ref.current?.focus());
    expect(screen.getByLabelText('Search')).toHaveFocus();
    await userEvent.type(screen.getByLabelText('Search'), 'ada');
    act(() => ref.current?.clear());
    expect(screen.getByLabelText('Search')).toHaveValue('');
    expect(onSearch).toHaveBeenLastCalledWith('');
  });

  it('ex2.type-test.tsx type-checks', () => {
    expect(typecheckFiles([path.join(here, 'ex2.type-test.tsx')])).toEqual([]);
  });
});

describe('Ex 2 · the consumer', () => {
  it('"/" focuses the search; typing "/" inside the search does not steal it', async () => {
    render(<ReturnsWidget />);
    expect(screen.getByLabelText('Search returns')).not.toHaveFocus();
    await userEvent.keyboard('/');
    expect(screen.getByLabelText('Search returns')).toHaveFocus();
    expect(screen.getByLabelText('Search returns')).toHaveValue(''); // the "/" itself was not typed
  });

  it('"Clear search" clears through the handle', async () => {
    render(<ReturnsWidget />);
    await userEvent.type(screen.getByLabelText('Search returns'), 'grace');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByLabelText('Search returns')).toHaveValue('');
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(1);
  });
});

describe('Ex 2 · packaging', () => {
  it('package.json: react and react-dom are peer dependencies, and there is an "exports" field', () => {
    const pkg = JSON.parse(read('panel-kit/package.json')) as Record<string, Record<string, unknown> | undefined>;
    expect(pkg.peerDependencies).toHaveProperty('react');
    expect(pkg.peerDependencies).toHaveProperty('react-dom');
    expect(pkg.dependencies?.react).toBeUndefined();
    expect(pkg.dependencies?.['react-dom']).toBeUndefined();
    expect(pkg.exports).toBeDefined();
  });

  it('CONSUMING.md explains install, peer dependencies and usage', () => {
    const doc = read('CONSUMING.md');
    expect(doc).not.toMatch(/TODO/);
    expect(doc).toMatch(/peer/i);
    expect(doc).toMatch(/from ['"]@shopops\/panel-kit['"]/);
  });
});
