import { z } from "zod";

export const idSchema = z.string().min(1);
export const nonEmptyString = z.string().trim().min(1);

export function boundedInt(name: string, min: number, max: number) {
  return z
    .number({
      required_error: `${name} is required`,
      invalid_type_error: `${name} must be a number`
    })
    .int(`${name} must be an integer`)
    .min(min, `${name} must be at least ${min}`)
    .max(max, `${name} must be at most ${max}`);
}

export const positiveInt = (name: string) =>
  z.number().int(`${name} must be an integer`).positive(`${name} must be positive`);

export function ensureDateOrder(startDate: Date, endDate: Date) {
  return endDate.getTime() > startDate.getTime();
}

export function isWithinDateRange(date: Date, startDate: Date, endDate: Date) {
  const time = date.getTime();
  return time >= startDate.getTime() && time <= endDate.getTime();
}
