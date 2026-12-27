import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Field } from '@shared/ui/Field';

interface InviteUsersProps {
  onInvite: (emails: string[]) => void;
}

/** Splits the text by commas, spaces and new lines. Removes duplicates. */
export function parseEmails(text: string) {
  const all = [...new Set(text.toLowerCase().split(/[\s,]+/).filter(Boolean))];
  return {
    valid: all.filter((email) => /^[^@]+@[^@]+\.[^@]+$/.test(email)),
    invalid: all.filter((email) => !/^[^@]+@[^@]+\.[^@]+$/.test(email)),
  };
}

export function InviteUsers({ onInvite }: InviteUsersProps) {
  const [text, setText] = useState('');
  const { valid, invalid } = parseEmails(text);

  function send() {
    onInvite(valid);
    setText('');
  }

  return (
    <Card title="Invite users">
      <div className="stack">
        <Field label="Emails" error={invalid.length > 0 && `Not valid: ${invalid.join(', ')}`}>
          {(control) => <textarea {...control} rows={4} value={text} onChange={(e) => setText(e.target.value)} />}
        </Field>
        <div className="row">
          <Button variant="primary" onClick={send} disabled={valid.length === 0 || invalid.length > 0}>
            Send {valid.length} {valid.length === 1 ? 'invite' : 'invites'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
