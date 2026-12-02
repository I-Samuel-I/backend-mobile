import { erroDeBanco, lerDados } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { clienteSchema } from "@/lib/validacao";

export async function GET() {
  try {
    // findMany busca todos os clientes e asc deixa os ids do menor para o maior.
    const clientes = await getPrisma().cliente.findMany({ orderBy: { id: "asc" } });
    return Response.json(clientes);
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request) {
  // dados vem preenchido quando está tudo certo; resposta vem quando tem erro.
  const { dados, resposta } = await lerDados(request, clienteSchema);
  // Se a validação falhou, paro aqui antes de tentar cadastrar.
  if (resposta) return resposta;

  try {
    // create salva o cliente e o 201 avisa que o cadastro foi criado.
    const cliente = await getPrisma().cliente.create({ data: dados });
    return Response.json(cliente, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha, {
      // P2002 é o código do Prisma para um valor que não pode se repetir no banco.
      P2002: { status: 409, mensagem: "Já existe um cliente com esse e-mail." },
    });
  }
}
