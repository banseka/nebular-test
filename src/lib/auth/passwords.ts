import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export const DEFAULT_DEV_PASSWORD = process.env.DEV_SEED_PASSWORD ?? "NebulaDev123!";

export function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}
