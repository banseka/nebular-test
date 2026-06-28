import { Difficulty, ProgramStatus } from "@prisma/client";
import { z } from "zod";
import { boundedInt, idSchema, nonEmptyString } from "@/lib/validation/common";

export const programSchema = z
  .object({
    title: nonEmptyString,
    description: nonEmptyString,
    domain: nonEmptyString,
    targetAudience: nonEmptyString,
    difficulty: z.nativeEnum(Difficulty),
    sessionsCount: boundedInt("sessionsCount", 2, 4),
    recommendedCohortSize: boundedInt("recommendedCohortSize", 1, 20).default(3),
    maxCohortSize: boundedInt("maxCohortSize", 1, 20),
    learningOutcomes: z.array(nonEmptyString).default([]),
    status: z.nativeEnum(ProgramStatus),
    coachId: idSchema
  })
  .superRefine((value, ctx) => {
    if (value.recommendedCohortSize > value.maxCohortSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["recommendedCohortSize"],
        message: "recommendedCohortSize must not exceed maxCohortSize"
      });
    }
    if (value.status !== ProgramStatus.DRAFT && value.learningOutcomes.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["learningOutcomes"],
        message: "published or archived programs require learning outcomes"
      });
    }
  });

export type ProgramInput = z.infer<typeof programSchema>;
