import { z } from 'zod';

// Response of GET /api/invites/:token
export type Invite = { email: string; firstName: string; artistName: string; bodyArea: string };

export const activateAccountSchema = z
  .object({
    password: z.string('required').min(8, 'password_too_short').max(255, 'too_long'),
    passwordConfirmation: z.string('required'),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'password_mismatch',
    path: ['passwordConfirmation'],
  });

export type ActivateAccountInput = z.infer<typeof activateAccountSchema>;
