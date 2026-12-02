import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { atualizacaoClienteSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ clienteId: string }> };
const clienteAusente = { status: 404, mensagem: "Cliente não encontrado." };

export async function PATCH(request: Request, { params }: Contexto) {
  // O id vem da URL como texto, então confiro se é um número válido.
  const id = lerId((await params).clienteId);
  if (id === null) return erro(400, "ID de cliente inválido.");

  // No PATCH posso mandar só os campos que quero mudar.
  const { dados, resposta } = await lerDados(request, atualizacaoClienteSchema);
  if (resposta) return resposta;

  try {
    // where escolhe o cliente pelo id e data contém as alterações.
    const cliente = await getPrisma().cliente.update({ where: { id }, data: dados });
    return Response.json(cliente);
  } catch (falha) {
    return erroDeBanco(falha, {
      // P2025 significa que o Prisma não encontrou o registro para alterar.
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
    // 204 quer dizer que deu certo, mas não tem JSON para devolver.
    return new Response(null, { status: 204 });
  } catch (falha) {
    return erroDeBanco(falha, {
      P2025: clienteAusente,
      // P2003 acontece quando ainda existem endereços ligados a esse cliente.
      P2003: { status: 409, mensagem: "Exclua os endereços antes de excluir o cliente." },
    });
  }
}
