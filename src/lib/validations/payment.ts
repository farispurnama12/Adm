import { z } from "zod";

export const guardianPhoneSchema = z
  .string()
  .regex(/^62\d{9,13}$/, "Nomor WA harus format 62xxxxxxxxx");

export const paymentVerificationSchema = z.object({
  transactionId: z.string().cuid(),
  invoiceId: z.string().cuid(),
  verifierId: z.string().cuid(),
  accepted: z.boolean(),
  remarks: z.string().max(250).optional(),
});

export type PaymentVerificationInput = z.infer<typeof paymentVerificationSchema>;
