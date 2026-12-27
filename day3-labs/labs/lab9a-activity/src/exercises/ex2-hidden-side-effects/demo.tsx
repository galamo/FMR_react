import { useState } from 'react';
import { createHoldMusic } from '../../example/holdMusic';
import { CallPanel } from './CallPanel';

export default function Ex2Demo() {
  const [music] = useState(createHoldMusic);
  return (
    <>
      <CallPanel customer="Grace Hopper" music={music} />
      <p className="small muted">Try: press play, hide the panel, and look at the title of the browser tab.</p>
    </>
  );
}
