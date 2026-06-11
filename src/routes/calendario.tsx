import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  colaborador,
  colaboradores,
  feriasProximasVencimento,
  fmtDate,
  solicitacoes,
  HOJE,
} from "@/lib/mock-data";

export const Route = createFileRoute("/calendario")({
  head: () => ({ meta: [{ title: "Consulta gerencial — Férias.app" }] }),
  component: CalendarioPage,
});

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];

function CalendarioPage() {
  const [mesRef, setMesRef] = useState(new Date(HOJE.getFullYear(), HOJE.getMonth(), 1));
  const [depto, setDepto] = useState<string>("todos");
  const departamentos = Array.from(new Set(colaboradores.map((c) => c.departamento)));

  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada");
  const filtradas = aprovadas.filter((s) => {
    if (depto === "todos") return true;
    return colaborador(s.colaboradorId)?.departamento === depto;
  });

  const dias = useMemo(() => {
    const y = mesRef.getFullYear();
    const m = mesRef.getMonth();
    const primeiroDia = new Date(y, m, 1).getDay();
    const totalDias = new Date(y, m + 1, 0).getDate();
    const cells: ({ dia: number; data: Date } | null)[] = [];
    for (let i = 0; i < primeiroDia; i++) cells.push(null);
    for (let d = 1; d <= totalDias; d++) cells.push({ dia: d, data: new Date(y, m, d) });
    return cells;
  }, [mesRef]);

  function feriasNoDia(d: Date) {
    return filtradas.filter((s) => {
      const ini = new Date(s.inicio);
      const fim = new Date(s.fim);
      return d >= ini && d <= fim;
    });
  }

  const futuras = aprovadas
    .filter((s) => new Date(s.inicio) >= HOJE)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  const vencidas = colaboradores
    .filter((c) => c.ativo)
    .map((c) => {
      // períodos cujo concessivo já passou sem ter sido totalmente usado
      const usadas = solicitacoes
        .filter((s) => s.colaboradorId === c.id && s.status === "aprovada")
        .reduce((sum, s) => sum + s.dias, 0);
      return { c, perdidos: Math.max(0, 0) /* placeholder, mantemos lista simples */, usadas };
    });

  const proximasVencer = feriasProximasVencimento();
  const porDepto = departamentos.map((d) => ({
    depto: d,
    total: solicitacoes.filter((s) => s.status === "aprovada" && colaborador(s.colaboradorId)?.departamento === d).length,
  }));

  return (
    <AppShell title="Consulta gerencial" subtitle="Calendário e indicadores por área">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Calendário de férias</CardTitle>
              <CardDescription>Períodos aprovados, com filtro por departamento</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={depto} onValueChange={setDepto}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os depto.</SelectItem>
                  {departamentos.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={() => setMesRef(new Date(mesRef.getFullYear(), mesRef.getMonth() - 1, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-36 text-center text-sm font-medium">
                {MESES[mesRef.getMonth()]} {mesRef.getFullYear()}
              </div>
              <Button variant="outline" size="icon" onClick={() => setMesRef(new Date(mesRef.getFullYear(), mesRef.getMonth() + 1, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
              {DIAS.map((d, i) => (
                <div key={i} className="py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {dias.map((cell, idx) => {
                if (!cell) return <div key={idx} className="h-24 rounded-md bg-muted/30" />;
                const fer = feriasNoDia(cell.data);
                const isHoje = cell.data.toDateString() === HOJE.toDateString();
                return (
                  <div
                    key={idx}
                    className={`flex h-24 flex-col rounded-md border p-1.5 text-xs ${
                      isHoje ? "border-primary bg-primary/5" : "border-border bg-card"
                    }`}
                  >
                    <span className={`mb-1 font-medium ${isHoje ? "text-primary" : "text-foreground"}`}>{cell.dia}</span>
                    <div className="flex flex-col gap-1 overflow-hidden">
                      {fer.slice(0, 2).map((s) => {
                        const c = colaborador(s.colaboradorId)!;
                        return (
                          <span
                            key={s.id}
                            className="truncate rounded bg-primary/10 px-1 py-0.5 text-[10px] font-medium text-primary"
                            title={`${c.nome} (${c.departamento})`}
                          >
                            {c.nome.split(" ")[0]}
                          </span>
                        );
                      })}
                      {fer.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">+{fer.length - 2} mais</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Por departamento</CardTitle>
              <CardDescription>Total de férias aprovadas</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {porDepto.map((d) => (
                  <li key={d.depto} className="flex items-center justify-between text-sm">
                    <span>{d.depto}</span>
                    <Badge variant="outline">{d.total}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Concessivo em risco</CardTitle>
              <CardDescription>Vencem nos próximos 90 dias</CardDescription>
            </CardHeader>
            <CardContent>
              {proximasVencer.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {proximasVencer.map(({ colab, periodo }) => (
                    <li key={colab.id} className="flex justify-between">
                      <span>{colab.nome}</span>
                      <span className="text-warning-foreground">{periodo.concessivoFim.toLocaleDateString("pt-BR")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Férias futuras</CardTitle>
          <CardDescription>Aprovadas a partir de hoje</CardDescription>
        </CardHeader>
        <CardContent>
          {futuras.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem férias futuras.</p>
          ) : (
            <ul className="divide-y divide-border">
              {futuras.map((s) => {
                const c = colaborador(s.colaboradorId)!;
                return (
                  <li key={s.id} className="grid grid-cols-12 gap-3 py-3 text-sm">
                    <div className="col-span-4 font-medium">{c.nome}</div>
                    <div className="col-span-3 text-muted-foreground">{c.departamento}</div>
                    <div className="col-span-3">{fmtDate(s.inicio)} → {fmtDate(s.fim)}</div>
                    <div className="col-span-2 text-right text-muted-foreground">{s.dias} dias</div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
