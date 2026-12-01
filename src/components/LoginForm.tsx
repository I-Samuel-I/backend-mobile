"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi } from "@/lib/api-client";
import Icon from "./Icon";

export default function LoginForm() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await authApi.login({ email: String(form.get("email")), password: String(form.get("password")), remember: form.get("remember") === "on" });
      router.push("/home");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível entrar. Tente novamente.");
    } finally { setPending(false); }
  }

  return (
    <>
      <form className="login-card" onSubmit={submit}>
        <label className="form-field"><span>E-mail</span><span className="input-container"><Icon name="mail" size={18} /><input name="email" type="email" autoComplete="email" placeholder="seuemail@exemplo.com" required maxLength={254} /></span></label>
        <label className="form-field"><span>Senha</span><span className="input-container"><Icon name="lock" size={18} /><input name="password" type={visible ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" required maxLength={256} /><button type="button" className="password-toggle" aria-label={visible ? "Ocultar senha" : "Mostrar senha"} aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name="eye" size={18} /></button></span></label>
        <div className="login-options"><label className="remember"><input name="remember" type="checkbox" />Lembrar de mim</label><button type="button" className="text-button" onClick={() => setMessage("A recuperação de senha estará disponível em breve. Você pode continuar como convidado.")}>Esqueci minha senha</button></div>
        <button className="primary-button" type="submit" disabled={pending}>{pending ? "Entrando..." : "Entrar"}</button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>
      <div className="login-divider"><span />OU CONTINUE COM<span /></div>
      <Link href="/home" className="guest-button"><Icon name="bag" size={18} />Continuar como Convidado</Link>
      <aside className="guest-notice"><span className="info-icon" aria-hidden="true">i</span><div><h2>Modo Convidado</h2><p>Você poderá navegar pelos restaurantes e cardápios livremente, mas seus dados, endereços salvos e histórico de pedidos não ficarão gravados.</p></div></aside>
      <p className="signup">Não tem uma conta? <Link href="/register">Cadastre-se gratuitamente</Link></p>
    </>
  );
}
