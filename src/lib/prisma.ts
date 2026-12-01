import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Configure DATABASE_URL no backend.");
  }

  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

const cache = globalThis as typeof globalThis & { comeaiPrisma?: PrismaClient };

export function getPrisma() {
  cache.comeaiPrisma ??= createPrismaClient();
  return cache.comeaiPrisma;
}
