import { SubrouteLayout, Overview } from '../components/SubrouteLayout';
// ❌ Static imports: these modules load and evaluate together with this page, before it can
// render, whether or not the user ever opens these sub-routes (in a real app: the main bundle).
import AnalyticsPage from '../eager/AnalyticsPage';
import ReportsPage from '../eager/ReportsPage';
import SettingsPage from '../eager/SettingsPage';

export function EagerSubroutesPage() {
  return (
    <SubrouteLayout
      base="without-lazy"
      intro={
        <div className="callout callout-danger">
          <strong>Without lazy loading.</strong> Every sub-page is imported statically. Look at the module log: all three heavy modules were evaluated
          before this page could render. Switching sub-routes is instant, but everyone pays for every page up front. Code: <code>src/pages/EagerSubroutesPage.tsx</code>
        </div>
      }
    >
      {(sub) => {
        switch (sub) {
          case 'reports':
            return <ReportsPage />;
          case 'analytics':
            return <AnalyticsPage />;
          case 'settings':
            return <SettingsPage />;
          default:
            return <Overview mode="eager" />;
        }
      }}
    </SubrouteLayout>
  );
}
