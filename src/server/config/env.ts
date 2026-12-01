import "server-only";
import { z } from "zod";

const optionalValue = z.preprocess((value) => value === "" ? undefined : value, z.string().optional());

const envSchema = z.object({
  DATA_SOURCE: z.enum(["mock", "database"]).default("mock"),
  DATABASE_URL: optionalValue,
}).superRefine((value, context) => {
  if (value.DATA_SOURCE === "database" && !value.DATABASE_URL) {
    context.addIssue({ code: "custom", path: ["DATABASE_URL"], message: "Defina DATABASE_URL para usar DATA_SOURCE=database." });
  }
});

export function getServerEnv() {
  const result = envSchema.safeParse({
    DATA_SOURCE: process.env.DATA_SOURCE,
    DATABASE_URL: process.env.DATABASE_URL,
  });
  if (!result.success) {
    throw new Error("Configuração de servidor inválida. Confira DATA_SOURCE e DATABASE_URL no .env.local.");
  }
  return result.data;
}
