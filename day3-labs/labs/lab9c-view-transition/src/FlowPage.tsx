import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const navFlow: FlowSpec = {
  title: 'Open a product',
  lanes: [
    {
      label: 'Without · setSku(sku)',
      c: red,
      nodes: [
        { id: 'a1', label: 'Click', lines: ['setSku(sku)'], c: blue },
        { id: 'a2', label: 'New DOM', lines: ['commit'], c: red },
        { id: 'a3', label: 'Paint', lines: ['a hard cut'], c: red },
      ],
    },
    {
      label: 'With · <ViewTransition> + startTransition',
      c: green,
      nodes: [
        { id: 'b1', label: 'Click', lines: ['nav-forward', 'startTransition'], c: blue },
        { id: 'b2', label: 'Old picture', lines: ['browser snapshot'], c: violet },
        { id: 'b3', label: 'New DOM', lines: ['React commits', 'new snapshot'], c: violet },
        { id: 'b4', label: 'Animate', lines: ['CSS classes', 'old → new'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user opens a product.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', label: 'commit', c: red }], txt: 'Without: React changes the DOM and the browser paints it. The page jumps.' },
    { on: ['b2'], p: [{ from: 'b1', label: 'nav-forward', c: violet }], txt: 'With: React calls document.startViewTransition. The browser takes a picture of the old page.' },
    { on: ['b3'], p: [{ from: 'b2', c: violet }], txt: 'React changes the DOM inside that call. The browser takes a picture of the new page.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'from-right', c: green }], txt: 'The browser animates between the pictures. The transition type chose the CSS class.' },
    { on: ['b3', 'b4'], txt: 'No browser support? React still changes the DOM. The user gets the hard cut, or your CSS fallback.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>How one state update becomes an animation, and what is left when the browser can’t do it.</>}
        steps={[
          <>In <strong>Hard cut</strong>, open a product and go back.</>,
          <>In <strong>ViewTransition</strong>, do the same. Watch the photo and the direction.</>,
          <>In <strong>Support and fallback</strong>, compare the three tiers.</>,
          <>Turn on “Emulate CSS prefers-reduced-motion” in DevTools → Rendering, and try again.</>,
        ]}
        files={[
          ['src/example/WithoutTransition.tsx', 'plain setState'],
          ['src/example/AnimatedCatalog.tsx', 'ViewTransition, a shared name, addTransitionType'],
          ['src/example/transitions.css', 'the animations, the fallback, reduced motion'],
          ['src/example/supports.ts', 'which tier does this user get?'],
        ]}
      />
      <FlowDiagram spec={navFlow} />
    </>
  );
}
