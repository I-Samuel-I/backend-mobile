import type { ZodType } from "zod";
import { Prisma } from "@/generated/prisma/client";

export function erro(status: number, mensagem: string) {
  // Uso o mesmo formato de JSON para os erros dessas rotas.
  return Response.json({ erro: mensagem }, { status });
}

export function lerId(valor: string) {
  // Só aceito números inteiros positivos que caibam no Int do PostgreSQL.
  if (!/^[1-9]\d*$/.test(valor)) return null;
  const id = Number(valor);
  return id <= 2_147_483_647 ? id : null;
}

export async function lerDados<T>(request: Request, schema: ZodType<T>) {
  // Primeiro tento ler o JSON. Se estiver mal escrito, já devolvo o erro.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { resposta: erro(400, "Envie um corpo JSON válido.") };
  }

  // safeParse confere as regras do schema sem lançar uma exceção se os dados estiverem errados.
  const validacao = schema.safeParse(body);
  if (!validacao.success) {
    return {
      resposta: Response.json({
        erro: "Dados inválidos.",
        // Mostro qual campo deu problema e a mensagem da validação.
        detalhes: validacao.error.issues.map(({ path, message }) => ({
          campo: path.join("."),
          mensagem: message,
        })),
      }, { status: 400 }),
    };
  }

  // Quando dá certo, retorno dados. Quando dá errado, retorno resposta para a rota usar.
  return { dados: validacao.data };
}

export function erroDeBanco(falha: unknown, mensagens: Record<string, { status: number; mensagem: string }> = {}) {
  // A rota informa a mensagem de cada código do Prisma, como P2002 ou P2025.
  if (falha instanceof Prisma.PrismaClientKnownRequestError) {
    const resposta = mensagens[falha.code];
    if (resposta) return erro(resposta.status, resposta.mensagem);
  }

  // Se o erro não foi tratado acima, registro no terminal e devolvo uma mensagem geral.
  console.error(falha);
  return erro(500, "Não foi possível concluir a operação.");
}
