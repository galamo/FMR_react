import { api, ApiError } from '@shared/api';
import { CUSTOMER_TIERS, type CustomerPatch, type FieldErrors } from '@shared/contracts/day2';
import type { Customer, CustomerTier } from '@shared/types';

/** Everything the form can show after a submit. One union: only valid combinations exist. */
export type CustomerFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: FieldErrors; values: CustomerPatch }
  | { status: 'error'; message: string; values: CustomerPatch }
  | { status: 'saved'; customer: Customer };

function readValues(formData: FormData): CustomerPatch {
  return {
    name: String(formData.get('name') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
    tier: String(formData.get('tier') ?? 'standard') as CustomerTier,
  };
}

function validate(values: CustomerPatch): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name) errors.name = 'Name is required';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errors.email = 'Enter a valid email address';
  if (!CUSTOMER_TIERS.includes(values.tier)) errors.tier = 'Choose a tier';
  return errors;
}

/**
 * The form Action. React calls it with the previous state and the submitted FormData.
 * It returns the next state; useActionState stores it and tracks `isPending` for us.
 * Validation runs twice: here for instant feedback, and on the server (422) as the real gate.
 */
export function createSaveCustomer(customerId: string) {
  return async function saveCustomer(_prev: CustomerFormState, formData: FormData): Promise<CustomerFormState> {
    const values = readValues(formData);
    const fieldErrors = validate(values);
    if (Object.keys(fieldErrors).length > 0) return { status: 'invalid', fieldErrors, values };

    try {
      const customer = await api.updateCustomer(customerId, values);
      return { status: 'saved', customer };
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) return { status: 'invalid', fieldErrors: error.fieldErrors, values };
      return { status: 'error', message: error instanceof Error ? error.message : 'Save failed', values };
    }
  };
}
