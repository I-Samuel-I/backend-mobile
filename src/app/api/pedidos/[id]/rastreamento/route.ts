import { optionsResponse } from "@/lib/cors";
import {
  handleGetRastreamento,
  handlePatchRastreamento,
} from "@/lib/rastreamento";

export async function OPTIONS() {
  // Informa ao navegador quais chamadas são permitidas nessa rota.
  return optionsResponse();
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  // A consulta fica na lib porque as duas URLs de rastreamento usam a mesma lógica.
  return handleGetRastreamento(id);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  // Passo o JSON e o id para a função que valida e atualiza o rastreamento.
  return handlePatchRastreamento(request, id);
}
