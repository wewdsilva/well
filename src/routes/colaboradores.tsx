import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  colaboradores,
  addColaborador,
  atualizarColaborador,
  calcularPeriodos,
  fmtDate,
  periodoAquisitivoAtual,
  saldoFerias,
  departamentos,
  cargosPorDepartamento,
  type Colaborador,
} from "@/lib/mock-data";

export const Route = createFileRoute("/colaboradores")({
  head: () => ({ meta: [{ title: "Colaboradores — Férias.app" }] }),
  component: ColaboradoresPage,
});

function ColaboradoresPage() {
  const [q, setQ] = useState("");
  const [lista, setLista] = useState<Colaborador[]>([...colaboradores]);
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = lista.filter((c) =>
    `${c.nome} ${c.email} ${c.departamento} ${c.cargo}`.toLowerCase().includes(q.toLowerCase()),
  );

  function handleAdd(colab: Omit<Colaborador, "id">) {
    const novo = addColaborador(colab);
    setLista((prev) => [...prev, novo]);
    setModalOpen(false);
  }

  return (
    <AppShell title="Colaboradores" subtitle="Cadastro e períodos aquisitivos">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Equipe</CardTitle>
            <CardDescription>{lista.filter((c) => c.ativo).length} ativos · {lista.length} no total</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Novo colaborador
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Cadastrar colaborador</DialogTitle>
                  <DialogDescription>Preencha os dados do novo colaborador para incluí-lo na equipe.</DialogDescription>
                </DialogHeader>
                <CadastroColaboradorForm onSubmit={handleAdd} onCancel={() => setModalOpen(false)} />
              </DialogContent>
            </Dialog>
            <div className="relative w-72 max-w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por nome, e-mail, área..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Admissão</TableHead>
                <TableHead>Período aquisitivo atual</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => {
                const atual = periodoAquisitivoAtual(c.admissao);
                const saldo = saldoFerias(c);
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <button className="group flex items-center gap-3 text-left">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-semibold">
                              {c.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                            </div>
                            <div>
                              <p className="font-medium group-hover:text-primary">{c.nome}</p>
                              <p className="text-xs text-muted-foreground">{c.email}</p>
                            </div>
                          </button>
                        </DialogTrigger>
                        <DetalheColaborador
                          colab={c}
                          onUpdate={(patch) => {
                            const atualizado = atualizarColaborador(c.id, patch);
                            if (atualizado) {
                              setLista((prev) => prev.map((x) => (x.id === c.id ? { ...atualizado } : x)));
                            }
                          }}
                        />

                      </Dialog>
                    </TableCell>
                    <TableCell className="text-sm">{c.cargo}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.departamento}</TableCell>
                    <TableCell className="text-sm">{fmtDate(c.admissao)}</TableCell>
                    <TableCell className="text-sm">
                      {atual ? `${atual.inicio.toLocaleDateString("pt-BR")} → ${atual.fim.toLocaleDateString("pt-BR")}` : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-semibold ${saldo > 0 ? "text-success" : "text-muted-foreground"}`}>
                        {saldo} dias
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {c.ativo ? (
                        <Badge variant="outline" className="border-success/40 bg-success/10 text-[oklch(0.42_0.13_155)]">Ativo</Badge>
                      ) : (
                        <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">Inativo</Badge>
                      )}
                    </TableCell>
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

function CadastroColaboradorForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (colab: Omit<Colaborador, "id">) => void;
  onCancel: () => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cargo, setCargo] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [admissao, setAdmissao] = useState("");
  const [ativo, setAtivo] = useState<"true" | "false">("true");

  const podeSalvar = nome.trim() && email.trim() && cargo.trim() && departamento && admissao;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!podeSalvar) return;
    onSubmit({
      nome: nome.trim(),
      email: email.trim(),
      cargo: cargo.trim(),
      departamento,
      admissao,
      ativo: ativo === "true",
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome completo</Label>
        <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: João Silva" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail corporativo</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="joao.silva@empresa.com.br" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="departamento">Departamento</Label>
          <Select
            value={departamento}
            onValueChange={(v) => {
              setDepartamento(v);
              setCargo("");
            }}
          >
            <SelectTrigger id="departamento">
              <SelectValue placeholder="Selecionar" />
            </SelectTrigger>
            <SelectContent>
              {departamentos.filter((d) => d.ativo).map((d) => (
                <SelectItem key={d.id} value={d.nome}>{d.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cargo">Cargo</Label>
          <Select value={cargo} onValueChange={setCargo} disabled={!departamento}>
            <SelectTrigger id="cargo">
              <SelectValue placeholder={departamento ? "Selecionar" : "Selecione um departamento"} />
            </SelectTrigger>
            <SelectContent>
              {cargosPorDepartamento(departamento).map((c) => (
                <SelectItem key={c.id} value={c.nome}>{c.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="admissao">Data de admissão</Label>
          <Input id="admissao" type="date" value={admissao} onChange={(e) => setAdmissao(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={ativo} onValueChange={(v) => setAtivo(v as "true" | "false")}>
            <SelectTrigger id="status">
              <SelectValue placeholder="Selecionar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Ativo</SelectItem>
              <SelectItem value="false">Inativo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!podeSalvar}>
          Salvar
        </Button>
      </div>
    </form>
  );
}

function DetalheColaborador({
  colab,
  onUpdate,
}: {
  colab: Colaborador;
  onUpdate: (patch: Partial<Omit<Colaborador, "id">>) => void;
}) {
  const anoAtual = new Date().getFullYear();
  const [inicioContagem, setInicioContagem] = useState<string>(colab.inicioContagem ?? colab.admissao);
  const [ajusteSaldo, setAjusteSaldo] = useState<string>(String(colab.ajusteSaldo ?? 0));

  // Pré-visualização: recalcula com os valores em edição
  const colabPreview: Colaborador = {
    ...colab,
    inicioContagem: inicioContagem || undefined,
    ajusteSaldo: Number(ajusteSaldo) || 0,
  };
  const periodos = calcularPeriodos(colabPreview.admissao, undefined, colabPreview.inicioContagem);
  const saldo = saldoFerias(colabPreview);

  function aplicarAnoVigente() {
    setInicioContagem(`${anoAtual}-01-01`);
  }
  function resetarParaAdmissao() {
    setInicioContagem(colab.admissao);
    setAjusteSaldo("0");
  }
  function salvar() {
    onUpdate({
      inicioContagem: inicioContagem && inicioContagem !== colab.admissao ? inicioContagem : undefined,
      ajusteSaldo: Number(ajusteSaldo) || 0,
    });
  }

  const alterado =
    (colab.inicioContagem ?? colab.admissao) !== inicioContagem ||
    (colab.ajusteSaldo ?? 0) !== (Number(ajusteSaldo) || 0);

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{colab.nome}</DialogTitle>
        <DialogDescription>
          {colab.cargo} · {colab.departamento} · admitido em {fmtDate(colab.admissao)}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Saldo disponível" value={`${saldo} dias`} accent="text-success" />
        <Stat label="Períodos completos" value={String(periodos.filter((p) => p.completo).length)} />
        <Stat
          label="Em risco"
          value={String(
            periodos.filter(
              (p) => p.completo && !p.vencido && p.concessivoFim.getTime() - Date.now() < 90 * 86400000,
            ).length,
          )}
          accent="text-warning"
        />
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
        <div>
          <h4 className="text-sm font-semibold">Ajustes da situação</h4>
          <p className="text-xs text-muted-foreground">
            Defina a partir de qual data o sistema deve contar os períodos aquisitivos. Útil para
            colaboradores antigos em que a contagem deve iniciar no ano vigente.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="inicio-contagem">Início da contagem</Label>
            <Input
              id="inicio-contagem"
              type="date"
              value={inicioContagem}
              onChange={(e) => setInicioContagem(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="button" size="sm" variant="outline" onClick={aplicarAnoVigente}>
                Contar a partir de {anoAtual}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={resetarParaAdmissao}>
                Usar data de admissão
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ajuste-saldo">Ajuste de saldo (dias)</Label>
            <Input
              id="ajuste-saldo"
              type="number"
              step={1}
              value={ajusteSaldo}
              onChange={(e) => setAjusteSaldo(e.target.value)}
              placeholder="0"
            />
            <p className="text-xs text-muted-foreground">
              Valor somado ao saldo calculado (use negativo para reduzir).
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" size="sm" disabled={!alterado} onClick={salvar}>
            Salvar ajustes
          </Button>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Períodos aquisitivos</h4>
        <div className="max-h-72 overflow-auto rounded-lg border border-border">
          <Table>
            <TableHeader className="sticky top-0 bg-card">
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Aquisitivo</TableHead>
                <TableHead>Concessivo</TableHead>
                <TableHead className="text-right">Situação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {periodos.map((p) => (
                <TableRow key={p.numero}>
                  <TableCell className="font-medium">{p.numero}</TableCell>
                  <TableCell className="text-sm">
                    {p.inicio.toLocaleDateString("pt-BR")} → {p.fim.toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {p.concessivoInicio.toLocaleDateString("pt-BR")} → {p.concessivoFim.toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-right">
                    {p.vencido ? (
                      <Badge variant="destructive">Vencido</Badge>
                    ) : p.completo ? (
                      <Badge variant="outline" className="border-success/40 bg-success/10 text-[oklch(0.42_0.13_155)]">Disponível</Badge>
                    ) : (
                      <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">Em curso</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DialogContent>
  );
}


function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${accent ?? ""}`}>{value}</p>
    </div>
  );
}
