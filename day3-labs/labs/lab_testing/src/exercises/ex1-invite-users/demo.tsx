import { useState } from 'react';
import { InviteUsers } from './InviteUsers';

export default function Ex1Demo() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <>
      <InviteUsers onInvite={setSent} />
      {sent.length > 0 && <p>Invited: {sent.join(', ')}</p>}
      <p className="small muted">Try: a@shopops.dev, b@shopops.dev, then add a word that is not an email.</p>
    </>
  );
}
