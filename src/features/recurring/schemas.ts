import { z } from "zod";
import {
    CATEGORY_TYPES,
    PAYMENT_METHODS,
    RECURRENCE_FREQUENCIES,
} from "@/api/types";
import { amountSchema } from "@/features/transactions/schemas";

export const recurringSchema = z.object({
    type: z.enum(CATEGORY_TYPES),
    amount: amountSchema,
    categoryId: z.number({
        required_error: "Choose a category",
        invalid_type_error: "Choose a category",
    }),
    paymentMethod: z.enum(PAYMENT_METHODS, {
        errorMap: () => ({ message: "Choose a payment method" }),
    }),
    frequency: z.enum(RECURRENCE_FREQUENCIES, {
        errorMap: () => ({ message: "Choose a frequency" }),
    }),
    nextRunDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a next run date"),
    merchant: z.string().max(100, "Use at most 100 characters"),
    description: z.string().max(255, "Use at most 255 characters"),
});

export type RecurringFormValues = z.infer<typeof recurringSchema>;

export const PAYMENT_LABELS: Record<(typeof PAYMENT_METHODS)[number], string> =
    {
        UPI: "UPI",
        CARD: "Card",
        CASH: "Cash",
        NET_BANKING: "Net banking",
    };

export const FREQUENCY_LABELS: Record<
    (typeof RECURRENCE_FREQUENCIES)[number],
    string
> = {
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
    YEARLY: "Yearly",
};
