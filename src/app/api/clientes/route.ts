import { erroDeBanco, lerDados } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { clienteSchema } from "@/lib/validacao";

export async function GET() {
  try {
    const clientes = await getPrisma().cliente.findMany({ orderBy: { id: "asc" } });
    return Response.json(clientes);
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request) {
  const { dados, resposta } = await lerDados(request, clienteSchema);
  if (resposta) return resposta;

  try {
    const cliente = await getPrisma().cliente.create({ data: dados });
    return Response.json(cliente, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha, {
      P2002: { status: 409, mensagem: "Já existe um cliente com esse e-mail." },
    });
  }
}
