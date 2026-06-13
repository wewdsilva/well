import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Shield, ShieldCheck, User as UserIcon, Pencil, Check, X, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  usuarios as usuariosSeed,
  addUsuario,
  atualizarUsuario,
  removerUsuario,
  PERFIS,
  PERMISSOES,
  PERMISSOES_POR_PERFIL,
  type Perfil,
  type Usuario,
  fmtDateTime,
} from "@/lib/mock-data";

export const Route = createFileRoute("/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuários e perfis — Férias.app" },
      { name: "description", content: "Gestão de usuários do sistema, perfis e permissões de acesso." },
    ],
  }),
  component: UsuariosPage,
});

const perfilIcon: Record<Perfil, typeof Shield> = {
  Administrador: ShieldCheck,
  Analista: Shield,
  Colaborador: UserIcon,
};

const perfilVariant: Record<Perfil, "default" | "secondary" | "outline"> = {
  Administrador: "default",
  Analista: "secondary",
  Colaborador: "outline",
};

function UsuariosPage() {
  const [lista, setLista] = useState<Usuario[]>(() => [...usuariosSeed]);
  const [busca, setBusca] = useState("");
  const [filtroPerfil, setFiltroPerfil] = useState<Perfil | "todos">("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return lista.filter((u) => {
      const matchBusca = !q || u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchPerfil = filtroPerfil === "todos" || u.perfil === filtroPerfil;
      return matchBusca && matchPerfil;
    });
  }, [lista, busca, filtroPerfil]);

  const contagem = useMemo(() => {
    return PERFIS.reduce(
      (acc, p) => ({ ...acc, [p]: lista.filter((u) => u.perfil === p && u.ativo).length }),
      {} as Record<Perfil, number>,
    );
  }, [lista]);

  function abrirNovo() {
    setEditando(null);
    setModalOpen(true);
  }

  function abrirEdicao(u: Usuario) {
    setEditando(u);
    setModalOpen(true);
  }

  function salvar(payload: Omit<Usuario, "id">) {
    if (editando) {
      atualizarUsuario(editando.id, payload);
      setLista((prev) => prev.map((x) => (x.id === editando.id ? { ...x, ...payload } : x)));
      toast.success("Usuário atualizado.");
    } else {
      const novo = addUsuario(payload);
      setLista((prev) => [...prev, novo]);
      toast.success("Usuário cadastrado.");
    }
    setModalOpen(false);
  }

  function toggleAtivo(u: Usuario) {
    atualizarUsuario(u.id, { ativo: !u.ativo });
    setLista((prev) => prev.map((x) => (x.id === u.id ? { ...x, ativo: !x.ativo } : x)));
    toast.success(u.ativo ? "Acesso suspenso." : "Acesso reativado.");
  }

  function excluir(u: Usuario) {
    if (!confirm(`Remover acesso de ${u.nome}?`)) return;
    removerUsuario(u.id);
    setLista((prev) => prev.filter((x) => x.id !== u.id));
    toast.success("Usuário removido.");
  }

  return (
    <AppShell
      title="Usuários e perfis"
      subtitle="Defina quem acessa o sistema e o nível de permissão de cada perfil."
      actions={
        <Button size="sm" onClick={abrirNovo}>
          <Plus className="mr-1 h-4 w-4" /> Novo usuário
        </Button>
      }
    >
      <Tabs defaultValue="usuarios" className="space-y-6">
        <TabsList>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="perfis">Perfis e permissões</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {PERFIS.map((p) => {
              const Icon = perfilIcon[p];
              return (
                <Card key={p}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{p}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-semibold">{contagem[p] ?? 0}</p>
                    <p className="text-xs text-muted-foreground">usuários ativos</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Lista de usuários</CardTitle>
                <CardDescription>{filtrados.length} de {lista.length} usuários</CardDescription>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar nome ou e-mail"
                    className="w-full pl-8 sm:w-64"
                  />
                </div>
                <Select value={filtroPerfil} onValueChange={(v) => setFiltroPerfil(v as Perfil | "todos")}>
                  <SelectTrigger className="w-full sm:w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os perfis</SelectItem>
                    {PERFIS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Perfil</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Último acesso</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtrados.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{u.nome}</span>
                            <span className="text-xs text-muted-foreground">{u.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={perfilVariant[u.perfil]}>{u.perfil}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch checked={u.ativo} onCheckedChange={() => toggleAtivo(u)} />
                            <span className="text-xs text-muted-foreground">
                              {u.ativo ? "Ativo" : "Suspenso"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {u.ultimoAcesso ? fmtDateTime(u.ultimoAcesso) : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="ghost" onClick={() => abrirEdicao(u)}>
                            <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => excluir(u)}>
                            <X className="mr-1 h-3.5 w-3.5" /> Remover
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filtrados.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                          Nenhum usuário encontrado.
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="perfis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Matriz de permissões</CardTitle>
              <CardDescription>
                Visão consolidada das permissões padrão de cada perfil. As permissões aplicam-se
                automaticamente conforme o perfil atribuído ao usuário.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[260px]">Permissão</TableHead>
                      <TableHead>Módulo</TableHead>
                      {PERFIS.map((p) => (
                        <TableHead key={p} className="text-center">{p}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PERMISSOES.map((perm) => (
                      <TableRow key={perm.chave}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{perm.descricao}</span>
                            <span className="text-xs text-muted-foreground">{perm.chave}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{perm.modulo}</TableCell>
                        {PERFIS.map((p) => (
                          <TableCell key={p} className="text-center">
                            {PERMISSOES_POR_PERFIL[p].includes(perm.chave) ? (
                              <Check className="mx-auto h-4 w-4 text-primary" />
                            ) : (
                              <X className="mx-auto h-4 w-4 text-muted-foreground/40" />
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            {PERFIS.map((p) => {
              const Icon = perfilIcon[p];
              const perms = PERMISSOES_POR_PERFIL[p];
              return (
                <Card key={p}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-primary" />
                      <CardTitle className="text-base">{p}</CardTitle>
                    </div>
                    <CardDescription>{perms.length} permissões</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5 text-sm">
                      {perms.map((chave) => {
                        const perm = PERMISSOES.find((x) => x.chave === chave);
                        return (
                          <li key={chave} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                            <span>{perm?.descricao ?? chave}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar usuário" : "Novo usuário"}</DialogTitle>
            <DialogDescription>
              {editando
                ? "Atualize os dados de acesso e o perfil atribuído."
                : "Conceda acesso ao sistema definindo perfil e status."}
            </DialogDescription>
          </DialogHeader>
          <UsuarioForm
            inicial={editando}
            onCancelar={() => setModalOpen(false)}
            onSalvar={salvar}
          />
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function UsuarioForm({
  inicial,
  onCancelar,
  onSalvar,
}: {
  inicial: Usuario | null;
  onCancelar: () => void;
  onSalvar: (u: Omit<Usuario, "id">) => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [email, setEmail] = useState(inicial?.email ?? "");
  const [senha, setSenha] = useState(inicial?.senha ?? "");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [perfil, setPerfil] = useState<Perfil>(inicial?.perfil ?? "Colaborador");
  const [ativo, setAtivo] = useState(inicial?.ativo ?? true);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) {
      toast.error("Informe nome e e-mail.");
      return;
    }
    onSalvar({
      nome: nome.trim(),
      email: email.trim(),
      senha: senha || undefined,
      perfil,
      ativo,
      ultimoAcesso: inicial?.ultimoAcesso,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome completo</Label>
        <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail corporativo</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="senha">Senha provisória</Label>
        <div className="relative">
          <Input
            id="senha"
            type={mostrarSenha ? "text" : "password"}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder={inicial ? "Deixe em branco para manter a atual" : "Digite uma senha provisória"}
          />
          <button
            type="button"
            onClick={() => setMostrarSenha((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            tabIndex={-1}
          >
            {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          {inicial
            ? "Preencha apenas se desejar redefinir a senha atual."
            : "O usuário poderá alterar essa senha no primeiro acesso."}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="perfil">Perfil de acesso</Label>
        <Select value={perfil} onValueChange={(v) => setPerfil(v as Perfil)}>
          <SelectTrigger id="perfil">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERFIS.map((p) => (
              <SelectItem key={p} value={p}>
                <div className="flex flex-col">
                  <span>{p}</span>
                  <span className="text-xs text-muted-foreground">
                    {PERMISSOES_POR_PERFIL[p].length} permissões
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <div>
          <p className="text-sm font-medium">Acesso ativo</p>
          <p className="text-xs text-muted-foreground">
            Usuários inativos não conseguem efetuar login.
          </p>
        </div>
        <Switch checked={ativo} onCheckedChange={setAtivo} />
      </div>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit">{inicial ? "Salvar alterações" : "Cadastrar"}</Button>
      </DialogFooter>
    </form>
  );
}
