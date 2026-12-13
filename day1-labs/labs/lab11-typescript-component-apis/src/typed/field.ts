/** `key` must be a real key of T, and the return type is exactly that field's type. */
export function readField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
