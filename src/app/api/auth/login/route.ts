import { loginSchema } from "@/lib/schemas";
import { handleApiError, json } from "@/server/http";
import { login } from "@/server/services/auth";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    return json(await login(input));
  } catch (error) { return handleApiError(error); }
}
