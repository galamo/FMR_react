import { BatchingDemo } from './BatchingDemo';
import { RenderTimeline } from './RenderTimeline';
import { StrictModeToggle } from './StrictModeToggle';
import { TaskBoard } from './TaskBoard';

export function RenderLabPage() {
  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', alignItems: 'start' }}>
      <StrictModeToggle>
        <div className="stack">
          <TaskBoard />
          <BatchingDemo />
        </div>
      </StrictModeToggle>
      <RenderTimeline />
    </div>
  );
}
