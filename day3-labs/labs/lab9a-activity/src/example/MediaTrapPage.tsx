import { Activity, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { createHoldMusic } from './holdMusic';

function LeakyPlayer({ src }: { src: string }) {
  // Hidden is not removed: the <audio> node is still in the page, so it keeps playing.
  return <audio controls loop src={src} aria-label="Hold music" />;
}

function PolitePlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  // useLayoutEffect, because "stop the sound" belongs to the moment the UI disappears.
  useLayoutEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  return <audio ref={audioRef} controls loop src={src} aria-label="Hold music" />;
}

export function MediaTrapPage() {
  const [src] = useState(createHoldMusic);
  const [polite, setPolite] = useState(false);
  const [visible, setVisible] = useState(true);
  const Player = polite ? PolitePlayer : LeakyPlayer;

  return (
    <>
      <Intro kind="info" title="The trap: a hidden player keeps playing">
        Press play, then hide the panel. The sound goes on. Tick the box and repeat: it pauses, and continues from the same position when you
        show it again.
      </Intro>
      <Card
        title="Call centre · hold music"
        actions={<Button onClick={() => setVisible(!visible)}>{visible ? 'Hide panel' : 'Show panel'}</Button>}
      >
        <label className="row">
          <input type="checkbox" checked={polite} onChange={(event) => setPolite(event.target.checked)} />
          Pause in an Effect cleanup
        </label>
        <div style={{ marginTop: '0.75rem', minHeight: '4rem' }}>
          <Activity mode={visible ? 'visible' : 'hidden'}>
            <Player src={src} />
          </Activity>
        </div>
      </Card>
    </>
  );
}
