import type { ApiResponse, LoginInput } from "./schemas";

// Requisições do navegador sempre passam pelo backend do próprio Next.
export async function apiClient<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body: ApiResponse<T> = await response.json();
  if (!response.ok || "error" in body) {
    throw new Error("error" in body ? body.error.message : "Não foi possível concluir a solicitação.");
  }
  return body.data;
}

export const authApi = {
  login: (input: LoginInput) => apiClient<{ authenticated: boolean }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  }),
};
