import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';

const TOOLS = [
  ['Typing or clicking feels slow', 'React Profiler, then Performance', 'a tall commit, or a long task'],
  ['Too many renders', 'React Profiler', '“Why did this render?”'],
  ['Is memo, useMemo or the Compiler helping?', 'React Profiler, or <Profiler>', 'actualDuration against baseDuration'],
  ['The page opens slowly', 'Lighthouse, Network', 'the LCP parts'],
  ['Requests wait for each other', 'Network', 'a staircase'],
  ['Slow API', 'Network, Timing', '“Waiting for server response”'],
  ['Too much JavaScript', 'Bundle analyzer, Coverage', 'big boxes, red (unused) bytes'],
  ['Is import() working?', 'Network', 'a new file when you click'],
  ['The page jumps', 'Performance', 'the Layout shifts track'],
  ['useTransition, Suspense', 'React Performance Tracks', 'the Transition and Suspense tracks'],
  ['The page gets slower and slower', 'Memory', 'the heap grows and never goes down'],
] as const;

export function ToolsPage() {
  return (
    <>
      <Intro kind="info" title="Start from what the user feels">
        Choose the row that sounds like the complaint. It tells you which tool to open first, and what to look for.
      </Intro>
      <Card title="Problem, tool, sign">
        <table>
          <thead>
            <tr>
              <th>The problem</th>
              <th>Open first</th>
              <th>Look for</th>
            </tr>
          </thead>
          <tbody>
            {TOOLS.map(([problem, tool, sign]) => (
              <tr key={problem}>
                <th scope="row">{problem}</th>
                <td>{tool}</td>
                <td>{sign}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
