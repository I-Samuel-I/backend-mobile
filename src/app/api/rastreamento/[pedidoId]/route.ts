import { optionsResponse } from "@/lib/cors";
import {
  handleGetRastreamento,
  handlePatchRastreamento,
} from "@/lib/rastreamento";

export async function OPTIONS() {
  // Resposta para a consulta de métodos que o navegador faz antes de algumas chamadas.
  return optionsResponse();
}

export async function GET(_request: Request, context: { params: Promise<{ pedidoId: string }> }) {
  const { pedidoId } = await context.params;
  // Esse é outro caminho para consultar o mesmo rastreamento de /pedidos/[id]/rastreamento.
  return handleGetRastreamento(pedidoId);
}

export async function PATCH(request: Request, context: { params: Promise<{ pedidoId: string }> }) {
  const { pedidoId } = await context.params;
  // Reaproveito a função para manter as mesmas regras nos dois caminhos.
  return handlePatchRastreamento(request, pedidoId);
}
