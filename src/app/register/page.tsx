import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Screen from "@/components/Screen";

export const metadata: Metadata = { title: "Cadastro" };

export default function RegisterPage() {
  return <Screen><Header title="Cadastro" back="/login" /><div className="empty-state"><h1>Seu lugar à mesa está chegando.</h1><p>O cadastro estará disponível em breve. Enquanto isso, explore os restaurantes e cardápios como convidado.</p><Link href="/home" className="primary-button">Continuar como Convidado</Link><Link href="/login" className="text-button">Voltar ao login</Link></div></Screen>;
}
