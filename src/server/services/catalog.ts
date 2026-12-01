import "server-only";
import { normalize } from "@/lib/format";
import { getCatalogRepository } from "@/server/repositories";
import { ApiError } from "@/server/http";

export async function listRestaurants(filters: { q?: string; category?: string } = {}) {
  const restaurants = await getCatalogRepository().listRestaurants();
  const query = normalize(filters.q?.trim() ?? "");
  return restaurants.filter((restaurant) =>
    (!query || normalize(`${restaurant.name} ${restaurant.description}`).includes(query)) &&
    (!filters.category || normalize(restaurant.category) === normalize(filters.category)),
  );
}

export async function getRestaurant(id: string) {
  const restaurant = await getCatalogRepository().findRestaurant(id);
  if (!restaurant) throw new ApiError(404, "RESTAURANT_NOT_FOUND", "Restaurante não encontrado.");
  return restaurant;
}

export async function getRestaurantMenu(id: string) {
  await getRestaurant(id);
  return getCatalogRepository().listMenu(id);
}
