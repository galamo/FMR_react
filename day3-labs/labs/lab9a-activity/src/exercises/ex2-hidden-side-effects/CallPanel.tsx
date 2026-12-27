import { Activity, useEffect, useRef, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';

function ActiveCall({ customer, music }: { customer: string; music: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  // TODO 1: the browser tab still says "On call" while the panel is hidden.
  useEffect(() => {
    document.title = `On call: ${customer}`;
  }, [customer]);

  // TODO 2: the music keeps playing while the panel is hidden.

  return (
    <div className="stack">
      <p>On call with {customer}</p>
      <audio ref={audioRef} controls loop src={music} aria-label="Hold music" />
    </div>
  );
}

/** The panel already uses Activity, so the playback position survives. Keep it that way. */
export function CallPanel({ customer, music }: { customer: string; music: string }) {
  const [visible, setVisible] = useState(true);

  return (
    <Card title="Call panel" actions={<Button onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</Button>}>
      <Activity mode={visible ? 'visible' : 'hidden'}>
        <ActiveCall customer={customer} music={music} />
      </Activity>
    </Card>
  );
}
