import { optionsResponse } from "@/lib/cors";
import {
  handleGetRastreamento,
  handlePatchRastreamento,
} from "@/lib/rastreamento";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(_request: Request, context: { params: Promise<{ pedidoId: string }> }) {
  const { pedidoId } = await context.params;
  return handleGetRastreamento(pedidoId);
}

export async function PATCH(request: Request, context: { params: Promise<{ pedidoId: string }> }) {
  const { pedidoId } = await context.params;
  return handlePatchRastreamento(request, pedidoId);
}
