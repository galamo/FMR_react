import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { configureApi, failNext } from '@shared/api';
import type { OrderNote } from '@shared/contracts/day2';
import { NotesPanel } from './NotesPanel';

const initialNotes: OrderNote[] = [{ id: 'N-1', orderId: 'ORD-2041', text: 'Customer asked for gift wrap', createdAt: '2026-11-01T09:00:00.000Z' }];
const notesList = () => screen.getByRole('list', { name: 'Notes' });
const input = () => screen.getByLabelText(/new note/i);
const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

async function addNote(text: string) {
  await userEvent.type(input(), text);
  await userEvent.click(screen.getByRole('button', { name: /add/i }));
}

describe('Ex 2 · optimistic notes', () => {
  it('shows the note immediately, marked "Sending…", before the server answers', async () => {
    configureApi({ latency: 400 });
    render(<NotesPanel orderId="ORD-2041" initialNotes={initialNotes} />);
    await addNote('Call before delivery');

    const item = within(notesList()).getByText(/Call before delivery/).closest('li')!;
    expect(item).toHaveTextContent(/sending/i);
  });

  it('replaces it with the saved note: exactly one copy, no "Sending…"', async () => {
    configureApi({ latency: 50 });
    render(<NotesPanel orderId="ORD-2041" initialNotes={initialNotes} />);
    await addNote('Call before delivery');
    expect(notesList()).toHaveTextContent(/sending/i); // optimistic copy first…
    await wait(150);
                                                       // …then the real one, alone

    expect(within(notesList()).getAllByText(/Call before delivery/)).toHaveLength(1);
    expect(notesList()).not.toHaveTextContent(/sending/i);
    expect(within(notesList()).getAllByRole('listitem')).toHaveLength(2);
    expect(input()).toHaveValue('');
  });

  it('removes the optimistic note on failure, shows an alert, and gives the text back', async () => {
    configureApi({ latency: 50 });
    render(<NotesPanel orderId="ORD-2041" initialNotes={initialNotes} />);
    failNext('POST /orders/:id/notes');
    await addNote('Leave at the door');
    expect(within(notesList()).getByText(/Leave at the door/)).toBeInTheDocument(); // optimistic

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(within(notesList()).queryByText(/Leave at the door/)).not.toBeInTheDocument();
    expect(within(notesList()).getAllByRole('listitem')).toHaveLength(1);
    expect(input()).toHaveValue('Leave at the door');
  });
});
