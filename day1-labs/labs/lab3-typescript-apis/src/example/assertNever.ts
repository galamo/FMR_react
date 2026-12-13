/**
 * Exhaustiveness check. If a `switch` over a union forgets a case, the value
 * reaching `default` is not `never`, so this call stops compiling.
 *
 *   switch (state.status) {
 *     case 'idle': …  case 'loading': …  case 'success': …  case 'error': …
 *     default: return assertNever(state);   // ← add a 5th status and this line errors
 *   }
 */
export function assertNever(value: never, message = 'Unexpected value'): never {
  throw new Error(`${message}: ${JSON.stringify(value)}`);
}
