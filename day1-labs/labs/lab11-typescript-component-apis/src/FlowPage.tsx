import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const unionFlow: FlowSpec = {
  title: 'Where a mistake is caught',
  lanes: [
    {
      label: 'Loose types',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Write code', lines: ["{ status: 'error' }", 'no message'], c: BLUE },
        { id: 'a2', label: 'tsc', lines: ['message?: string', 'OK ✓ (wrongly)'], c: AMBER },
        { id: 'a3', label: 'Ship', lines: ['bundle built'], c: AMBER },
        { id: 'a4', label: 'User sees', lines: ['“Failed:', ' undefined”'], c: RED },
      ],
    },
    {
      label: 'Discriminated union',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Write code', lines: ["{ status: 'error' }", 'no message'], c: BLUE },
        { id: 'b2', label: 'tsc', lines: ["Property 'message'", 'is missing ✗'], c: GREEN },
        { id: 'b3', label: 'Fix in editor', lines: ['add message', 'before commit'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'A developer creates an error state and forgets the message.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'compile', c: AMBER }], txt: 'Loose type: message is optional for every status, so the compiler is happy.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', c: AMBER }, { from: 'a3', label: 'runtime', c: RED }], txt: 'The bug ships and the user reads “Failed: undefined”.', d: 4 },
    { on: ['b2'], p: [{ from: 'b1', label: 'compile', c: GREEN }], txt: 'Union: status "error" means Failed, and Failed REQUIRES message. Red squiggle.' },
    { on: ['b3'], p: [{ from: 'b2', c: GREEN }], txt: 'Fixed before it ever runs. Same idea for idle + message, and for a typo in a status.' },
  ],
};

const zodFlow: FlowSpec = {
  title: 'Data crossing a boundary (form, JSON)',
  lanes: [
    {
      label: 'Cast: as User',
      c: RED,
      nodes: [
        { id: 'c1', label: 'FormData', lines: ["name: 'A'", "email: 'nope'"], c: BLUE },
        { id: 'c2', label: 'as User', lines: ['no check', 'at runtime'], c: AMBER },
        { id: 'c3', label: 'State', lines: ['“Valid user: A” ✗'], c: RED },
      ],
    },
    {
      label: 'Validate: userSchema.safeParse',
      c: GREEN,
      nodes: [
        { id: 'd1', label: 'FormData', lines: ["name: 'A'", "email: 'nope'"], c: BLUE },
        { id: 'd2', label: 'safeParse', lines: ['min(2) ✗', 'email() ✗'], c: VIOLET },
        { id: 'd3', label: 'Branch', lines: ['success → User', 'else → issues'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['c1', 'd1'], txt: 'Values from a form (or from fetch) are just strings / unknown. TypeScript types vanish at runtime.' },
    { on: ['c2', 'c3'], p: [{ from: 'c1', c: AMBER }, { from: 'c2', label: 'trust me', c: RED }], txt: 'A cast tells the compiler to believe you. Nothing is checked; bad data flows into state.' },
    { on: ['d2'], p: [{ from: 'd1', label: 'parse', c: VIOLET }], txt: 'Zod checks the actual values at runtime.' },
    { on: ['d3'], p: [{ from: 'd2', label: 'result', c: GREEN }], txt: 'safeParse returns success + typed data, or a list of issues. No throw into render.' },
    { on: ['c1', 'c2', 'c3', 'd1', 'd2', 'd3'], txt: 'z.infer gives the TypeScript type from the same schema: one source of truth.', d: 5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Types that make wrong component usage impossible: a discriminated union with an exhaustive switch, a generic list, keyof for field access, Partial for a draft, and Zod at the boundary."
        steps={[
          'Without: pick “Error (no message)” → “Failed: undefined”. Pick the typo → “Waiting”.',
          'Without: Read rol → undefined. Publish draft → the name is wiped. Check name “A” + email “nope” → “Valid user: A”.',
          'With: the same mistakes do not compile (see src/typed/typeErrors.ts), and “Check” lists the Zod issues.',
          'Run npm run typecheck:lab11: it passes only because every @ts-expect-error line really is an error.',
        ]}
        files={[
          ['src/typed/types.ts', 'RequestState union, User, Account, Draft'],
          ['src/typed/StatusBanner.tsx', 'switch + never'],
          ['src/typed/NameList.tsx', 'NameList<T extends HasId & { name }>'],
          ['src/typed/field.ts', 'readField<T, K extends keyof T>'],
          ['src/typed/userSchema.ts', 'Zod schema + z.infer'],
          ['src/typed/typeErrors.ts', 'the compile errors, proven'],
          ['src/loose/LoosePage.tsx', 'the same UI with loose types'],
        ]}
        notes={['Overlap: Lab 3 (Advanced TypeScript for component APIs) covers unions, generics, keyof and validating unknown data in more depth (DataTable, AsyncView).']}
      />
      <FlowDiagram spec={unionFlow} />
      <FlowDiagram spec={zodFlow} />
    </>
  );
}
