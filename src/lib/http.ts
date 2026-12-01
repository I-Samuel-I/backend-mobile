import type { ZodType } from "zod";
import { Prisma } from "@/generated/prisma/client";

export function erro(status: number, mensagem: string) {
  return Response.json({ erro: mensagem }, { status });
}

export function lerId(valor: string) {
  if (!/^[1-9]\d*$/.test(valor)) return null;
  const id = Number(valor);
  return id <= 2_147_483_647 ? id : null;
}

export async function lerDados<T>(request: Request, schema: ZodType<T>) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { resposta: erro(400, "Envie um corpo JSON válido.") };
  }

  const validacao = schema.safeParse(body);
  if (!validacao.success) {
    return {
      resposta: Response.json({
        erro: "Dados inválidos.",
        detalhes: validacao.error.issues.map(({ path, message }) => ({
          campo: path.join("."),
          mensagem: message,
        })),
      }, { status: 400 }),
    };
  }

  return { dados: validacao.data };
}

export function erroDeBanco(falha: unknown, mensagens: Record<string, { status: number; mensagem: string }> = {}) {
  if (falha instanceof Prisma.PrismaClientKnownRequestError) {
    const resposta = mensagens[falha.code];
    if (resposta) return erro(resposta.status, resposta.mensagem);
  }

  console.error(falha);
  return erro(500, "Não foi possível concluir a operação.");
}
