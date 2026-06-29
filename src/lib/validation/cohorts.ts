import { CohortStatus } from "@prisma/client";
import { z } from "zod";
import { ensureDateOrder, idSchema, nonEmptyString } from "@/lib/validation/common";

function boundedCoercedInt(name: string, min: number, max: number) {
  return z.coerce
    .number({
      required_error: `${name} is required`,
      invalid_type_error: `${name} must be a number`,
    })
    .int(`${name} must be an integer`)
    .min(min, `${name} must be at least ${min}`)
    .max(max, `${name} must be at most ${max}`);
}

export const createCohortSchema = z
  .object({
    programId: idSchema,
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    maxParticipants: boundedCoercedInt("maxParticipants", 1, 20),
  })
  .superRefine((value, ctx) => {
    if (!ensureDateOrder(value.startDate, value.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "endDate must be after startDate"
      });
    }
  });

export const updateCohortSchema = z.object({
  cohortId: idSchema,
  status: z.enum([CohortStatus.OPEN, CohortStatus.CLOSED]),
});

export const updateSessionSchema = z.object({
  id: idSchema,
  title: nonEmptyString.max(200),
  description: z.string().trim().max(2000).default(""),
  dateTime: z.coerce.date(),
  durationMinutes: boundedCoercedInt("durationMinutes", 1, 480).default(45),
  order: boundedCoercedInt("order", 1, 10),
});

export const updateSessionsSchema = z.object({
  cohortId: idSchema,
  sessions: z.array(updateSessionSchema).min(1),
});

export type CreateCohortInput = z.infer<typeof createCohortSchema>;
export type UpdateCohortInput = z.infer<typeof updateCohortSchema>;
export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
export type UpdateSessionsInput = z.infer<typeof updateSessionsSchema>;
