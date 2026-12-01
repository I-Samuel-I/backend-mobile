import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Screen from "@/components/Screen";
import RestaurantMenu from "@/components/RestaurantMenu";
import { getRestaurant, getRestaurantMenu } from "@/server/services/catalog";
import { ApiError } from "@/server/http";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cardápio do restaurante" };

export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let restaurant;
  try {
    restaurant = await getRestaurant(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const menu = await getRestaurantMenu(id);
  const isPizza = id === "pizzaria-do-ze" || restaurant.imageKey === "pizzaria-do-ze";
  return (
    <Screen>
      <Header title="Cardápio do restaurante" profile />
      <div className="restaurant-cover"><Image src={isPizza ? "/assets/pizzaria/capa.png" : restaurant.image} alt={isPizza ? "Pizza no forno a lenha" : restaurant.imageAlt} fill sizes="(max-width: 600px) 100vw, 600px" priority /></div>
      <section className="restaurant-info"><div className="between"><span className="restaurant-identity">{isPizza ? "🍕 ZÉ" : restaurant.name.charAt(0)}</span><span className={`open-badge ${restaurant.open === false ? "closed-badge" : ""}`}>● {restaurant.open === false ? "Fechado" : "Aberto"}</span></div><h1>{restaurant.name}</h1><p className="muted">{restaurant.description}</p><div className="restaurant-facts">{restaurant.rating && <span className="rating">★ {restaurant.rating}{restaurant.reviews ? ` (${restaurant.reviews})` : ""}</span>}{restaurant.deliveryTime && <span>{restaurant.deliveryTime}</span>}<span>Entrega {restaurant.deliveryFee}</span></div>{(restaurant.address || id === "pizzaria-do-ze") && <p className="muted">{restaurant.address ?? "Rua das Pizzas, 726 • Centro, Patos - PB"}</p>}</section>
      <RestaurantMenu key={id} restaurant={restaurant} menu={menu} />
    </Screen>
  );
}
