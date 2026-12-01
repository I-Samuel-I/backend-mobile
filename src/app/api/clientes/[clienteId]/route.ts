import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoClienteSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ clienteId: string }> };
const clienteAusente = { status: 404, mensagem: "Cliente não encontrado." };

export async function PATCH(request: Request, { params }: Contexto) {
  const id = lerId((await params).clienteId);
  if (id === null) return erro(400, "ID de cliente inválido.");

  const { dados, resposta } = await lerDados(request, atualizacaoClienteSchema);
  if (resposta) return resposta;

  try {
    const cliente = await getPrisma().cliente.update({ where: { id }, data: dados });
    return Response.json(cliente);
  } catch (falha) {
    return erroDeBanco(falha, {
      P2025: clienteAusente,
      P2002: { status: 409, mensagem: "Já existe um cliente com esse e-mail." },
    });
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const id = lerId((await params).clienteId);
  if (id === null) return erro(400, "ID de cliente inválido.");

  try {
    await getPrisma().cliente.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, {
      P2025: clienteAusente,
      P2003: { status: 409, mensagem: "Exclua os endereços antes de excluir o cliente." },
    });
  }
}
