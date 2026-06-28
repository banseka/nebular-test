import { Role } from "@prisma/client";
import { z } from "zod";
import { nonEmptyString } from "@/lib/validation/common";

const emailField = z.string().email().max(254);
const passwordField = z.string().min(8).max(128);
const nameField = nonEmptyString.max(256);

export const signupSchema = z.object({
  email: emailField,
  password: passwordField,
  name: nameField,
  role: z.nativeEnum(Role).optional()
});

export const signinSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const adminCreateUserSchema = z.object({
  email: emailField,
  password: passwordField,
  name: nameField,
  createAsAdmin: z.boolean().optional().default(false),
});

export const privilegedAccountSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: nonEmptyString,
  role: z.enum([Role.COACH, Role.ADMIN])
});

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
export type PrivilegedAccountInput = z.infer<typeof privilegedAccountSchema>;
