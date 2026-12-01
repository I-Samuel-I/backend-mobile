import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { enderecoSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ clienteId: string }> };
const clienteAusente = { status: 404, mensagem: "Cliente não encontrado." };

export async function GET(_request: Request, { params }: Contexto) {
  const id = lerId((await params).clienteId);
  if (id === null) return erro(400, "ID de cliente inválido.");

  try {
    const cadastro = await getPrisma().cliente.findUnique({
      where: { id },
      include: { enderecos: { orderBy: { id: "asc" } } },
    });
    if (!cadastro) return erro(clienteAusente.status, clienteAusente.mensagem);

    const { enderecos, ...cliente } = cadastro;
    return Response.json({ cliente, enderecos });
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request, { params }: Contexto) {
  const clienteId = lerId((await params).clienteId);
  if (clienteId === null) return erro(400, "ID de cliente inválido.");

  const { dados, resposta } = await lerDados(request, enderecoSchema);
  if (resposta) return resposta;

  try {
    const endereco = await getPrisma().endereco.create({ data: { ...dados, clienteId } });
    return Response.json(endereco, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha, { P2003: clienteAusente });
  }
}
