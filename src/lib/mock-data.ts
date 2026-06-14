// Mock data + helpers para o protótipo do Sistema de Gestão de Férias.
// Sem persistência — tudo vive em memória durante a sessão.

export type Colaborador = {
  id: string;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  admissao: string; // ISO yyyy-mm-dd
  ativo: boolean;
  /** Data alternativa a partir da qual o cálculo de períodos aquisitivos deve iniciar. */
  inicioContagem?: string; // ISO yyyy-mm-dd
  /** Ajuste manual aplicado ao saldo de dias (positivo soma, negativo subtrai). */
  ajusteSaldo?: number;
};

export type StatusSolicitacao = "pendente" | "aprovada" | "reprovada";

export type Solicitacao = {
  id: string;
  colaboradorId: string;
  inicio: string; // ISO
  fim: string; // ISO
  dias: number;
  observacoes?: string;
  status: StatusSolicitacao;
  criadaPor: string;
  criadaEm: string; // ISO datetime
  decididaPor?: string;
  decididaEm?: string;
};

export type AuditoriaEvento = {
  id: string;
  solicitacaoId: string;
  usuario: string;
  acao: string;
  detalhe?: string;
  data: string; // ISO datetime
};

export const ADMIN_USER = {
  nome: "Ana Ribeiro",
  email: "ana.ribeiro@empresa.com.br",
  perfil: "Administrador",
};

// ───────────────────────── Departamentos & Cargos ─────────────────────────

export type Departamento = {
  id: string;
  nome: string;
  descricao?: string;
  ativo: boolean;
};

export type Cargo = {
  id: string;
  nome: string;
  departamentoId: string;
  descricao?: string;
  ativo: boolean;
};

export const departamentos: Departamento[] = [
  { id: "d1", nome: "Tecnologia", descricao: "Engenharia, infraestrutura e dados", ativo: true },
  { id: "d2", nome: "Marketing", descricao: "Branding, performance e conteúdo", ativo: true },
  { id: "d3", nome: "Financeiro", descricao: "Contas, controladoria e contabilidade", ativo: true },
  { id: "d4", nome: "Produto", descricao: "Gestão e design de produto", ativo: true },
  { id: "d5", nome: "RH", descricao: "Pessoas, cultura e DP", ativo: true },
  { id: "d6", nome: "Comercial", descricao: "Vendas e parcerias", ativo: true },
  { id: "d7", nome: "Operações", descricao: "Processos e suporte operacional", ativo: true },
  { id: "d8", nome: "Jurídico", descricao: "Contratos e compliance", ativo: true },
];

export const cargos: Cargo[] = [
  { id: "cg1", nome: "Desenvolvedor Sênior", departamentoId: "d1", ativo: true },
  { id: "cg2", nome: "DevOps", departamentoId: "d1", ativo: true },
  { id: "cg3", nome: "Analista de Marketing", departamentoId: "d2", ativo: true },
  { id: "cg4", nome: "Gerente Financeiro", departamentoId: "d3", ativo: true },
  { id: "cg5", nome: "Analista Contábil", departamentoId: "d3", ativo: true },
  { id: "cg6", nome: "Designer UX", departamentoId: "d4", ativo: true },
  { id: "cg7", nome: "Product Manager", departamentoId: "d4", ativo: true },
  { id: "cg8", nome: "Analista de RH", departamentoId: "d5", ativo: true },
];

export function addDepartamento(d: Omit<Departamento, "id">): Departamento {
  const novo: Departamento = { ...d, id: `d${Date.now()}` };
  departamentos.push(novo);
  return novo;
}
export function atualizarDepartamento(id: string, patch: Partial<Omit<Departamento, "id">>) {
  const d = departamentos.find((x) => x.id === id);
  if (d) Object.assign(d, patch);
  return d;
}
export function removerDepartamento(id: string): { ok: boolean; motivo?: string } {
  const usado = cargos.some((c) => c.departamentoId === id);
  if (usado) return { ok: false, motivo: "Existem cargos vinculados a este departamento." };
  const d = departamentos.find((x) => x.id === id);
  const usadoColab = !!d && colaboradores.some((c) => c.departamento === d.nome);
  if (usadoColab) return { ok: false, motivo: "Existem colaboradores neste departamento." };
  const i = departamentos.findIndex((x) => x.id === id);
  if (i >= 0) departamentos.splice(i, 1);
  return { ok: true };
}

