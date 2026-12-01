"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Restaurant } from "@/lib/schemas";
import { normalize } from "@/lib/format";
import RestaurantCard from "./RestaurantCard";
import SearchField from "./SearchField";

const categories = [["🍕", "Pizzas"], ["🍔", "Burgers"], ["🍨", "Açaí"], ["🍰", "Doces"], ["🥤", "Bebidas"], ["🥪", "Lanches"]];

export default function HomeContent({ restaurants }: { restaurants: Restaurant[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const filtered = restaurants.filter((item) => (!category || item.category === category) && normalize(`${item.name} ${item.description}`).includes(normalize(query.trim())));

  return (
    <>
      <div className="home-top">
        <SearchField placeholder="Buscar restaurante, prato..." value={query} onChange={setQuery} />
        <section className="promo-banner" aria-label="Destaque do dia">
          <p className="eyebrow">DESTAQUE DO DIA</p>
          <h1>Grandes sabores,<br />perto de você!</h1>
          <p>Aproveite frete grátis em pedidos selecionados hoje.</p>
          <div className="between"><Link href="/restaurante" className="promo-button">Pedir agora</Link><Image src="/assets/pizza-banner.png" alt="Pizza artesanal" width={82} height={82} className="promo-pizza" /></div>
        </section>
      </div>
      <section className="categories-section" aria-labelledby="categories-title">
        <h2 id="categories-title">Categorias</h2>
        <div className="category-scroll">
          {categories.map(([icon, label]) => <button type="button" className={`category ${category === label ? "active" : ""}`} key={label} aria-pressed={category === label} onClick={() => setCategory(category === label ? "" : label)}><span aria-hidden="true">{icon}</span>{label}</button>)}
        </div>
      </section>
      <section className="section restaurant-list" aria-labelledby="restaurants-title">
        <div className="between"><h2 id="restaurants-title">Restaurantes próximos <span className="green status-dot" aria-label="Disponíveis">●</span></h2>{category && <button type="button" className="text-button" onClick={() => setCategory("")}>Ver todos</button>}</div>
        <div className="sr-only" role="status">{filtered.length} restaurantes encontrados</div>
        {filtered.map((restaurant) => <RestaurantCard key={restaurant.id} restaurant={restaurant} />)}
        {filtered.length === 0 && <div className="empty-state"><h3>Nenhum restaurante encontrado</h3><p>Tente outro nome ou categoria.</p><button type="button" className="text-button" onClick={() => { setQuery(""); setCategory(""); }}>Limpar filtros</button></div>}
      </section>
    </>
  );
}
