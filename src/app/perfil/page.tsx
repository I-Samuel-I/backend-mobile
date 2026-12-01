import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Screen from "@/components/Screen";
import Icon from "@/components/Icon";
import { profileSections, profileShortcuts } from "@/data/profile";
import { getDemoProfile } from "@/server/services/demo-profile";

export const metadata: Metadata = { title: "Perfil" };

export default function ProfilePage() {
  const profile = getDemoProfile();
  return (
    <Screen className="profile-screen">
      <Header title="Perfil" />
      <div className="profile-content">
        <section className="profile-card" aria-label="Dados do perfil de demonstração"><div className="avatar-container"><Image src={profile.avatar} width={66} height={66} alt={`Foto de ${profile.name}`} className="profile-avatar" /><span className="camera-badge"><Icon name="camera" size={13} /></span></div><div className="profile-identity"><h1>{profile.name}</h1><p>{profile.phone}</p><p>{profile.email}</p></div></section>
        <section className="profile-section" aria-labelledby="shortcuts-title"><h2 className="section-label" id="shortcuts-title">ATALHOS RÁPIDOS</h2><div className="profile-shortcuts">{profileShortcuts.map((shortcut) => <div key={shortcut.id} className="profile-shortcut"><span className="shortcut-icon" style={{ backgroundColor: shortcut.backgroundColor, color: shortcut.color }}><Icon name={shortcut.icon} size={21} /></span><h3>{shortcut.label}</h3><p className={shortcut.id !== "balance" ? "green" : ""}>{shortcut.value}</p></div>)}</div></section>
        {profileSections.map((section) => <section key={section.id} className="profile-section" aria-labelledby={`section-${section.id}`}><h2 className="section-label" id={`section-${section.id}`}>{section.title}</h2><div className="profile-menu">{section.items.map((item) => <div key={item.id} className="profile-menu-row"><span className="profile-menu-icon"><Icon name={item.icon} size={19} /></span><div className="profile-menu-body"><div className="profile-menu-heading"><h3>{item.title}</h3>{"badge" in item && <span className="profile-badge">{item.badge}</span>}</div><p>{item.description}</p></div><Icon name="chevron" size={13} /></div>)}</div></section>)}
        <Link href="/login" replace className="logout-button"><Icon name="logout" size={18} />Sair da Conta</Link>
        <p className="demo-caption">Perfil de demonstração</p>
      </div>
    </Screen>
  );
}