export function addCargo(c: Omit<Cargo, "id">): Cargo {
  const novo: Cargo = { ...c, id: `cg${Date.now()}` };
  cargos.push(novo);
  return novo;
}
export function atualizarCargo(id: string, patch: Partial<Omit<Cargo, "id">>) {
  const c = cargos.find((x) => x.id === id);
  if (c) Object.assign(c, patch);
  return c;
}
export function removerCargo(id: string): { ok: boolean; motivo?: string } {
  const c = cargos.find((x) => x.id === id);
  const usado = !!c && colaboradores.some((co) => co.cargo === c.nome);
  if (usado) return { ok: false, motivo: "Existem colaboradores com este cargo." };
  const i = cargos.findIndex((x) => x.id === id);
  if (i >= 0) cargos.splice(i, 1);
  return { ok: true };
}

export function departamentoPorNome(nome: string): Departamento | undefined {
  return departamentos.find((d) => d.nome === nome);
}
export function cargosPorDepartamento(departamentoNome: string): Cargo[] {
  const d = departamentoPorNome(departamentoNome);
  if (!d) return [];
  return cargos.filter((c) => c.departamentoId === d.id && c.ativo);
}

export const colaboradores: Colaborador[] = [
  { id: "c1", nome: "Carlos Mendes", email: "carlos.mendes@empresa.com.br", cargo: "Desenvolvedor Sênior", departamento: "Tecnologia", admissao: "2022-03-15", ativo: true },
  { id: "c2", nome: "Beatriz Souza", email: "beatriz.souza@empresa.com.br", cargo: "Analista de Marketing", departamento: "Marketing", admissao: "2023-06-01", ativo: true },
  { id: "c3", nome: "Rafael Lima", email: "rafael.lima@empresa.com.br", cargo: "Gerente Financeiro", departamento: "Financeiro", admissao: "2019-11-20", ativo: true },
  { id: "c4", nome: "Juliana Castro", email: "juliana.castro@empresa.com.br", cargo: "Designer UX", departamento: "Produto", admissao: "2024-01-10", ativo: true },
  { id: "c5", nome: "Pedro Almeida", email: "pedro.almeida@empresa.com.br", cargo: "Analista de RH", departamento: "RH", admissao: "2021-08-05", ativo: true },
  { id: "c6", nome: "Marina Costa", email: "marina.costa@empresa.com.br", cargo: "Product Manager", departamento: "Produto", admissao: "2020-04-22", ativo: true },
  { id: "c7", nome: "Diego Rocha", email: "diego.rocha@empresa.com.br", cargo: "DevOps", departamento: "Tecnologia", admissao: "2023-02-14", ativo: true },
  { id: "c8", nome: "Larissa Pinto", email: "larissa.pinto@empresa.com.br", cargo: "Analista Contábil", departamento: "Financeiro", admissao: "2018-09-30", ativo: false },
];

export const solicitacoes: Solicitacao[] = [
  { id: "s1", colaboradorId: "c1", inicio: "2026-07-01", fim: "2026-07-15", dias: 15, status: "aprovada", criadaPor: "Ana Ribeiro", criadaEm: "2026-05-20T10:14:00", decididaPor: "Ana Ribeiro", decididaEm: "2026-05-21T09:00:00", observacoes: "Viagem em família" },
  { id: "s2", colaboradorId: "c3", inicio: "2026-06-20", fim: "2026-07-09", dias: 20, status: "aprovada", criadaPor: "Ana Ribeiro", criadaEm: "2026-04-10T15:30:00", decididaPor: "Ana Ribeiro", decididaEm: "2026-04-11T11:20:00" },
  { id: "s3", colaboradorId: "c2", inicio: "2026-08-10", fim: "2026-08-19", dias: 10, status: "pendente", criadaPor: "Ana Ribeiro", criadaEm: "2026-06-05T09:00:00" },
  { id: "s4", colaboradorId: "c6", inicio: "2026-12-15", fim: "2026-12-29", dias: 15, status: "pendente", criadaPor: "Ana Ribeiro", criadaEm: "2026-06-08T16:45:00", observacoes: "Recesso de fim de ano" },
  { id: "s5", colaboradorId: "c5", inicio: "2026-03-02", fim: "2026-03-11", dias: 10, status: "reprovada", criadaPor: "Ana Ribeiro", criadaEm: "2026-02-15T12:00:00", decididaPor: "Ana Ribeiro", decididaEm: "2026-02-16T08:30:00", observacoes: "Conflito com fechamento mensal" },
  { id: "s6", colaboradorId: "c7", inicio: "2026-07-05", fim: "2026-07-24", dias: 20, status: "aprovada", criadaPor: "Ana Ribeiro", criadaEm: "2026-05-01T10:00:00", decididaPor: "Ana Ribeiro", decididaEm: "2026-05-02T10:00:00" },
];

