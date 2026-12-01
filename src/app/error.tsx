"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main-content" className="screen empty-state"><h1>Não foi possível carregar esta página.</h1><p>Tente novamente em instantes.</p><button type="button" className="primary-button" onClick={() => reset()}>Tentar novamente</button><Link href="/home" className="text-button">Voltar ao início</Link></main>;
}
