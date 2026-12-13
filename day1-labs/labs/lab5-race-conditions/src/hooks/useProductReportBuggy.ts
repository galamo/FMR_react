import { useEffect, useState } from 'react';
import { fetchProductReport, type ProductReport, type ReportFilters } from '../api/reportApi';

/**
 * ❌ BUGGY: no guard against stale responses.
 *
 * Every Apply starts a new request, and every request calls setReport when it finishes,
 * in whatever order the server answers. Apply A (slow, 4.8 s) then B (fast, 2.1 s):
 *   2.1 s → setReport(B) ✓   the chart matches the filters
 *   4.8 s → setReport(A) ✗   A overwrites B; the filters say B, the chart shows A
 */
export function useProductReportBuggy(filters: ReportFilters): ProductReport | null {
  const [report, setReport] = useState<ProductReport | null>(null);

  useEffect(() => {
    fetchProductReport(filters).then((data) => {
      setReport(data); // runs even if `filters` changed while we were waiting
    });
  }, [filters]);

  return report;
}
