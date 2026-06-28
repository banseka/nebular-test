import { z } from "zod";
import { idSchema } from "@/lib/validation/common";

export const enrollmentSchema = z.object({
  studentId: idSchema,
  cohortId: idSchema
});

export type EnrollmentInput = z.infer<typeof enrollmentSchema>;
