import { describe, it } from 'vitest';

// The component is ready and it works. Your job is to write its tests.
// Replace each it.todo('…') with it('…', () => { … }).
// Look at tests/2-unit/01-validation.test.ts and 04-user-form.test.tsx for examples.

describe('Ex 1 · parseEmails', () => {
  it.todo('splits by commas, spaces and new lines');
  it.todo('removes duplicates, also with other upper and lower case');
  it.todo('puts text that is not an email in "invalid"');
});

describe('Ex 1 · InviteUsers', () => {
  it.todo('disables the button when there is no email');
  it.todo('shows how many invites it will send: "Send 1 invite", "Send 2 invites"');
  it.todo('shows the wrong emails and disables the button');
  it.todo('sends the emails to onInvite and clears the text');
});
