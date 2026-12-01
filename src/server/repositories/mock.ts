import "server-only";
import { restaurants } from "@/data/restaurants";
import { pizzariaMenu } from "@/data/pizzariaMenu";
import type { CatalogRepository } from "./types";

export const mockCatalogRepository: CatalogRepository = {
  async listRestaurants() { return restaurants; },
  async findRestaurant(id) { return restaurants.find((item) => item.id === id) ?? null; },
  async listMenu(id) { return id === "pizzaria-do-ze" ? pizzariaMenu : []; },
};
