/** Internal helper: joins class names. NOT part of the public API. */
export function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}
