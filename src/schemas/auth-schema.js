import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

const getPhoneNumber = (value) => parsePhoneNumberFromString(value.trim());

export const loginSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters for your name.")
    .max(80, "Your name must be 80 characters or fewer."),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number.")
    .refine(
      (value) => getPhoneNumber(value)?.isValid() ?? false,
      "Enter a valid international phone number, including + and country code.",
    )
    .transform((value) => getPhoneNumber(value).format("E.164")),
});
