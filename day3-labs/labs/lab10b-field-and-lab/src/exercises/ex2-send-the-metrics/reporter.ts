/** The fields we keep from a web-vitals metric. */
export interface MetricReport {
  id: string;
  name: string;
  value: number;
  rating: string;
}

export interface VitalsReporter {
  add: (metric: MetricReport) => void;
  stop: () => void;
}

// TODO: today every change is sent alone, and with too many fields.
//  1. Keep the metrics in memory. A new value with the same id replaces the old one.
//  2. Send them together, as one array, when the page becomes hidden
//     (document "visibilitychange", and document.visibilityState === 'hidden').
//  3. Send only id, name, value and rating. Send nothing when there is nothing new.
//  4. stop() removes the listener.
export function createVitalsReporter(send: (metrics: MetricReport[]) => void): VitalsReporter {
  return {
    add: (metric) => send([metric]),
    stop: () => {},
  };
}
