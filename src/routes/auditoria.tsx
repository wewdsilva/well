import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { auditoria, solicitacoes, colaborador, fmtDateTime } from "@/lib/mock-data";

export const Route = createFileRoute("/auditoria")({
  head: () => ({ meta: [{ title: "Auditoria — Férias.app" }] }),
  component: AuditoriaPage,
});

function AuditoriaPage() {
  const eventos = [...auditoria].sort((a, b) => b.data.localeCompare(a.data));

  return (
    <AppShell title="Auditoria" subtitle="Histórico completo das solicitações">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Registro de eventos
          </CardTitle>
          <CardDescription>
            Cada operação realizada sobre uma solicitação é registrada com usuário, ação, data e hora.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data / hora</TableHead>
                <TableHead>Solicitação</TableHead>
                <TableHead>Colaborador</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Detalhe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eventos.map((e) => {
                const s = solicitacoes.find((x) => x.id === e.solicitacaoId);
                const c = s ? colaborador(s.colaboradorId) : undefined;
                return (
                  <TableRow key={e.id}>
                    <TableCell className="text-sm">{fmtDateTime(e.data)}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{e.solicitacaoId}</TableCell>
                    <TableCell className="text-sm">{c?.nome ?? "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          e.acao === "Aprovação"
                            ? "border-success/40 bg-success/10 text-[oklch(0.42_0.13_155)]"
                            : e.acao === "Reprovação"
                              ? "border-destructive/40 bg-destructive/10 text-destructive"
                              : "border-primary/40 bg-primary/10 text-primary"
                        }
                      >
                        {e.acao}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{e.usuario}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.detalhe ?? "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
