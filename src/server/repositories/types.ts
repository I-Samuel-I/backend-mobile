import type { MenuItem, Restaurant } from "@/lib/schemas";

// Implemente este contrato para conectar Prisma, Drizzle ou outro banco de dados.
export interface CatalogRepository {
  listRestaurants(): Promise<Restaurant[]>;
  findRestaurant(id: string): Promise<Restaurant | null>;
  listMenu(restaurantId: string): Promise<MenuItem[]>;
}
