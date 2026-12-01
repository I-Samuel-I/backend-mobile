import type { ItemCardapio, Restaurante } from "@/generated/prisma/client";
import type { MenuItem, Restaurant } from "./schemas";
import { currency, normalize } from "./format";

// As mesmas chaves de imagem usadas em mobile/data/catalogo.js do colega.
const restaurantImages: Record<string, string> = {
  "pizzaria-do-ze": "/assets/restaurant-pizza.png",
  "burger-real": "/assets/restaurant-burger.png",
  "acai-do-vale": "/assets/restaurant-acai.png",
  "tacos-do-santiago": "/assets/restaurant-taco.png",
};
const itemImages: Record<string, string> = {
  calabresa: "/assets/pizzaria/calabresa.png",
  portuguesa: "/assets/pizzaria/portuguesa.png",
  "quatro-queijos": "/assets/pizzaria/quatro-queijos.png",
};

function categoryOf(restaurant: Restaurante) {
  const description = normalize(`${restaurant.nome} ${restaurant.descricao}`);
  if (description.includes("pizza")) return "Pizzas";
  if (/burger|hamburguer/.test(description)) return "Burgers";
  if (description.includes("acai")) return "Açaí";
  if (/doce|sobremesa/.test(description)) return "Doces";
  if (description.includes("bebida")) return "Bebidas";
  if (/taco|lanche/.test(description)) return "Lanches";
  return "Restaurantes";
}

// Adapta somente a apresentação: o banco mantém os campos e IDs do colega.
export function toRestaurant(restaurant: Restaurante): Restaurant {
  return {
    id: String(restaurant.id),
    name: restaurant.nome,
    description: restaurant.descricao,
    address: restaurant.endereco,
    open: restaurant.aberto,
    imageKey: restaurant.imagem ?? undefined,
    image: restaurantImages[restaurant.imagem ?? ""] ?? "/assets/comeai-logo.png",
    imageAlt: restaurant.nome,
    rating: restaurant.nota === null ? "" : String(restaurant.nota),
    reviews: restaurant.totalAvaliacoes === null ? "" : restaurant.totalAvaliacoes.toLocaleString("pt-BR"),
    deliveryTime: restaurant.entregaMinutos ?? "",
    deliveryFee: restaurant.taxaEntregaCentavos === 0 ? "Grátis" : currency(restaurant.taxaEntregaCentavos),
    freeDelivery: restaurant.taxaEntregaCentavos === 0,
    distance: restaurant.distancia ?? undefined,
    tag: restaurant.destaque ?? "",
    category: categoryOf(restaurant),
  };
}

export function toMenuItem(item: ItemCardapio): MenuItem {
  return {
    id: String(item.id),
    name: item.nome,
    description: item.descricao,
    category: item.categoria,
    price: currency(item.precoCentavos),
    priceInCents: item.precoCentavos,
    image: itemImages[item.imagem ?? ""] ?? "/assets/comeai-logo.png",
    available: item.disponivel,
  };
}
