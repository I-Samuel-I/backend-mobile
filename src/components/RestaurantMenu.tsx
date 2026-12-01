"use client";

import Image from "next/image";
import { useState } from "react";
import type { MenuItem, Restaurant } from "@/lib/schemas";
import { currency, normalize } from "@/lib/format";
import SearchField from "./SearchField";

const categories = ["Pizzas", "Bebidas", "Sobremesas", "Acompanhamentos", "Combos"];

export default function RestaurantMenu({ restaurant, menu }: { restaurant: Restaurant; menu: MenuItem[] }) {
  const [tab, setTab] = useState("Cardápio");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(menu[0]?.category ?? "Pizzas");
  // O mobile já exibe uma calabresa na sacola. Aqui a quantidade pode ser alterada.
  const [quantities, setQuantities] = useState<Record<string, number>>(menu[0] && menu[0].available !== false && restaurant.open !== false ? { [menu[0].id]: 1 } : {});
  const count = Object.values(quantities).reduce((total, value) => total + value, 0);
  const total = menu.reduce((sum, item) => sum + item.priceInCents * (quantities[item.id] ?? 0), 0);
  const filtered = menu.filter((item) => item.category === category && normalize(`${item.name} ${item.description}`).includes(normalize(query.trim())));
  const availableCategories = [...new Set([...categories, ...menu.map((item) => item.category)])];

  function changeQuantity(id: string, change: number) {
    if (change > 0 && (restaurant.open === false || menu.find((item) => item.id === id)?.available === false)) return;
    setQuantities((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + change) }));
  }

  return (
    <>
      <div className="restaurant-tabs" role="tablist" aria-label="Informações do restaurante">{["Cardápio", "Avaliações", "Sobre"].map((name) => <button key={name} id={`tab-${name}`} type="button" role="tab" aria-selected={tab === name} aria-controls="restaurant-panel" className={tab === name ? "selected" : ""} onClick={() => setTab(name)}>{name}</button>)}</div>
      <div id="restaurant-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "Cardápio" && <>
          <div className="menu-search"><SearchField placeholder="Buscar no cardápio..." value={query} onChange={setQuery} /></div>
          <div className="menu-categories">{availableCategories.map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={`pill ${category === name ? "active" : ""}`}>{name}</button>)}</div>
          <section className="section menu-list" aria-labelledby="menu-title">
            <div className="between"><h2 id="menu-title">{category === "Pizzas" ? "Pizzas tradicionais" : category}</h2><span className="muted" role="status">{filtered.length} {filtered.length === 1 ? "item" : "itens"}</span></div>
            {filtered.map((item) => <article className="menu-item" key={item.id}><div className="menu-item-body"><h3>{item.name}</h3><p className="muted">{item.description}</p><p className="menu-price">{item.price}</p>{item.available === false && <p className="muted">Indisponível</p>}</div><div className="menu-photo"><Image src={item.image} alt={item.name} fill sizes="110px" /><button type="button" className="add-button" aria-label={`Adicionar ${item.name}`} disabled={item.available === false || restaurant.open === false} onClick={() => changeQuantity(item.id, 1)}>+</button></div></article>)}
            {filtered.length === 0 && <div className="empty-state"><p>{query ? "Nenhum item encontrado para esta busca." : "Nenhum item disponível nesta categoria."}</p></div>}
          </section>
        </>}
        {tab === "Avaliações" && <section className="section info-panel"><h2>{restaurant.rating ? `★ ${restaurant.rating}` : "Sem avaliações"} {restaurant.reviews && <span className="muted">({restaurant.reviews} avaliações)</span>}</h2><p>As avaliações completas estarão disponíveis em breve.</p></section>}
        {tab === "Sobre" && <section className="section info-panel"><h2>{restaurant.name}</h2><p>{restaurant.description}</p>{restaurant.address && <p>{restaurant.address}</p>}{restaurant.deliveryTime && <p>Tempo de entrega: {restaurant.deliveryTime}</p>}<p>Entrega: {restaurant.deliveryFee}</p></section>}
      </div>
      <section className="bag-summary" aria-label="Sacola de demonstração">
        <div className="between"><h2>Sacola • {count} {count === 1 ? "item" : "itens"}</h2><strong aria-live="polite">{currency(total)}</strong></div>
        {menu.filter((item) => quantities[item.id] > 0).map((item) => <div key={item.id} className="bag-row"><span>{item.name}</span><div className="quantity-control"><button type="button" aria-label={`Remover uma ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><span aria-label={`Quantidade de ${item.name}`}>{quantities[item.id]}</span><button type="button" disabled={item.available === false || restaurant.open === false} aria-label={`Adicionar uma ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div></div>)}
        {count === 0 && <p>Adicione seus favoritos à sacola.</p>}
        <p className="bag-notice">Sacola de demonstração. Os pedidos estarão disponíveis em breve.</p>
      </section>
    </>
  );
}
