import { redirect } from "next/navigation";
import { listRestaurants } from "@/server/services/catalog";

export const dynamic = "force-dynamic";

export default async function RestaurantPage() {
  const restaurants = await listRestaurants();
  const selected = restaurants.find((item) => (item.imageKey ?? item.id) === "pizzaria-do-ze") ?? restaurants[0];
  redirect(selected ? `/restaurante/${selected.id}` : "/home");
}
