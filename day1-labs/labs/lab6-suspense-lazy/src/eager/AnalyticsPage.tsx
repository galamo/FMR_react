import { makeHeavyPage } from '../pages/makeHeavyPage';

// Imported statically by EagerSubroutesPage: evaluated before that page renders.
const AnalyticsPage = makeHeavyPage('Analytics', 'eager', '#ffb547');
export default AnalyticsPage;
