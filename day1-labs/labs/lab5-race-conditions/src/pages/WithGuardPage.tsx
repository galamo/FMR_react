import { useEffect, useState } from 'react';
import { DEFAULT_FILTERS, requestLog, type ReportFilters } from '../api/reportApi';
import { ReportsDashboard } from '../components/ReportsDashboard';
import { useProductReportFixed } from '../hooks/useProductReportFixed';

export function WithGuardPage() {
  const [applied, setApplied] = useState<ReportFilters>(DEFAULT_FILTERS);
  // Declared before the data hook, so it clears the log BEFORE the first request is logged.
  useEffect(() => requestLog.reset(), []);
  const report = useProductReportFixed(applied);


  return (
    <div className="stack">
      <div className="callout callout-success">
        <strong>With an <code>isMounted</code> flag.</strong> Do the same thing: <strong>⚡ Demo the race</strong> or several quick Applies.
        Late responses still arrive (see the log), but their Effect was cleaned up, so they are ignored. The charts always match the filters.
        Code: <code>src/hooks/useProductReportFixed.ts</code>
      </div>
      <ReportsDashboard variant="fixed" applied={applied} onApply={setApplied} report={report} />
    </div>
  );
}
