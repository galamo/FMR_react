import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { median } from './median';

export default function Ex1Demo() {
  const [text, setText] = useState('131, 128, 402, 125, 130');
  const values = text.split(',').map(Number).filter((value) => !Number.isNaN(value));
  const average = values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
  return (
    <Card title="Five recordings of the baseline page">
      <label className="stack">
        Longest commit in each recording, in ms
        <input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <p>
        Average: <strong>{Math.round(average)} ms</strong>. Median: <strong>{median(values)} ms</strong>.
      </p>
      <p className="demo-note">One slow recording (402) moves the average. Does it move the median? Write your own numbers in BASELINE.md.</p>
    </Card>
  );
}
