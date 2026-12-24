// Helper respons API yang konsisten.

import { NextResponse } from "next/server";

/** Error yang aman ditampilkan ke pengguna (pesan + status HTTP). */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(422, "Format data tidak valid.");
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  // Error tak terduga: detail hanya di log server, pengguna dapat pesan umum.
  console.error("[API error]", error);
  return NextResponse.json(
    { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
    { status: 500 },
  );
}
