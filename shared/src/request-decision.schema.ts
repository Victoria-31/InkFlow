import { z } from 'zod';

export const requestDecisionSchema = z.object({
  message: z.string('invalid_message').trim().max(1000, 'too_long').default(''),
});

export type RequestDecisionInput = z.input<typeof requestDecisionSchema>;
export type RequestDecision = z.output<typeof requestDecisionSchema>;
