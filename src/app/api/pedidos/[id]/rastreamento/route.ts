import { optionsResponse } from "@/lib/cors";
import {
  handleGetRastreamento,
  handlePatchRastreamento,
} from "@/lib/rastreamento";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleGetRastreamento(id);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handlePatchRastreamento(request, id);
}
