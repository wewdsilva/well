import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, CalendarPlus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import {
  ADMIN_USER,
  colaboradores,
  colaborador,
  diffDias,
  fmtDate,
  fmtDateTime,
  periodoAquisitivoAtual,
  saldoFerias,
  solicitacoes,
  type Solicitacao,
  type StatusSolicitacao,
} from "@/lib/mock-data";
import { StatusBadge } from "./dashboard";

export const Route = createFileRoute("/solicitacoes")({
  head: () => ({ meta: [{ title: "Solicitações de férias — Férias.app" }] }),
  component: SolicitacoesPage,
});

function SolicitacoesPage() {
  const [, force] = useState(0);
  const [filtro, setFiltro] = useState<"todas" | StatusSolicitacao>("todas");
  const refresh = () => force((n) => n + 1);

  const lista = useMemo(() => {
    return [...solicitacoes]
      .filter((s) => (filtro === "todas" ? true : s.status === filtro))
      .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
  }, [filtro]);

  function decidir(s: Solicitacao, novo: StatusSolicitacao) {
    s.status = novo;
    s.decididaPor = ADMIN_USER.nome;
    s.decididaEm = new Date().toISOString();
    toast.success(`Solicitação ${novo === "aprovada" ? "aprovada" : "reprovada"}.`);
    refresh();
  }

  return (
    <AppShell
      title="Solicitações de férias"
      subtitle="Crie, aprove e acompanhe pedidos do time"
      actions={
        <NovaSolicitacaoDialog onCriada={refresh}>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Nova solicitação
          </Button>
        </NovaSolicitacaoDialog>
      }
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Pedidos</CardTitle>
            <CardDescription>Registros realizados pelo DP em nome dos colaboradores</CardDescription>
          </div>
          <Tabs value={filtro} onValueChange={(v) => setFiltro(v as typeof filtro)}>
            <TabsList>
              <TabsTrigger value="todas">Todas</TabsTrigger>
              <TabsTrigger value="pendente">Pendentes</TabsTrigger>
              <TabsTrigger value="aprovada">Aprovadas</TabsTrigger>
              <TabsTrigger value="reprovada">Reprovadas</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Dias</TableHead>
                <TableHead>Registrada por</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((s) => {
                const c = colaborador(s.colaboradorId)!;
                return (
                  <TableRow key={s.id}>
                    <TableCell>
                      <p className="font-medium">{c.nome}</p>
                      <p className="text-xs text-muted-foreground">{c.departamento}</p>
                    </TableCell>
                    <TableCell className="text-sm">{fmtDate(s.inicio)} → {fmtDate(s.fim)}</TableCell>
                    <TableCell className="text-sm">{s.dias}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {s.criadaPor}
                      <br />
                      <span className="text-xs">{fmtDateTime(s.criadaEm)}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {s.status === "pendente" ? (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => decidir(s, "reprovada")}>
                            Reprovar
                          </Button>
                          <Button size="sm" onClick={() => decidir(s, "aprovada")}>
                            Aprovar
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {s.decididaPor} · {s.decididaEm ? fmtDateTime(s.decididaEm) : ""}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {lista.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                    Nenhuma solicitação encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}

function NovaSolicitacaoDialog({
  children,
  onCriada,
}: {
  children: React.ReactNode;
  onCriada: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [colabId, setColabId] = useState<string>("");
  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const colab = colabId ? colaborador(colabId) : undefined;
  const saldo = colab ? saldoFerias(colab) : 0;
  const atual = colab ? periodoAquisitivoAtual(colab.admissao) : undefined;
  const dias = inicio && fim ? diffDias(inicio, fim) : 0;

  function reset() {
    setColabId("");
    setInicio("");
    setFim("");
    setObs("");
    setErro(null);
  }

  function salvar() {
    setErro(null);
    if (!colab) return setErro("Selecione um colaborador.");
    if (!inicio || !fim) return setErro("Informe o período de férias.");
    if (new Date(fim) < new Date(inicio)) return setErro("A data final deve ser posterior à inicial.");
    if (dias > saldo) return setErro(`Saldo insuficiente: o colaborador possui apenas ${saldo} dias disponíveis.`);

    // Sobreposição com aprovadas
    const sobrepoe = solicitacoes.some(
      (s) =>
        s.colaboradorId === colab.id &&
        s.status === "aprovada" &&
        new Date(s.inicio) <= new Date(fim) &&
        new Date(s.fim) >= new Date(inicio),
    );
    if (sobrepoe) return setErro("Existe um período já aprovado que se sobrepõe ao informado.");

    solicitacoes.push({
      id: `s${Date.now()}`,
      colaboradorId: colab.id,
      inicio,
      fim,
      dias,
      status: "pendente",
      observacoes: obs || undefined,
      criadaPor: ADMIN_USER.nome,
      criadaEm: new Date().toISOString(),
    });
    toast.success("Solicitação registrada com sucesso.");
    setOpen(false);
    reset();
    onCriada();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-primary" />
            Nova solicitação de férias
          </DialogTitle>
          <DialogDescription>
            Registrada como Administrador em nome do colaborador selecionado.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Colaborador</Label>
            <Select value={colabId} onValueChange={setColabId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecionar colaborador..." />
              </SelectTrigger>
              <SelectContent>
                {colaboradores.filter((c) => c.ativo).map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome} · {c.departamento}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {colab && (
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Saldo</p>
                <p className={`mt-0.5 font-semibold ${saldo > 0 ? "text-success" : "text-destructive"}`}>{saldo} dias</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Aquisitivo atual</p>
                <p className="mt-0.5 font-medium">
                  {atual ? `${atual.inicio.toLocaleDateString("pt-BR")} → ${atual.fim.toLocaleDateString("pt-BR")}` : "—"}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="ini">Início</Label>
              <Input id="ini" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fim">Fim</Label>
              <Input id="fim" type="date" value={fim} onChange={(e) => setFim(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="total-dias">Total de dias</Label>
              <Input
                id="total-dias"
                readOnly
                value={dias > 0 ? `${dias} dias` : "—"}
                className="bg-muted font-semibold text-center"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="obs">Observações</Label>
            <Textarea id="obs" rows={3} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional" />
          </div>

          {erro && (
            <Alert variant="destructive">
              <AlertDescription>{erro}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={salvar}>Salvar solicitação</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
