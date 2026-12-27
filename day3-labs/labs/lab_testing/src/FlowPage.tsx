import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';
const amber = '#ffc35c';

const levels: FlowSpec = {
  title: 'The same feature, tested at three levels: "add a user"',
  lanes: [
    {
      label: 'Unit · one component, no network',
      c: green,
      nodes: [
        { id: 'u1', label: 'Vitest', lines: ['types a name', 'clicks Save'], c: green },
        { id: 'u2', label: 'UserForm', lines: ['validates', 'calls onSave'], c: blue },
        { id: 'u3', label: 'vi.fn()', lines: ['a fake onSave', 'records the call'], c: amber },
      ],
    },
    {
      label: 'Integration · the whole page, mocked network',
      c: blue,
      nodes: [
        { id: 'i1', label: 'Vitest', lines: ['types a name', 'clicks Save'], c: green },
        { id: 'i2', label: 'Page', lines: ['form + hook', '+ table + fetch'], c: blue },
        { id: 'i3', label: 'MSW', lines: ['catches fetch', 'fake response'], c: amber },
      ],
    },
    {
      label: 'E2E · real browser, real server',
      c: violet,
      nodes: [
        { id: 'e1', label: 'Playwright', lines: ['types a name', 'clicks Save'], c: green },
        { id: 'e2', label: 'Chromium', lines: ['the real app', 'real clicks'], c: blue },
        { id: 'e3', label: 'Server', lines: ['real HTTP', 'saves the user'], c: violet },
      ],
    },
  ],
  steps: [
    { on: ['u1', 'i1', 'e1'], txt: 'Three tests do the same thing: fill the form and click Save.' },
    { on: ['u2'], p: [{ from: 'u1', label: 'click', c: green }], txt: 'Unit: jsdom shows only UserForm. Nothing else of the app is there.' },
    { on: ['u3'], p: [{ from: 'u2', label: 'onSave(draft)', c: amber }], txt: 'Unit: the test checks that the form called onSave with the right data.' },
    { on: ['i2'], p: [{ from: 'i1', label: 'click', c: green }], txt: 'Integration: jsdom shows the whole page. The form, the hook and the table work together.' },
    { on: ['i3'], p: [{ from: 'i2', label: 'POST /api/users', c: amber }], txt: 'Integration: MSW catches the request and answers. The test checks that the new row is in the table.' },
    { on: ['e2'], p: [{ from: 'e1', label: 'click', c: green }], txt: 'E2E: Playwright drives a real browser, like a user.' },
    { on: ['e3'], p: [{ from: 'e2', label: 'POST /api/users', c: violet }], txt: 'E2E: the request goes to a real server. After a refresh the user is still there.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>What each kind of test runs for real, and what it replaces with a fake.</>}
        steps={[
          <>Run <code>npm run static:lab_testing</code>, then break a type and run it again.</>,
          <>Run <code>npm run coverage:lab_testing</code> and open the coverage report.</>,
          <>Run <code>npm run e2e:lab_testing:show</code> and watch the browser.</>,
        ]}
        files={[
          ['tests/1-static/', 'type tests, checked by tsc'],
          ['tests/2-unit/', 'one function, component or hook at a time'],
          ['tests/3-integration/', 'the whole page with a mocked network'],
          ['tests/4-e2e/', 'Playwright in a real browser'],
        ]}
      />
      <FlowDiagram spec={levels} />
    </>
  );
}
