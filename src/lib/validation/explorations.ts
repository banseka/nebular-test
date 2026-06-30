import { z } from "zod";
import { idSchema, nonEmptyString } from "@/lib/validation/common";

export const explorationSchema = z
  .object({
    title: nonEmptyString,
    description: nonEmptyString,
    dueDate: z.coerce.date().optional().refine(
      (date) => !date || date >= new Date(),
      "dueDate must be in the future"
    ),
    programId: idSchema.optional(),
    sessionId: idSchema.optional()
  })
  .superRefine((value, ctx) => {
    if (!value.programId && !value.sessionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["programId"],
        message: "programId or sessionId is required"
      });
    }
    if (value.programId && value.sessionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["programId"],
        message: "programId and sessionId cannot both be set"
      });
    }
  });

export const explorationSubmissionSchema = z.object({
  explorationId: idSchema,
  studentId: idSchema,
  responseText: nonEmptyString.max(5000, "Response must be 5000 characters or fewer"),
  feedback: z.string().trim().max(2000, "Feedback must be 2000 characters or fewer").optional()
});

export type ExplorationInput = z.infer<typeof explorationSchema>;
export type ExplorationSubmissionInput = z.infer<typeof explorationSubmissionSchema>;
