import { getServerEnv } from "@/server/config/env";
import { handleApiError, json } from "@/server/http";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    return json({ status: "ok", service: "comeai-web", dataSource: getServerEnv().DATA_SOURCE });
  } catch (error) { return handleApiError(error); }
}
