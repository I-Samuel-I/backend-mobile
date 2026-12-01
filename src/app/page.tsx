import Image from "next/image";
import Link from "next/link";
import Screen from "@/components/Screen";

export default function WelcomePage() {
  return (
    <Screen className="welcome-screen">
      <div className="welcome-art" aria-hidden="true"><div className="upper-curve" /><div className="lower-curve" /><div className="bottom-shade" /></div>
      <div className="welcome-content">
        <Image src="/assets/LogoSemBG.png" width={174} height={100} alt="ComeAí" className="welcome-logo" priority />
        <div className="welcome-spacer" />
        <div className="welcome-introduction"><h1>Grandes sabores,<br />perto de você.</h1><p>Encontre restaurantes, explore cardápios e peça seus favoritos sem complicação com o ComeAí.</p><Link href="/login" className="welcome-button">Entrar no ComeAí</Link><p className="welcome-terms">Ao continuar, você concorda com os <strong>Termos de Uso</strong> e a <strong>Política de Privacidade</strong> do ComeAí.</p></div>
      </div>
    </Screen>
  );
}