export const auditoria: AuditoriaEvento[] = [
  { id: "a1", solicitacaoId: "s1", usuario: "Ana Ribeiro", acao: "Criação", data: "2026-05-20T10:14:00" },
  { id: "a2", solicitacaoId: "s1", usuario: "Ana Ribeiro", acao: "Aprovação", data: "2026-05-21T09:00:00" },
  { id: "a3", solicitacaoId: "s3", usuario: "Ana Ribeiro", acao: "Criação", detalhe: "Solicitação registrada em nome de Beatriz Souza", data: "2026-06-05T09:00:00" },
  { id: "a4", solicitacaoId: "s5", usuario: "Ana Ribeiro", acao: "Reprovação", detalhe: "Conflito com fechamento mensal", data: "2026-02-16T08:30:00" },
  { id: "a5", solicitacaoId: "s4", usuario: "Ana Ribeiro", acao: "Criação", data: "2026-06-08T16:45:00" },
];

// ───────────────────────── Helpers ─────────────────────────

export const HOJE = new Date("2026-06-11"); // data corrente do protótipo

export function fmtDate(iso: string): string {
  // Parse ISO yyyy-mm-dd como data local (evita shift de fuso entre SSR e cliente)
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function diffDias(inicio: string, fim: string): number {
  const a = new Date(inicio).getTime();
  const b = new Date(fim).getTime();
  return Math.round((b - a) / 86400000) + 1;
}

export type PeriodoAquisitivo = {
  numero: number;
  inicio: Date;
  fim: Date;
  concessivoInicio: Date;
  concessivoFim: Date;
  completo: boolean; // já fechou os 12 meses
  vencido: boolean; // passou o concessivo sem usar tudo
};

export function calcularPeriodos(admissao: string, ref: Date = HOJE, inicioContagem?: string): PeriodoAquisitivo[] {
  const base = inicioContagem || admissao;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(base);
  const start = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(base);
  const out: PeriodoAquisitivo[] = [];
  let i = 0;
  while (true) {
    const inicio = new Date(start);
    inicio.setFullYear(start.getFullYear() + i);
    const fim = new Date(inicio);
    fim.setFullYear(inicio.getFullYear() + 1);
    fim.setDate(fim.getDate() - 1);

    const concessivoInicio = new Date(fim);
    concessivoInicio.setDate(concessivoInicio.getDate() + 1);
    const concessivoFim = new Date(concessivoInicio);
    concessivoFim.setFullYear(concessivoFim.getFullYear() + 1);
    concessivoFim.setDate(concessivoFim.getDate() - 1);

    out.push({
      numero: i + 1,
      inicio,
      fim,
      concessivoInicio,
      concessivoFim,
      completo: fim < ref,
      vencido: concessivoFim < ref,
    });

    // pára quando o período aquisitivo começa depois da data de referência
    if (inicio > ref) break;
    i++;
    if (i > 50) break; // segurança
  }
  return out;
}

export function periodoAquisitivoAtual(admissao: string, ref: Date = HOJE, inicioContagem?: string) {
  const periodos = calcularPeriodos(admissao, ref, inicioContagem);
  return periodos.find((p) => p.inicio <= ref && p.fim >= ref) ?? periodos[periodos.length - 1];
}

export function saldoFerias(colab: Colaborador, ref: Date = HOJE): number {
  const periodos = calcularPeriodos(colab.admissao, ref, colab.inicioContagem);
  // Cada período aquisitivo COMPLETO gera direito a 30 dias.
  const completos = periodos.filter((p) => p.completo).length;
  const concedidos = solicitacoes
    .filter((s) => s.colaboradorId === colab.id && s.status !== "reprovada")
    .reduce((sum, s) => sum + s.dias, 0);
  return completos * 30 - concedidos + (colab.ajusteSaldo ?? 0);
}

export function atualizarColaborador(id: string, patch: Partial<Omit<Colaborador, "id">>): Colaborador | undefined {
  const c = colaboradores.find((x) => x.id === id);
  if (c) Object.assign(c, patch);
  return c;
}

export function colaborador(id: string): Colaborador | undefined {
  return colaboradores.find((c) => c.id === id);
}

export function periodoFmt(p: PeriodoAquisitivo): string {
  const f = (d: Date) => d.toLocaleDateString("pt-BR");
  return `${f(p.inicio)} → ${f(p.fim)}`;
}

export function statusLabel(s: StatusSolicitacao): string {
  return { pendente: "Pendente", aprovada: "Aprovada", reprovada: "Reprovada" }[s];
}

// próximas férias dos próximos N dias
export function feriasProximas(dias = 30, ref: Date = HOJE) {
  const limite = new Date(ref);
  limite.setDate(limite.getDate() + dias);
  return solicitacoes
    .filter((s) => s.status === "aprovada")
    .filter((s) => {
      const ini = new Date(s.inicio);
      return ini >= ref && ini <= limite;
    })
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

export function feriasProximasVencimento(ref: Date = HOJE) {
  // colaboradores com período concessivo terminando em < 90 dias e ainda com saldo
  const limite = new Date(ref);
  limite.setDate(limite.getDate() + 90);
  return colaboradores
    .filter((c) => c.ativo)
    .map((c) => {
      const periodos = calcularPeriodos(c.admissao, ref);
      const emRisco = periodos.find(
        (p) => p.completo && !p.vencido && p.concessivoFim <= limite && p.concessivoFim >= ref
      );
      return emRisco ? { colab: c, periodo: emRisco } : null;
    })
    .filter((x): x is { colab: Colaborador; periodo: PeriodoAquisitivo } => !!x);
}

export function addColaborador(colab: Omit<Colaborador, "id">): Colaborador {
  const novo: Colaborador = { ...colab, id: `c${Date.now()}` };
  colaboradores.push(novo);
  return novo;
}

// ───────────────────────── Perfis & Usuários ─────────────────────────

export type Perfil = "Administrador" | "Analista" | "Colaborador";

export const PERFIS: Perfil[] = ["Administrador", "Analista", "Colaborador"];

export type Permissao = {
  chave: string;
  descricao: string;
  modulo: string;
};

export const PERMISSOES: Permissao[] = [
  { chave: "usuarios.gerenciar", descricao: "Gerenciar usuários e perfis", modulo: "Administração" },
  { chave: "colaboradores.gerenciar", descricao: "Cadastrar e editar colaboradores", modulo: "Cadastros" },
  { chave: "colaboradores.visualizar", descricao: "Consultar colaboradores", modulo: "Cadastros" },
  { chave: "solicitacoes.criar.qualquer", descricao: "Criar solicitações em nome de terceiros", modulo: "Solicitações" },
  { chave: "solicitacoes.criar.propria", descricao: "Criar a própria solicitação de férias", modulo: "Solicitações" },
  { chave: "solicitacoes.aprovar", descricao: "Aprovar ou reprovar solicitações", modulo: "Solicitações" },
  { chave: "calendario.gerencial", descricao: "Visualizar calendário gerencial completo", modulo: "Consultas" },
  { chave: "auditoria.visualizar", descricao: "Consultar trilha de auditoria", modulo: "Auditoria" },
];

export const PERMISSOES_POR_PERFIL: Record<Perfil, string[]> = {
  Administrador: PERMISSOES.map((p) => p.chave),
  Analista: [
    "colaboradores.gerenciar",
    "colaboradores.visualizar",
    "solicitacoes.criar.qualquer",
    "solicitacoes.aprovar",
    "calendario.gerencial",
    "auditoria.visualizar",
  ],
  Colaborador: [
    "solicitacoes.criar.propria",
  ],
};

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  perfil: Perfil;
  ativo: boolean;
  ultimoAcesso?: string; // ISO datetime
};

export const usuarios: Usuario[] = [
  { id: "u1", nome: "Ana Ribeiro", email: "ana.ribeiro@empresa.com.br", perfil: "Administrador", ativo: true, ultimoAcesso: "2026-06-11T08:42:00" },
  { id: "u2", nome: "Pedro Almeida", email: "pedro.almeida@empresa.com.br", perfil: "Analista", ativo: true, ultimoAcesso: "2026-06-10T17:15:00" },
  { id: "u3", nome: "Marina Costa", email: "marina.costa@empresa.com.br", perfil: "Analista", ativo: true, ultimoAcesso: "2026-06-09T11:30:00" },
  { id: "u4", nome: "Carlos Mendes", email: "carlos.mendes@empresa.com.br", perfil: "Colaborador", ativo: true, ultimoAcesso: "2026-06-08T09:05:00" },
  { id: "u5", nome: "Beatriz Souza", email: "beatriz.souza@empresa.com.br", perfil: "Colaborador", ativo: true },
  { id: "u6", nome: "Larissa Pinto", email: "larissa.pinto@empresa.com.br", perfil: "Colaborador", ativo: false, ultimoAcesso: "2025-12-02T14:10:00" },
];

export function addUsuario(u: Omit<Usuario, "id">): Usuario {
  const novo: Usuario = { ...u, id: `u${Date.now()}` };
  usuarios.push(novo);
  return novo;
}

export function atualizarUsuario(id: string, patch: Partial<Omit<Usuario, "id">>): Usuario | undefined {
  const u = usuarios.find((x) => x.id === id);
  if (u) Object.assign(u, patch);
  return u;
}

export function removerUsuario(id: string): void {
  const i = usuarios.findIndex((x) => x.id === id);
  if (i >= 0) usuarios.splice(i, 1);
}
