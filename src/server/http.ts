import "server-only";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export function json<T>(data: T, status = 200) {
  return Response.json({ data }, { status, headers: { "Cache-Control": "no-store" } });
}

export function handleApiError(error: unknown) {
  let status = 500;
  let code = "INTERNAL_ERROR";
  let message = "Não foi possível concluir a solicitação.";
  if (error instanceof ApiError) {
    ({ status, code, message } = error);
  } else if (error instanceof ZodError) {
    status = 400;
    code = "VALIDATION_ERROR";
    message = error.issues[0]?.message ?? "Dados inválidos.";
  } else if (error instanceof SyntaxError) {
    status = 400;
    code = "INVALID_JSON";
    message = "Envie um JSON válido.";
  } else {
    // Não expõe mensagens internas, credenciais ou respostas do provedor ao cliente.
    console.error("Falha na API ComeAí:", error instanceof Error ? error.name : "UnknownError");
  }
  return Response.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}
