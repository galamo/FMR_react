import { makeHeavyPage } from '../pages/makeHeavyPage';

// Loaded with React.lazy by LazySubroutesPage: evaluated on first visit to /settings.
const SettingsPage = makeHeavyPage('Settings', 'lazy', '#3ddc97');
export default SettingsPage;
