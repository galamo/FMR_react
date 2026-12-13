import { useEffect, useState } from 'react';
import { DEFAULT_FILTERS, requestLog, type ReportFilters } from '../api/reportApi';
import { ReportsDashboard } from '../components/ReportsDashboard';
import { useProductReportBuggy } from '../hooks/useProductReportBuggy';

export function WithoutGuardPage() {
  const [applied, setApplied] = useState<ReportFilters>(DEFAULT_FILTERS);
  // Declared before the data hook, so it clears the log BEFORE the first request is logged.
  useEffect(() => requestLog.reset(), []);
  const report = useProductReportBuggy(applied);


  return (
    <div className="stack">
      <div className="callout callout-danger">
        <strong>Without the guard.</strong> Click <strong>⚡ Demo the race</strong>, or change the filters and press Apply two or three times
        quickly. A response that arrives late overwrites the newer one, and the charts stop matching the filters.
        Code: <code>src/hooks/useProductReportBuggy.ts</code>
      </div>
      <ReportsDashboard variant="buggy" applied={applied} onApply={setApplied} report={report} />
    </div>
  );
}
