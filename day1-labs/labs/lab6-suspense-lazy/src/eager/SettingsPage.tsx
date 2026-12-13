import { makeHeavyPage } from '../pages/makeHeavyPage';

// Imported statically by EagerSubroutesPage: evaluated before that page renders.
const SettingsPage = makeHeavyPage('Settings', 'eager', '#3ddc97');
export default SettingsPage;
