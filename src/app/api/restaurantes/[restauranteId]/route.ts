import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoRestauranteSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string }> };
const restauranteAusente = { status: 404, mensagem: "Restaurante não encontrado." };

export async function PATCH(request: Request, { params }: Contexto) {
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  const { dados, resposta } = await lerDados(request, atualizacaoRestauranteSchema);
  if (resposta) return resposta;

  try {
    const restaurante = await getPrisma().restaurante.update({ where: { id }, data: dados });
    return Response.json(restaurante);
  } catch (falha) {
    return erroDeBanco(falha, { P2025: restauranteAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  try {
    await getPrisma().restaurante.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, {
      P2025: restauranteAusente,
      P2003: { status: 409, mensagem: "Exclua os itens do cardápio antes de excluir o restaurante." },
    });
  }
}
