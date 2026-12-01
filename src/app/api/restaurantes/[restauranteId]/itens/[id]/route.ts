import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoItemSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string; id: string }> };
const itemAusente = { status: 404, mensagem: "Item não encontrado neste restaurante." };

export async function PATCH(request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const restauranteId = lerId(dadosRota.restauranteId);
  if (id === null || restauranteId === null) return erro(400, "ID de restaurante ou item inválido.");

  const { dados, resposta } = await lerDados(request, atualizacaoItemSchema);
  if (resposta) return resposta;

  try {
    const item = await getPrisma().itemCardapio.update({
      where: { id, restauranteId },
      data: dados,
    });
    return Response.json(item);
  } catch (falha) {
    return erroDeBanco(falha, { P2025: itemAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const restauranteId = lerId(dadosRota.restauranteId);
  if (id === null || restauranteId === null) return erro(400, "ID de restaurante ou item inválido.");

  try {
    await getPrisma().itemCardapio.delete({ where: { id, restauranteId } });
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, { P2025: itemAusente });
  }
}
