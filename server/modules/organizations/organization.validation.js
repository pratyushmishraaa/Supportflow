import { z } from 'zod';
import { ROLES } from '../../config/constants.js';

export const createOrganizationSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  slug: z
    .string()
    .min(2)
    .max(50)
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  logoUrl: z.string().url().optional().nullable(),
  settings: z
    .object({
      supportEmail: z.string().email().optional().nullable(),
      timezone: z.string().optional(),
      allowCustomerReopens: z.boolean().optional(),
    })
    .optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  role: z.enum([ROLES.ORG_ADMIN, ROLES.AGENT]),
});
