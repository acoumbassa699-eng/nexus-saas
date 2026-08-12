// Auth service — business logic for authentication.
// In production these would interact with the database via Prisma
// and use bcrypt for password hashing + a JWT library for sessions.

import { isValidEmail } from "@/lib/utils";

export async function hashPassword(password: string): Promise<string> {
  // In production: return bcrypt.hash(password, 12);
  void password;
  return "hashed:" + password;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // In production: return bcrypt.compare(password, hash);
  return hash === "hashed:" + password;
}

export function validatePassword(password: string): string[] {
  const errors: string[] = [];
  if (password.length < 8) errors.push("Au moins 8 caractères");
  if (!/[A-Z]/.test(password)) errors.push("Au moins une majuscule");
  if (!/[a-z]/.test(password)) errors.push("Au moins une minuscule");
  if (!/[0-9]/.test(password)) errors.push("Au moins un chiffre");
  return errors;
}

export function validateSignupInput(input: {
  name: string;
  email: string;
  password: string;
}): string | null {
  if (!input.name?.trim()) return "Le nom est requis";
  if (!isValidEmail(input.email)) return "Email invalide";
  const pwdErrors = validatePassword(input.password);
  if (pwdErrors.length > 0) return `Mot de passe: ${pwdErrors.join(", ")}`;
  return null;
}
