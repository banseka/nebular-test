import { z } from "zod";
import { idSchema, nonEmptyString, positiveInt } from "@/lib/validation/common";

export const sessionSchema = z.object({
  cohortId: idSchema,
  title: nonEmptyString,
  description: nonEmptyString,
  dateTime: z.coerce.date(),
  durationMinutes: positiveInt("durationMinutes").default(45),
  order: positiveInt("order")
});

export type SessionInput = z.infer<typeof sessionSchema>;
