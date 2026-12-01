import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoEnderecoSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ clienteId: string; id: string }> };
const enderecoAusente = { status: 404, mensagem: "Endereço não encontrado neste cliente." };

export async function PATCH(request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const clienteId = lerId(dadosRota.clienteId);
  if (id === null || clienteId === null) return erro(400, "ID de cliente ou endereço inválido.");

  const { dados, resposta } = await lerDados(request, atualizacaoEnderecoSchema);
  if (resposta) return resposta;

  try {
    const endereco = await getPrisma().endereco.update({
      where: { id, clienteId },
      data: dados,
    });
    return Response.json(endereco);
  } catch (falha) {
    return erroDeBanco(falha, { P2025: enderecoAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const clienteId = lerId(dadosRota.clienteId);
  if (id === null || clienteId === null) return erro(400, "ID de cliente ou endereço inválido.");

  try {
    await getPrisma().endereco.delete({ where: { id, clienteId } });
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, { P2025: enderecoAusente });
  }
}
