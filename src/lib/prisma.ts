import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export function createPrismaClient() {
  // O endereço e os dados de acesso ao banco vêm da variável de ambiente.
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Configure DATABASE_URL no backend.");
  }

  // Esse adapter faz o Prisma se conectar ao PostgreSQL.
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

const cache = globalThis as typeof globalThis & { comeaiPrisma?: PrismaClient };

export function getPrisma() {
  // Crio o cliente só na primeira chamada e reaproveito nas próximas.
  cache.comeaiPrisma ??= createPrismaClient();
  return cache.comeaiPrisma;
}
