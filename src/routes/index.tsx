import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Plane, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrar — Férias.app" },
      { name: "description", content: "Sistema de gestão de férias corporativas. Faça login para acessar o painel administrativo." },
    ],
  }),
  component: LoginPage,
});

const MAX_TENTATIVAS = 3;

function LoginPage() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("ana.ribeiro@empresa.com.br");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativas, setTentativas] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const bloqueado = tentativas >= MAX_TENTATIVAS;

  function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (bloqueado) return;
    setErro(null);
    setCarregando(true);
    setTimeout(() => {
      setCarregando(false);
      // Protótipo: aceita qualquer senha não vazia para o usuário demo.
      if (usuario && senha.length >= 4) {
        navigate({ to: "/dashboard" });
      } else {
        const novas = tentativas + 1;
        setTentativas(novas);
        setErro(
          novas >= MAX_TENTATIVAS
            ? "Conta bloqueada após 3 tentativas inválidas. Contate o administrador."
            : `Usuário ou senha inválidos. Tentativa ${novas} de ${MAX_TENTATIVAS}.`,
        );
      }
    }, 600);
  }

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2">
      {/* Painel ilustrativo */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-[oklch(0.35_0.18_270)] lg:flex lg:flex-col lg:justify-between lg:p-12 text-primary-foreground">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Plane className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">Férias.app</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Gestão de férias, simples e no controle.
          </h2>
          <p className="mt-4 text-base text-white/80">
            Períodos aquisitivos calculados automaticamente, solicitações aprovadas em um clique e
            visão completa do calendário do time.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { v: "120+", l: "Colaboradores" },
              { v: "98%", l: "Conformidade" },
              { v: "24/7", l: "Disponibilidade" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur">
                <p className="text-2xl font-semibold">{s.v}</p>
                <p className="text-xs text-white/70">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/60">© 2026 Férias.app · Protótipo de demonstração</p>

        {/* glow */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[oklch(0.6_0.2_320)]/30 blur-3xl" />
      </div>

      {/* Formulário */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Plane className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">Férias.app</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">Bem-vindo de volta</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acesse com seu usuário ou e-mail corporativo.
          </p>

          <form onSubmit={entrar} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="usuario">Usuário ou e-mail corporativo</Label>
              <Input
                id="usuario"
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="nome@empresa.com.br"
                disabled={bloqueado}
                autoComplete="username"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="senha">Senha</Label>
                <Link
                  to="/"
                  className="text-xs font-medium text-primary hover:underline"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("Enviaremos as instruções de recuperação para o e-mail informado.");
                  }}
                >
                  Esqueci minha senha
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="senha"
                  type={mostrarSenha ? "text" : "password"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  disabled={bloqueado}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-accent"
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="lembrar" />
              <Label htmlFor="lembrar" className="text-sm font-normal text-muted-foreground">
                Manter conectado neste dispositivo
              </Label>
            </div>

            {erro ? (
              <Alert variant="destructive">
                <AlertDescription>{erro}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" className="w-full" disabled={bloqueado || carregando}>
              {carregando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {bloqueado ? "Acesso bloqueado" : "Entrar"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Demo: use qualquer senha com 4+ caracteres.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
