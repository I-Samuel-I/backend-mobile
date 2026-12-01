import Link from "next/link";

export default function NotFound() {
  return <main id="main-content" className="screen empty-state"><h1>Não encontramos esta página.</h1><p>Que tal procurar um sabor novo?</p><Link href="/home" className="primary-button">Ver restaurantes</Link></main>;
}
