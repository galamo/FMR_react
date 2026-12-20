import { z } from 'zod';


const balanceSchema = z.object({
  balance: z.number().min(0, 'Balance must be greater than 0'),
  currency: z.enum(['USD', 'EUR', 'GBP', "CAD", "NIS", "ILS"]),
  dateUpdate: z.date(),
}).refine((data) => data.dateUpdate.getTime() > Date.now() - 1000 * 60 * 60 * 24 * 30, {
  message: 'Date of update must be within the last 30 days',
  path: ['dateUpdate'],
});



export type BalanceValues = z.input<typeof balanceSchema>;
export type BalanceErrors = Partial<Record<keyof BalanceValues, string>>;

export const emptyBalance: BalanceValues = { balance: 0, currency: 'USD', dateUpdate: new Date() };


/** One schema shared by both signup forms, so only the state strategy differs. */
export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[0-9]/, 'Include at least one number'),
    confirm: z.string(),
    phone: z.string().trim().min(10, 'Phone must be at least 10 characters'),
  })
  .refine((data) => data.password === data.confirm, { message: 'Passwords do not match', path: ['confirm'] });

export type SignupValues = z.input<typeof signupSchema>;
export type SignupErrors = Partial<Record<keyof SignupValues, string>>;

export const emptySignup: SignupValues = { phone: '', name: '', email: '', password: '', confirm: '' };

/** Runs Zod and returns the first message per field ({} when valid). */
export function validateSignup(values: SignupValues): SignupErrors {
  const result = signupSchema.safeParse(values);
  if (result.success) return {};
  const fieldErrors = z.flattenError(result.error).fieldErrors;
  const errors: SignupErrors = {};
  for (const key of Object.keys(fieldErrors) as (keyof SignupValues)[]) {
    const first = fieldErrors[key]?.[0];
    if (first) errors[key] = first;
  }
  return errors;
}

export const signupFields: { name: keyof SignupValues; label: string; type: string; autoComplete: string }[] = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
  { name: 'phone', label: 'phone', type: 'text', autoComplete: 'tel' },
];
