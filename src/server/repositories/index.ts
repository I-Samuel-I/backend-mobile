import "server-only";
import { getServerEnv } from "@/server/config/env";
import { mockCatalogRepository } from "./mock";
import { prismaCatalogRepository } from "./prisma";
import type { CatalogRepository } from "./types";

export function getCatalogRepository(): CatalogRepository {
  const source = getServerEnv().DATA_SOURCE;
  if (source === "database") return prismaCatalogRepository;
  return mockCatalogRepository;
}
