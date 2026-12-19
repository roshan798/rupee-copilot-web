import { z } from 'zod';
import { CATEGORY_TYPES, PAYMENT_METHODS } from '@/api/types';

/** Positive amount, at most two decimal places (mirrors @DecimalMin("0.01")). */
export const amountSchema = z
  .number({ required_error: 'Enter an amount', invalid_type_error: 'Enter a valid amount' })
  .min(0.01, 'Amount must be at least ₹0.01')
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Use at most 2 decimal places');

export const transactionSchema = z.object({
  /** UI-only: narrows the category list. Not sent to the API. */
  type: z.enum(CATEGORY_TYPES),
  amount: amountSchema,
  categoryId: z.number({ required_error: 'Choose a category', invalid_type_error: 'Choose a category' }),
  paymentMethod: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: 'Choose a payment method' }) }),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  merchant: z.string().max(100, 'Use at most 100 characters'),
  description: z.string().max(255, 'Use at most 255 characters'),
});
export type TransactionFormValues = z.infer<typeof transactionSchema>;

export const PAYMENT_LABELS: Record<(typeof PAYMENT_METHODS)[number], string> = {
  UPI: 'UPI',
  CARD: 'Card',
  CASH: 'Cash',
  NET_BANKING: 'Net banking',
};
