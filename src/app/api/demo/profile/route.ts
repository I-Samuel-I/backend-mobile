import { getDemoProfile } from "@/server/services/demo-profile";
import { handleApiError, json } from "@/server/http";

export function GET() {
  try { return json({ profile: getDemoProfile(), demo: true }); }
  catch (error) { return handleApiError(error); }
}
