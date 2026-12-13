import { useEffect, useState } from 'react';
import { fetchProductReport, type ProductReport, type ReportFilters } from '../api/reportApi';

/**
 * ✅ FIXED with an `isMounted` flag.
 *
 * Each run of the Effect has its OWN `isMounted` variable (a closure). When `filters`
 * change (or the component unmounts), React runs the cleanup of the previous run, which
 * flips that run's flag to false. Its response may still arrive later, but it is ignored.
 *
 * The name is traditional; it really means "is this Effect run still the current one?".
 * (An AbortController in cleanup does the same job AND cancels the network request: Lab 4.)
 */
export function useProductReportFixed(filters: ReportFilters): ProductReport | null {
  const [report, setReport] = useState<ProductReport | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchProductReport(filters).then((data) => {
      if (!isMounted) return; // stale: newer filters were applied, or we unmounted
      setReport(data);
    });

    return () => {
      isMounted = false;
    };
  }, [filters]);

  return report;
}
