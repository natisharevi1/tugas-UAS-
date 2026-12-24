import { ApiError, errorResponse, ok } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) throw new ApiError(401, "Belum masuk.");
    return ok({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
