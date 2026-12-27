import { Profiler, useRef, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { clearResults, loadResults, middleRun, saveResult, typeWord, type Run } from './measure';
import { STEPS, type StepId } from './steps';

const RUNS = 3;
const BUILD = import.meta.env.MODE === 'compiler' ? 'React Compiler' : 'no Compiler';

const NOTES: Record<StepId, string> = {
  baseline: 'Measure first. Record it in the React Profiler too: which part is the slowest, and does it need the search text?',
  memo: 'The chart did not need the text. Now it is skipped. The list still renders thousands of rows.',
  deferred: 'React does not work less. The letter appears first, and the list follows. Look at both columns in the results.',
  virtual: 'Only the visible rows exist. Compare the number of DOM elements.',
};

function Results({ results, onClear }: { results: ReturnType<typeof loadResults>; onClear: () => void }) {
  return (
    <Card title="Results" actions={<Button onClick={onClear}>Clear</Button>}>
      {results.length === 0 ? (
        <p className="muted">Nothing measured yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Step</th>
              <th>Build</th>
              <th className="num">Slowest letter</th>
              <th className="num">React render time</th>
              <th className="num">Elements in the list</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr key={result.step + result.build}>
                <td>{result.step}</td>
                <td>{result.build}</td>
                <td className="num">{Math.round(result.letterMs)} ms</td>
                <td className="num">{Math.round(result.renderMs)} ms</td>
                <td className="num">{result.domNodes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

export function StepPage({ step }: { step: StepId }) {
  const { label, Step } = STEPS[step];
  const [search, setSearch] = useState('');
  const [progress, setProgress] = useState<string | null>(null);
  const [results, setResults] = useState(loadResults);
  const rendered = useRef(0);
  const area = useRef<HTMLDivElement>(null);

  async function measure() {
    const runs: Run[] = [];
    for (let i = 1; i <= RUNS; i++) {
      setProgress(`Run ${i} of ${RUNS}…`);
      runs.push(await typeWord(setSearch, () => rendered.current));
    }
    setSearch('');
    await new Promise((resolve) => setTimeout(resolve, 600));
    saveResult({ step: label, build: BUILD, domNodes: area.current?.querySelectorAll('.user-row').length ?? 0, ...middleRun(runs) });
    setResults(loadResults());
    setProgress(null);
  }

  return (
    <>
      <Intro kind={step === 'baseline' ? 'without' : 'with'} title={label}>
        {NOTES[step]}
      </Intro>
      <div className="row">
        <Button variant="primary" onClick={() => void measure()} disabled={progress !== null}>
          Type “react” {RUNS} times and measure
        </Button>
        <span role="status">{progress}</span>
      </div>
      <Card title={`Users (${BUILD})`}>
        <div ref={area} className="stack">
          <Profiler
            id="Users"
            onRender={(_id, _phase, actualDuration) => {
              rendered.current += actualDuration;
            }}
          >
            <Step search={search} onSearch={setSearch} />
          </Profiler>
        </div>
      </Card>
      <Results
        results={results}
        onClear={() => {
          clearResults();
          setResults([]);
        }}
      />
    </>
  );
}
