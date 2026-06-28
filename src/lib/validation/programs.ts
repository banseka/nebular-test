import { z } from "zod";
import { nonEmptyString } from "@/lib/validation/common";

const domainValues = [
  "FINANCE", "CONSULTING", "DATA", "PRODUCT",
  "SOFTWARE_ENGINEERING", "MARKETING", "ENTREPRENEURSHIP",
] as const;

const difficultyValues = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

const programStatusValues = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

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

export const createProgramSchema = z.object({
  title: nonEmptyString.max(200),
  description: nonEmptyString.max(2000),
  domain: z.enum(domainValues),
  targetAudience: nonEmptyString.max(500),
  difficulty: z.enum(difficultyValues),
  sessionsCount: boundedCoercedInt("sessionsCount", 2, 4),
  recommendedCohortSize: z.coerce.number().int().default(3),
  maxCohortSize: boundedCoercedInt("maxCohortSize", 1, 20),
  learningOutcomes: z.array(nonEmptyString).min(1),
}).refine(
  (d) => d.maxCohortSize >= d.recommendedCohortSize,
  { message: "maxCohortSize must be >= recommendedCohortSize", path: ["maxCohortSize"] }
);

export const updateProgramSchema = z.object({
  title: nonEmptyString.max(200),
  description: nonEmptyString.max(2000),
  domain: z.enum(domainValues),
  targetAudience: nonEmptyString.max(500),
  difficulty: z.enum(difficultyValues),
  sessionsCount: boundedCoercedInt("sessionsCount", 2, 4),
  recommendedCohortSize: z.coerce.number().int().default(3),
  maxCohortSize: boundedCoercedInt("maxCohortSize", 1, 20),
  learningOutcomes: z.array(nonEmptyString).min(1),
  status: z.enum(programStatusValues).optional(),
}).refine(
  (d) => d.maxCohortSize >= d.recommendedCohortSize,
  { message: "maxCohortSize must be >= recommendedCohortSize", path: ["maxCohortSize"] }
);

export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;
