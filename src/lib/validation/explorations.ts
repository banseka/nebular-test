import { z } from "zod";
import { idSchema, nonEmptyString } from "@/lib/validation/common";

export const explorationSchema = z
  .object({
    title: nonEmptyString,
    description: nonEmptyString,
    dueDate: z.coerce.date().optional(),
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
  });

export const explorationSubmissionSchema = z.object({
  explorationId: idSchema,
  studentId: idSchema,
  responseText: nonEmptyString,
  feedback: z.string().trim().optional()
});

export type ExplorationInput = z.infer<typeof explorationSchema>;
export type ExplorationSubmissionInput = z.infer<typeof explorationSubmissionSchema>;
