import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, Briefcase, Building2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { toast } from "sonner";
import {
  departamentos,
  cargos,
  colaboradores,
  addDepartamento,
  atualizarDepartamento,
  removerDepartamento,
  addCargo,
  atualizarCargo,
  removerCargo,
  type Departamento,
  type Cargo,
} from "@/lib/mock-data";

export const Route = createFileRoute("/cadastros")({
  head: () => ({ meta: [{ title: "Departamentos e cargos — Férias.app" }] }),
  component: CadastrosPage,
});

function CadastrosPage() {
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);

  return (
    <AppShell title="Departamentos e cargos" subtitle="Gerencie a estrutura organizacional">
      <Tabs defaultValue="departamentos" className="space-y-4">
        <TabsList>
          <TabsTrigger value="departamentos">
            <Building2 className="h-4 w-4 mr-2" />
            Departamentos
          </TabsTrigger>
          <TabsTrigger value="cargos">
            <Briefcase className="h-4 w-4 mr-2" />
            Cargos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="departamentos">
          <DepartamentosTab onChange={refresh} />
        </TabsContent>
        <TabsContent value="cargos">
          <CargosTab onChange={refresh} />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

// ───── Departamentos ─────

function DepartamentosTab({ onChange }: { onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [editando, setEditando] = useState<Departamento | null>(null);

  function abrirNovo() {
    setEditando(null);
    setOpen(true);
  }
  function abrirEdicao(d: Departamento) {
    setEditando(d);
    setOpen(true);
  }
  function salvar(payload: Omit<Departamento, "id">) {
    if (editando) {
      atualizarDepartamento(editando.id, payload);
      toast.success("Departamento atualizado");
    } else {
      addDepartamento(payload);
      toast.success("Departamento cadastrado");
    }
    setOpen(false);
    onChange();
  }
  function excluir(d: Departamento) {
    const r = removerDepartamento(d.id);
    if (!r.ok) {
      toast.error(r.motivo ?? "Não foi possível excluir");
      return;
    }
    toast.success("Departamento excluído");
    onChange();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Departamentos</CardTitle>
          <CardDescription>
            {departamentos.filter((d) => d.ativo).length} ativos · {departamentos.length} no total
          </CardDescription>
        </div>
        <Button size="sm" onClick={abrirNovo}>
          <Plus className="h-4 w-4 mr-1" />
          Novo departamento
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Cargos</TableHead>
              <TableHead className="text-right">Colaboradores</TableHead>
              <TableHead className="text-right">Status</TableHead>
              <TableHead className="w-[100px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departamentos.map((d) => {
              const qtdCargos = cargos.filter((c) => c.departamentoId === d.id).length;
              const qtdColab = colaboradores.filter((c) => c.departamento === d.nome).length;
              return (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.nome}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{d.descricao ?? "—"}</TableCell>
                  <TableCell className="text-right">{qtdCargos}</TableCell>
                  <TableCell className="text-right">{qtdColab}</TableCell>
                  <TableCell className="text-right">
                    {d.ativo ? (
                      <Badge variant="outline" className="border-success/40 bg-success/10 text-[oklch(0.42_0.13_155)]">Ativo</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => abrirEdicao(d)} aria-label="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => excluir(d)} aria-label="Excluir">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? "Editar departamento" : "Novo departamento"}</DialogTitle>
            <DialogDescription>Defina o nome e a descrição do departamento.</DialogDescription>
          </DialogHeader>
          <DepartamentoForm inicial={editando} onSalvar={salvar} onCancel={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function DepartamentoForm({
  inicial,
  onSalvar,
  onCancel,
}: {
  inicial: Departamento | null;
  onSalvar: (p: Omit<Departamento, "id">) => void;
  onCancel: () => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [ativo, setAtivo] = useState<"true" | "false">(inicial?.ativo === false ? "false" : "true");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    onSalvar({ nome: nome.trim(), descricao: descricao.trim() || undefined, ativo: ativo === "true" });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="d-nome">Nome</Label>
        <Input id="d-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Tecnologia" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="d-desc">Descrição</Label>
        <Input id="d-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Opcional" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="d-status">Status</Label>
        <Select value={ativo} onValueChange={(v) => setAtivo(v as "true" | "false")}>
          <SelectTrigger id="d-status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Ativo</SelectItem>
            <SelectItem value="false">Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={!nome.trim()}>Salvar</Button>
      </DialogFooter>
    </form>
  );
}

// ───── Cargos ─────

function CargosTab({ onChange }: { onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [editando, setEditando] = useState<Cargo | null>(null);
  const [filtroDep, setFiltroDep] = useState<string>("todos");

  const lista = useMemo(
    () => (filtroDep === "todos" ? cargos : cargos.filter((c) => c.departamentoId === filtroDep)),
    [filtroDep],
  );

  function abrirNovo() {
    setEditando(null);
    setOpen(true);
  }
  function abrirEdicao(c: Cargo) {
    setEditando(c);
    setOpen(true);
  }
  function salvar(payload: Omit<Cargo, "id">) {
    if (editando) {
      atualizarCargo(editando.id, payload);
      toast.success("Cargo atualizado");
    } else {
      addCargo(payload);
      toast.success("Cargo cadastrado");
    }
    setOpen(false);
    onChange();
  }
  function excluir(c: Cargo) {
    const r = removerCargo(c.id);
    if (!r.ok) {
      toast.error(r.motivo ?? "Não foi possível excluir");
      return;
    }
    toast.success("Cargo excluído");
    onChange();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Cargos</CardTitle>
          <CardDescription>{lista.length} cargo(s)</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filtroDep} onValueChange={setFiltroDep}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Filtrar por departamento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os departamentos</SelectItem>
              {departamentos.map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={abrirNovo}>
            <Plus className="h-4 w-4 mr-1" />
            Novo cargo
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cargo</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead className="text-right">Colaboradores</TableHead>
              <TableHead className="text-right">Status</TableHead>
              <TableHead className="w-[100px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lista.map((c) => {
              const dep = departamentos.find((d) => d.id === c.departamentoId);
              const qtdColab = colaboradores.filter((co) => co.cargo === c.nome).length;
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.nome}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{dep?.nome ?? "—"}</TableCell>
                  <TableCell className="text-right">{qtdColab}</TableCell>
                  <TableCell className="text-right">
                    {c.ativo ? (
                      <Badge variant="outline" className="border-success/40 bg-success/10 text-[oklch(0.42_0.13_155)]">Ativo</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => abrirEdicao(c)} aria-label="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => excluir(c)} aria-label="Excluir">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? "Editar cargo" : "Novo cargo"}</DialogTitle>
            <DialogDescription>Vincule o cargo a um departamento.</DialogDescription>
          </DialogHeader>
          <CargoForm inicial={editando} onSalvar={salvar} onCancel={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function CargoForm({
  inicial,
  onSalvar,
  onCancel,
}: {
  inicial: Cargo | null;
  onSalvar: (p: Omit<Cargo, "id">) => void;
  onCancel: () => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [departamentoId, setDepartamentoId] = useState(inicial?.departamentoId ?? "");
  const [ativo, setAtivo] = useState<"true" | "false">(inicial?.ativo === false ? "false" : "true");

  const podeSalvar = nome.trim() && departamentoId;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!podeSalvar) return;
    onSalvar({ nome: nome.trim(), departamentoId, ativo: ativo === "true" });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="c-nome">Nome do cargo</Label>
        <Input id="c-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Desenvolvedor Pleno" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="c-dep">Departamento</Label>
        <Select value={departamentoId} onValueChange={setDepartamentoId}>
          <SelectTrigger id="c-dep"><SelectValue placeholder="Selecionar" /></SelectTrigger>
          <SelectContent>
            {departamentos.filter((d) => d.ativo).map((d) => (
              <SelectItem key={d.id} value={d.id}>{d.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="c-status">Status</Label>
        <Select value={ativo} onValueChange={(v) => setAtivo(v as "true" | "false")}>
          <SelectTrigger id="c-status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Ativo</SelectItem>
            <SelectItem value="false">Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={!podeSalvar}>Salvar</Button>
      </DialogFooter>
    </form>
  );
}
