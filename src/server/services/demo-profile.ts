import "server-only";
import { profile } from "@/data/profile";
import { profileSchema } from "@/lib/schemas";

// Perfil fictício do projeto original. Nunca representa um usuário autenticado.
export function getDemoProfile() {
  return profileSchema.parse(profile);
}
