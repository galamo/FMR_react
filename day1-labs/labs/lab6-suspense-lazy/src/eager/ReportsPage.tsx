import { makeHeavyPage } from '../pages/makeHeavyPage';

// Imported statically by EagerSubroutesPage: evaluated before that page renders.
const ReportsPage = makeHeavyPage('Reports', 'eager', '#5cc8ff');
export default ReportsPage;
