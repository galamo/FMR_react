import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from 'web-vitals';

/** Every metric reported so far (so Home can show them even if it mounts later). */
export const reported: Metric[] = [];

function onReport(metric: Metric) {
  reported.push(metric);
  console.log(metric.name, Math.round(metric.value * 1000) / 1000, metric.rating, location.hash || location.pathname);
  window.dispatchEvent(new CustomEvent('web-vital', { detail: metric }));
  if (navigator.sendBeacon) {
    // No endpoint receives this (404): in production you would collect these from real users.
    const blob = new Blob([JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating })], { type: 'application/json' });
    navigator.sendBeacon('/api/webvitals', blob);
  }
}

/** Called once at startup. reportAllChanges: CLS and INP update live as they change. */
export function reportWebVitals() {
  onCLS(onReport, { reportAllChanges: true });
  onINP(onReport, { reportAllChanges: true });
  onLCP(onReport, { reportAllChanges: true });
  onFCP(onReport);
  onTTFB(onReport);
}
