import { z } from 'zod';
import { TICKET_PRIORITY } from '../../config/constants.js';

export const upsertPolicySchema = z.object({
  priority: z.enum(Object.values(TICKET_PRIORITY)),
  responseMinutes: z.number().int().min(1),
  resolutionMinutes: z.number().int().min(1),
  enabled: z.boolean().default(true),
});
