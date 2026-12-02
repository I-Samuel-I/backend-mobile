import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoItemSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string; id: string }> };
const itemAusente = { status: 404, mensagem: "Item não encontrado neste restaurante." };

export async function PATCH(request: Request, { params }: Contexto) {
  // Preciso do id do item e do restaurante para conferir a ligação entre eles.
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const restauranteId = lerId(dadosRota.restauranteId);
  if (id === null || restauranteId === null) return erro(400, "ID de restaurante ou item inválido.");

  // Valido só os campos que foram enviados para mudar o item.
  const { dados, resposta } = await lerDados(request, atualizacaoItemSchema);
  if (resposta) return resposta;

  try {
    // Com os dois ids no where, não altero um item de outro restaurante.
    const item = await getPrisma().itemCardapio.update({
      where: { id, restauranteId },
      data: dados,
    });
    return Response.json(item);
  } catch (falha) {
    // Se não houver um item com essa combinação de ids, devolvo 404.
    return erroDeBanco(falha, { P2025: itemAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const restauranteId = lerId(dadosRota.restauranteId);
  if (id === null || restauranteId === null) return erro(400, "ID de restaurante ou item inválido.");

  try {
    // A mesma conferência dos dois ids vale na hora de excluir.
    await getPrisma().itemCardapio.delete({ where: { id, restauranteId } });
    // Não tem conteúdo para devolver depois da exclusão.
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, { P2025: itemAusente });
  }
}
