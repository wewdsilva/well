import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Clock, CheckCircle2, XCircle, AlertTriangle, CalendarRange, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  colaboradores,
  solicitacoes,
  feriasProximas,
  feriasProximasVencimento,
  colaborador,
  fmtDate,
  statusLabel,
} from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard — Férias.app" }],
  }),
  component: Dashboard,
});

function Dashboard() {
  const ativos = colaboradores.filter((c) => c.ativo).length;
  const pendentes = solicitacoes.filter((s) => s.status === "pendente").length;
  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada").length;
  const reprovadas = solicitacoes.filter((s) => s.status === "reprovada").length;
  const proximas = feriasProximas(30);
  const aVencer = feriasProximasVencimento();

  const cards = [
    { label: "Colaboradores ativos", value: ativos, icon: Users, accent: "text-primary" },
    { label: "Pendentes", value: pendentes, icon: Clock, accent: "text-warning" },
    { label: "Aprovadas", value: aprovadas, icon: CheckCircle2, accent: "text-success" },
    { label: "Reprovadas", value: reprovadas, icon: XCircle, accent: "text-destructive" },
    { label: "Próx. 30 dias", value: proximas.length, icon: CalendarRange, accent: "text-primary" },
    { label: "Próx. vencimento", value: aVencer.length, icon: AlertTriangle, accent: "text-warning" },
  ];

  return (
    <AppShell title="Dashboard" subtitle="Visão geral do seu time">
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cards.map((c) => (
            <Card key={c.label} className="border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {c.label}
                  </span>
                  <c.icon className={`h-4 w-4 ${c.accent}`} />
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight">{c.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Próximas férias */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Férias agendadas — próximos 30 dias</CardTitle>
                <CardDescription>Aprovadas e prontas para iniciar</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/calendario">
                  Ver calendário <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {proximas.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nenhuma férias agendada nos próximos 30 dias.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {proximas.map((s) => {
                    const c = colaborador(s.colaboradorId)!;
                    return (
                      <li key={s.id} className="flex items-center gap-4 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-semibold">
                          {c.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{c.nome}</p>
                          <p className="truncate text-xs text-muted-foreground">{c.departamento} · {c.cargo}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{fmtDate(s.inicio)} → {fmtDate(s.fim)}</p>
                          <p className="text-xs text-muted-foreground">{s.dias} dias</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Vencimentos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Próximas do vencimento
              </CardTitle>
              <CardDescription>Período concessivo termina em até 90 dias</CardDescription>
            </CardHeader>
            <CardContent>
              {aVencer.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nenhum período em risco.
                </p>
              ) : (
                <ul className="space-y-3">
                  {aVencer.map(({ colab, periodo }) => (
                    <li
                      key={colab.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-warning/30 bg-warning/5 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{colab.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          Vence em {periodo.concessivoFim.toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <Badge variant="outline" className="border-warning text-warning-foreground bg-warning/10">
                        Período {periodo.numero}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Últimas solicitações */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Últimas solicitações</CardTitle>
              <CardDescription>Movimentações recentes registradas pela equipe de DP</CardDescription>
            </div>
            <Button size="sm" asChild>
              <Link to="/solicitacoes">Nova solicitação</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {[...solicitacoes]
                .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
                .slice(0, 5)
                .map((s) => {
                  const c = colaborador(s.colaboradorId)!;
                  return (
                    <li key={s.id} className="grid grid-cols-12 gap-3 py-3 text-sm">
                      <div className="col-span-4 truncate font-medium">{c.nome}</div>
                      <div className="col-span-3 truncate text-muted-foreground">{c.departamento}</div>
                      <div className="col-span-3 text-muted-foreground">
                        {fmtDate(s.inicio)} → {fmtDate(s.fim)}
                      </div>
                      <div className="col-span-2 text-right">
                        <StatusBadge status={s.status} />
                      </div>
                    </li>
                  );
                })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export function StatusBadge({ status }: { status: "pendente" | "aprovada" | "reprovada" }) {
  const map = {
    pendente: "bg-warning/15 text-warning-foreground border-warning/40",
    aprovada: "bg-success/15 text-success-foreground border-success/40",
    reprovada: "bg-destructive/15 text-destructive border-destructive/40",
  } as const;
  const text = {
    pendente: "text-[oklch(0.45_0.13_75)]",
    aprovada: "text-[oklch(0.42_0.13_155)]",
    reprovada: "text-destructive",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${map[status]} ${text[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}
