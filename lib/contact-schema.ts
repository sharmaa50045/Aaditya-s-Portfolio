import { z } from "zod";

/** Shared by the client form (react-hook-form) and the API route, so rules never drift. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email").max(120),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(2000, "Message is too long"),
  /** Honeypot: real users never see or fill this field. */
  company: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
