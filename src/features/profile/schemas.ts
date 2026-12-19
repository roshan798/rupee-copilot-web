import { z } from 'zod';
import { passwordSchema } from '@/features/auth/schemas';

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter at least 2 characters').max(100, 'Use at most 100 characters'),
  dob: z.string().refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Choose a valid date'),
  preferredCurrency: z.string().refine((v) => v === '' || /^[A-Z]{3}$/.test(v), 'Use a 3-letter code, e.g. INR'),
  monthlyIncome: z
    .number({ invalid_type_error: 'Enter a valid amount' })
    .min(0, 'Cannot be negative')
    .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Use at most 2 decimal places')
    .optional(),
  financialGoalSummary: z.string().max(500, 'Use at most 500 characters'),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ['newPassword'], message: 'Choose a password you are not already using' });
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
