import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { ApiError, errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * Unggah gambar produk — hanya admin.
 * Catatan: penyimpanan lokal cocok untuk pengembangan. Di hosting serverless
 * (mis. Vercel) folder public bersifat sementara; gunakan kolom URL gambar.
 */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) throw new ApiError(422, "File gambar wajib dipilih.");
    if (file.size === 0) throw new ApiError(422, "File gambar kosong.");
    if (file.size > MAX_BYTES) throw new ApiError(422, "Ukuran gambar maksimal 2 MB.");

    const extension = ALLOWED[file.type];
    if (!extension) throw new ApiError(422, "Format gambar harus PNG, JPG, atau WEBP.");

    const directory = path.join(process.cwd(), "public", "products");
    await mkdir(directory, { recursive: true });

    const filename = `upload-${randomUUID()}.${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(directory, filename), buffer);

    return ok({ url: `/api/uploads/${filename}` }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
