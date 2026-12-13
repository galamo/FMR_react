import { makeHeavyPage } from '../pages/makeHeavyPage';

// Loaded with React.lazy by LazySubroutesPage: evaluated on first visit to /analytics.
const AnalyticsPage = makeHeavyPage('Analytics', 'lazy', '#ffb547');
export default AnalyticsPage;
