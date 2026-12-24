import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok, readJson } from "@/lib/api";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { User } from "@/lib/types";
import { validateLogin } from "@/lib/validation";

type UserWithHash = User & { password_hash: string };

export async function POST(request: NextRequest) {
  try {
    const input = validateLogin(await readJson(request));

    const rows = await sql<UserWithHash[]>`
      SELECT id, name, email, role, password_hash
      FROM users WHERE email = ${input.email} LIMIT 1
    `;
    const found = rows[0];
    const valid = found ? await verifyPassword(input.password, found.password_hash) : false;

    // Pesan sama untuk email tidak ada / password salah (tidak membocorkan email terdaftar).
    if (!found || !valid) {
      throw new ApiError(401, "Email atau password salah.");
    }

    await setSessionCookie(found.id);
    const user: User = { id: found.id, name: found.name, email: found.email, role: found.role };
    return ok({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
