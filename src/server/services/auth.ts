import "server-only";
import type { LoginInput } from "@/lib/schemas";
import { ApiError } from "@/server/http";

// Integre aqui o provedor de autenticação e a criação de sessão HttpOnly.
// A senha nunca deve ser registrada em logs, devolvida ou salva em texto puro.
export async function login(input: LoginInput): Promise<{ authenticated: boolean }> {
  void input;
  throw new ApiError(501, "AUTH_NOT_CONFIGURED", "O acesso com conta estará disponível em breve. Por enquanto, continue como convidado.");
}
