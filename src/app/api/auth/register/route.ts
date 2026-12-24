import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { User } from "@/lib/types";
import { validateRegister } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const input = validateRegister(await readJson(request));

    const existing = await sql<{ id: number }[]>`
      SELECT id FROM users WHERE email = ${input.email} LIMIT 1
    `;
    if (existing.length > 0) {
      throw new ApiError(409, "Email sudah terdaftar. Silakan masuk.");
    }

    const passwordHash = await hashPassword(input.password);
    const rows = await sql<User[]>`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (${input.name}, ${input.email}, ${passwordHash}, 'user')
      RETURNING id, name, email, role
    `;

    await setSessionCookie(rows[0].id);
    return ok({ user: rows[0] }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
