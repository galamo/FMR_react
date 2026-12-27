import { memo, useDeferredValue, useMemo, type ComponentType } from 'react';
import { CityChart, FullList, VirtualList } from './parts';
import { filterUsers, USERS } from './users';

export interface StepProps {
  search: string;
  onSearch: (search: string) => void;
}

function SearchBox({ search, onSearch }: StepProps) {
  return (
    <label className="row">
      Search 10,000 users
      <input value={search} onChange={(event) => onSearch(event.target.value)} />
    </label>
  );
}

/** Step 0. Nothing is optimized. */
function Baseline({ search, onSearch }: StepProps) {
  return (
    <>
      <SearchBox search={search} onSearch={onSearch} />
      <CityChart users={USERS} />
      <FullList users={filterUsers(USERS, search)} />
    </>
  );
}

const MemoChart = memo(CityChart);
const MemoFullList = memo(FullList);
const MemoVirtualList = memo(VirtualList);

/** Step 1. The Profiler said that the chart renders for nothing. */
function WithMemo({ search, onSearch }: StepProps) {
  const users = useMemo(() => filterUsers(USERS, search), [search]);
  return (
    <>
      <SearchBox search={search} onSearch={onSearch} />
      <MemoChart users={USERS} />
      <MemoFullList users={users} />
    </>
  );
}

/** Step 2. The same work, but the letter appears first and the list follows. */
function WithDeferred({ search, onSearch }: StepProps) {
  const deferred = useDeferredValue(search);
  const users = useMemo(() => filterUsers(USERS, deferred), [deferred]);
  return (
    <>
      <SearchBox search={search} onSearch={onSearch} />
      <MemoChart users={USERS} />
      <MemoFullList users={users} />
    </>
  );
}

/** Step 3. Fewer rows: less to render, less to lay out, less to paint. */
function WithVirtualList({ search, onSearch }: StepProps) {
  const users = useMemo(() => filterUsers(USERS, search), [search]);
  return (
    <>
      <SearchBox search={search} onSearch={onSearch} />
      <MemoChart users={USERS} />
      <MemoVirtualList users={users} />
    </>
  );
}

export type StepId = 'baseline' | 'memo' | 'deferred' | 'virtual';

export const STEPS: Record<StepId, { label: string; Step: ComponentType<StepProps> }> = {
  baseline: { label: '0 · Baseline', Step: Baseline },
  memo: { label: '1 · memo and useMemo', Step: WithMemo },
  deferred: { label: '2 · and useDeferredValue', Step: WithDeferred },
  virtual: { label: '3 · memo and a virtual list', Step: WithVirtualList },
};
