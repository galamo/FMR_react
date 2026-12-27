/**
 * Adds your own entry to the Performance panel, next to React's tracks.
 *
 * TODO: run `work`, and record how long it took:
 *   performance.measure(name, { start, end, detail: { devtools: { ... } } })
 * with these devtools fields:
 *   dataType: 'track-entry'
 *   trackGroup: 'ShopOps'
 *   track: the `track` argument
 *   color: 'tertiary'
 * Return the result of `work`. Record the entry also when `work` throws.
 */
export function measureTrack<T>(_track: string, _name: string, work: () => T): T {
  return work();
}
