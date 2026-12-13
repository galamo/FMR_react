import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

/** Flow 1: a keyboard user opens a collapsed panel. */
export const keyboardFlow: FlowSpec = {
  title: 'Keyboard user: Tab, then Enter on “Flagged orders”',
  lanes: [
    {
      label: '<div onClick> + config props',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Tab', lines: ['div not focusable', 'skipped ✗'], c: RED },
        { id: 'a2', label: 'Screen reader', lines: ['no heading, no region', '“Flagged orders”?'], c: RED },
        { id: 'a3', label: 'New screen', lines: ['needs an icon', '→ prop #13 ✗'], c: AMBER },
      ],
    },
    {
      label: 'Slots + <button aria-expanded>',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Tab', lines: ['the heading button', 'gets focus ✓'], c: BLUE },
        { id: 'b2', label: 'Enter / Space', lines: ['native click', 'aria-expanded=true ✓'], c: GREEN },
        { id: 'b3', label: 'onOpenChange', lines: ['controlled: parent decides', 'uncontrolled: panel does'], c: VIOLET },
        { id: 'b4', label: 'New screen', lines: ['put it in a slot', 'no new prop ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user presses Tab. A <div onClick> is not focusable: the panel is unreachable from the keyboard.', d: 4.2 },
    { on: ['a2'], txt: 'A screen reader finds no heading and no named region: “Flagged orders” is just text.', d: 4 },
    { on: ['b2'], p: [{ from: 'b1', label: 'Enter', c: GREEN }], txt: 'A native <button> inside the heading: Enter and Space work for free, and aria-expanded tells the screen reader “expanded”.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', c: VIOLET }], txt: 'Controlled: the button calls onOpenChange and the parent decides. Uncontrolled: the panel keeps its own state from defaultOpen.', d: 4.8 },
    { on: ['a3'], txt: 'Next sprint, a screen wants an icon and a badge in the header: with config props, that is two new props.', d: 4 },
    { on: ['b4'], p: [{ from: 'b3', c: GREEN }], txt: 'With slots, the caller puts the icon and badge inside <Panel.Header>. The kit does not change.', d: 4 },
  ],
};

/** Flow 2: the other team's widget presses "/". */
export const packageFlow: FlowSpec = {
  title: 'Returns widget (other team, own root) presses “/”',
  lanes: [
    {
      label: 'Consumer',
      c: BLUE,
      nodes: [
        { id: 'c1', label: 'import', lines: ["from 'panel-kit'", 'public entry only'], c: BLUE },
        { id: 'c2', label: 'keydown "/"', lines: ['not typing?', 'preventDefault'], c: AMBER },
        { id: 'c3', label: 'searchRef.current', lines: ['.focus()'], c: GREEN },
      ],
    },
    {
      label: 'panel-kit',
      c: VIOLET,
      nodes: [
        { id: 'k1', label: 'index.ts', lines: ['components + types', 'cx stays private'], c: VIOLET },
        { id: 'k2', label: 'useImperativeHandle', lines: ['{ focus, clear }', 'input stays private'], c: VIOLET },
        { id: 'k3', label: 'peerDependencies', lines: ['the app’s React', 'one copy ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['c1', 'k1'], txt: 'The returns team imports from the public entry. A deep import (panel-kit/SearchField) fails lint.', d: 4.2 },
    { on: ['c2'], txt: 'The user presses “/” outside any field. The widget prevents the character from being typed.' },
    { on: ['k2'], p: [{ from: 'c2', label: 'ref', c: VIOLET }], txt: 'The ref holds a handle with only focus() and clear(). The kit can change its markup without breaking anyone.', d: 4.5 },
    { on: ['c3'], p: [{ from: 'k2', label: 'focus()', c: GREEN }], txt: 'The search input gets focus.' },
    { on: ['k3'], txt: 'Two roots, two teams, one React: the kit lists react as a PEER dependency, so it uses the app’s copy.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <LabInfo
        what={
          <>
            A component library is a <strong>contract</strong>: slots instead of config props, controlled <em>or</em> uncontrolled state, semantic HTML,
            a tiny imperative handle, and a public entry with peer dependencies.
          </>
        }
        steps={[
          <>Tab through the page: every panel heading button gets a focus ring; Enter and Space toggle it.</>,
          <>Press “/” anywhere: the returns search (another root) gets focus.</>,
          <>Open “Kit examples”: the four supported ways to use the kit, controlled and uncontrolled.</>,
          <>In ReturnsWidget.tsx, import from '../panel-kit/SearchField' and run npm run lint:lab8.</>,
        ]}
        files={[
          ['src/example/panel-kit/Panel.tsx', 'compound component, <section aria-labelledby>, <Context value>'],
          ['src/example/panel-kit/Disclosure.tsx', 'controlled XOR uncontrolled union'],
          ['src/example/panel-kit/SearchField.tsx', 'ref prop, useImperativeHandle, callback ref cleanup'],
          ['src/example/panel-kit/index.ts + package.json', 'public entry, exports, peerDependencies'],
          ['src/example/consumer/ReturnsWidget.tsx', 'the other team: public entry only'],
        ]}
      />
      <FlowDiagram spec={keyboardFlow} />
      <FlowDiagram spec={packageFlow} />
    </div>
  );
}
