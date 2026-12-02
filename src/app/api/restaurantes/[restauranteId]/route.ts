import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoRestauranteSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string }> };
const restauranteAusente = { status: 404, mensagem: "Restaurante não encontrado." };

export async function PATCH(request: Request, { params }: Contexto) {
  // Leio o id da URL e rejeito valores que não servem como id no banco.
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  // Para atualizar, não preciso mandar todos os campos do restaurante.
  const { dados, resposta } = await lerDados(request, atualizacaoRestauranteSchema);
  if (resposta) return resposta;

  try {
    // O where indica qual restaurante vai receber os dados enviados.
    const restaurante = await getPrisma().restaurante.update({ where: { id }, data: dados });
    return Response.json(restaurante);
  } catch (falha) {
    // P2025 é o erro do Prisma quando não encontra o registro para atualizar.
    return erroDeBanco(falha, { P2025: restauranteAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  try {
    await getPrisma().restaurante.delete({ where: { id } });
    // Depois de excluir, devolvo só o status 204, sem JSON.
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, {
      P2025: restauranteAusente,
      // P2003 indica que ainda tem itens ligados ao restaurante no banco.
      P2003: { status: 409, mensagem: "Exclua os itens do cardápio antes de excluir o restaurante." },
    });
  }
}
