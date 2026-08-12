import { NextResponse } from "next/server";

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export function success<T>(data: T, status = 200, message?: string) {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, data, message },
    { status }
  );
}

export function error(message: string, status = 400, code?: string) {
  return NextResponse.json<ApiResponse>(
    { success: false, error: message },
    { status }
  );
}

export function unauthorized(message = "Non authentifié") {
  return error(message, 401);
}

export function forbidden(message = "Accès refusé") {
  return error(message, 403);
}

export function notFound(message = "Ressource introuvable") {
  return error(message, 404);
}

export function validateBody<T>(
  body: unknown,
  required: (keyof T)[]
): { valid: boolean; missing?: string[] } {
  if (!body || typeof body !== "object") {
    return { valid: false, missing: required as string[] };
  }
  const obj = body as Record<string, unknown>;
  const missing = required.filter((key) => !obj[key as string]);
  return { valid: missing.length === 0, missing: missing as string[] };
}
