"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Restaurant } from "@/lib/schemas";
import Icon from "./Icon";

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const [favorite, setFavorite] = useState(false);
  return (
    <article className="restaurant-card">
      <div className="restaurant-photo">
        <Link href={`/restaurante/${restaurant.id}`} aria-label={`Ver cardápio de ${restaurant.name}`}>
          <Image src={restaurant.image} alt={restaurant.imageAlt} fill sizes="(max-width: 600px) 100vw, 544px" className={restaurant.id === "burger-real" ? "burger-photo" : ""} />
        </Link>
        <span className={`open-badge ${restaurant.open === false ? "closed-badge" : ""}`}>● {restaurant.open === false ? "Fechado" : "Aberto"}</span>
        <button className={`favorite-button ${favorite ? "is-favorite" : ""}`} type="button" onClick={() => setFavorite(!favorite)} aria-pressed={favorite} aria-label={`${favorite ? "Remover" : "Adicionar"} ${restaurant.name} ${favorite ? "dos" : "aos"} favoritos`}><Icon name="heart" size={22} /></button>
        {restaurant.tag && <span className="restaurant-tag">{restaurant.tag}</span>}
      </div>
      <div className="restaurant-body">
        <div className="between"><h3><Link href={`/restaurante/${restaurant.id}`}>{restaurant.name}</Link></h3>{restaurant.rating && <span className="rating-badge">★ {restaurant.rating}</span>}</div>
        <p className="muted ellipsis">{restaurant.description}</p>
        <p className="restaurant-meta muted">{restaurant.deliveryTime && <span>{restaurant.deliveryTime}</span>}<span className={restaurant.freeDelivery ? "green" : ""}>{restaurant.deliveryTime ? "• " : ""}{restaurant.deliveryFee}</span>{(restaurant.distance || restaurant.id === "pizzaria-do-ze") && <span>• {restaurant.distance ?? "850 m"}</span>}</p>
      </div>
    </article>
  );
}
