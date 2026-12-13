import { makeHeavyPage } from '../pages/makeHeavyPage';

// Loaded with React.lazy by LazySubroutesPage: evaluated on first visit to /reports.
const ReportsPage = makeHeavyPage('Reports', 'lazy', '#5cc8ff');
export default ReportsPage;
