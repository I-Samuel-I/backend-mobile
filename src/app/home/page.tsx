import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Screen from "@/components/Screen";
import Icon from "@/components/Icon";
import HomeContent from "@/components/HomeContent";
import { listRestaurants } from "@/server/services/catalog";

export const metadata: Metadata = { title: "Restaurantes próximos" };
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const restaurants = await listRestaurants();
  return <Screen><header className="home-header"><Link href="/" aria-label="ComeAí, boas-vindas"><Image src="/assets/comeai-logo.png" alt="" width={44} height={44} /></Link><div className="home-brand"><p>ComeAí</p><span className="muted">Patos - PB</span></div><Link href="/perfil" className="profile-link">Olá! <Icon name="user" /></Link></header><HomeContent restaurants={restaurants} /></Screen>;
}
