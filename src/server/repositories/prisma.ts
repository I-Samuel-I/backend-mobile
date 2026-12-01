import "server-only";
import { getPrisma } from "@/lib/prisma";
import { lerId } from "@/lib/http";
import { toMenuItem, toRestaurant } from "@/lib/catalogo";
import type { CatalogRepository } from "./types";

export const prismaCatalogRepository: CatalogRepository = {
  async listRestaurants() {
    const restaurants = await getPrisma().restaurante.findMany({ orderBy: { id: "asc" } });
    return restaurants.map(toRestaurant);
  },
  async findRestaurant(value) {
    const id = lerId(value);
    if (id === null) return null;
    const restaurant = await getPrisma().restaurante.findUnique({ where: { id } });
    return restaurant ? toRestaurant(restaurant) : null;
  },
  async listMenu(value) {
    const restauranteId = lerId(value);
    if (restauranteId === null) return [];
    const items = await getPrisma().itemCardapio.findMany({ where: { restauranteId }, orderBy: { id: "asc" } });
    return items.map(toMenuItem);
  },
};
