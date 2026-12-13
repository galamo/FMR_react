/**
 * TODO 1: the form Action. Read name + price from FormData, validate, call the API, and return
 * the next ProductFormState.
 *   - name: required → "Name is required"
 *   - price: dollars, must be > 0 → "Price must be greater than 0" (send priceCents = Math.round(price * 100))
 *   - api.updateProduct('acme', sku, { name, priceCents })
 *   - an ApiError with fieldErrors (422) → 'invalid'; any other error → 'error'
 *   - always return the submitted `values`, so a failed save keeps what the user typed
 */
import type { FieldErrors } from '@shared/contracts/day2';
import type { Product } from '@shared/types';

export interface ProductFormValues {
  name: string;
  price: string;
}

export type ProductFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: FieldErrors; values: ProductFormValues }
  | { status: 'error'; message: string; values: ProductFormValues }
  | { status: 'saved'; product: Product };

export function createSaveProduct(_sku: string) {
  return async function saveProduct(prev: ProductFormState, _formData: FormData): Promise<ProductFormState> {
    return prev; // TODO
  };
}
