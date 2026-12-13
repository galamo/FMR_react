import { z } from 'zod';

/** The boundary: raw strings from a form (or JSON from a server) become a typed value only after this. */
export const userSchema = z.object({ name: z.string().min(2), email: z.string().email() });

export type NewUser = z.infer<typeof userSchema>;
