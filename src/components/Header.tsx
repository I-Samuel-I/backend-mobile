import Link from "next/link";
import Icon from "./Icon";

export default function Header({ title, back = "/home", profile = false }: { title: string; back?: string; profile?: boolean }) {
  return (
    <header className="page-header">
      <Link href={back} className="icon-button" aria-label={back === "/home" ? "Voltar ao início" : "Voltar"}><Icon name="back" /></Link>
      <span className="header-title">{title}</span>
      {profile && <Link href="/perfil" className="icon-button" aria-label="Abrir perfil"><Icon name="user" /></Link>}
    </header>
  );
}
