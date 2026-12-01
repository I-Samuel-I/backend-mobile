import Image from "next/image";
import type { Metadata } from "next";
import Screen from "@/components/Screen";
import Header from "@/components/Header";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return <Screen className="login-screen"><Header title="Login" back="/" /><div className="login-brand"><Image src="/assets/LogoSemBG.png" alt="ComeAí" width={180} height={104} priority /></div><div className="login-content"><h1>Entre na sua conta</h1><LoginForm /></div></Screen>;
}
