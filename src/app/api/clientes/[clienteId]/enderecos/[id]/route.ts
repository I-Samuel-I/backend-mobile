import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoEnderecoSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ clienteId: string; id: string }> };
const enderecoAusente = { status: 404, mensagem: "Endereço não encontrado neste cliente." };

export async function PATCH(request: Request, { params }: Contexto) {
  // Essa URL tem dois ids: o do cliente e o do endereço.
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const clienteId = lerId(dadosRota.clienteId);
  if (id === null || clienteId === null) return erro(400, "ID de cliente ou endereço inválido.");

  // Só continuo se os campos enviados para a alteração estiverem certos.
  const { dados, resposta } = await lerDados(request, atualizacaoEnderecoSchema);
  if (resposta) return resposta;

  try {
    // Uso os dois ids para não alterar o endereço de outro cliente.
    const endereco = await getPrisma().endereco.update({
      where: { id, clienteId },
      data: dados,
    });
    return Response.json(endereco);
  } catch (falha) {
    // Também cai aqui se o endereço existir, mas pertencer a outro cliente.
    return erroDeBanco(falha, { P2025: enderecoAusente });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const dadosRota = await params;
  const id = lerId(dadosRota.id);
  const clienteId = lerId(dadosRota.clienteId);
  if (id === null || clienteId === null) return erro(400, "ID de cliente ou endereço inválido.");

  try {
    // Na exclusão também confiro se o endereço pertence ao cliente da URL.
    await getPrisma().endereco.delete({ where: { id, clienteId } });
    // A exclusão deu certo, então devolvo 204 sem corpo na resposta.
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, { P2025: enderecoAusente });
  }
}
