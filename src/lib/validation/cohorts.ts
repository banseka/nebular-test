import { CohortStatus } from "@prisma/client";
import { z } from "zod";
import { boundedInt, ensureDateOrder, idSchema } from "@/lib/validation/common";

export const cohortSchema = z
  .object({
    programId: idSchema,
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    maxParticipants: boundedInt("maxParticipants", 1, 20),
    status: z.nativeEnum(CohortStatus).default(CohortStatus.OPEN)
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

export type CohortInput = z.infer<typeof cohortSchema>;
