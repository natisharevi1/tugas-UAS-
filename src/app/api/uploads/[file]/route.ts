import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SAFE_NAME = /^upload-[0-9a-f-]{36}\.(png|jpg|webp)$/;

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

/**
 * Menyajikan gambar hasil unggahan admin.
 * Diperlukan karena `next start` hanya menyajikan isi `public/` yang ada saat
 * server dinyalakan; file baru harus dibaca langsung dari disk.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!SAFE_NAME.test(file)) {
    return new Response("Gambar tidak ditemukan.", { status: 404 });
  }

  const extension = file.split(".").pop() ?? "";
  try {
    const buffer = await readFile(path.join(process.cwd(), "public", "products", file));
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": TYPES[extension] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Gambar tidak ditemukan.", { status: 404 });
  }
}
