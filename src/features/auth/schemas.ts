import { z } from 'zod';

// Mirrors SignupRequest / ChangePasswordRequest constraints from the OpenAPI spec.
export const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Include a lowercase letter, an uppercase letter and a number');

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter at least 2 characters').max(100, 'Use at most 100 characters'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address').max(150, 'Use at most 150 characters'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export type SignupFormValues = z.infer<typeof signupSchema>;
