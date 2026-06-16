import type { ReactNode } from "react";
import {
  BrainCircuit,
  ChevronDown,
  ChevronLeft,
  FileText,
  LayoutDashboard,
  ListChecks,
  type LucideIcon,
  PieChart,
  Play,
  Radio,
} from "lucide-react";
import type { AiMode } from "../ai/aiService";
import type { Cliente, Unidade } from "../types";
import { PERIODOS, type PeriodoId, TODAS_UNIDADES } from "../filters";
import { textoContraste, coresDeMarca } from "../theme";
import { ThemeScope } from "./ThemeScope";
import { BrandMark } from "./BrandMark";
import { MarcaQualylife } from "./Logo";

export type AbaId =
  | "visao-geral"
  | "conformidade"
  | "avaliacoes"
  | "analise-ia"
  | "relatorio";

const NAV_ITENS: { id: AbaId; rotulo: string; icone: LucideIcon }[] = [
  { id: "visao-geral", rotulo: "Visao geral", icone: LayoutDashboard },
  { id: "conformidade", rotulo: "Conformidade", icone: PieChart },
  { id: "avaliacoes", rotulo: "Avaliacoes", icone: ListChecks },
  { id: "analise-ia", rotulo: "Analise IA", icone: BrainCircuit },
  { id: "relatorio", rotulo: "Relatorio executivo", icone: FileText },
];

export function ClientShell({
  cliente,
  aba,
  aoTrocarAba,
  aoVoltar,
  unidades,
  unidadeId,
  periodo,
  aiMode,
  aoMudarUnidade,
  aoMudarPeriodo,
  aoMudarModo,
  aoApresentar,
  children,
}: {
  cliente: Cliente;
  aba: AbaId;
  aoTrocarAba: (a: AbaId) => void;
  aoVoltar: () => void;
  unidades: Unidade[];
  unidadeId: string;
  periodo: PeriodoId;
  aiMode: AiMode;
  aoMudarUnidade: (id: string) => void;
  aoMudarPeriodo: (p: PeriodoId) => void;
  aoMudarModo: (m: AiMode) => void;
  aoApresentar: () => void;
  children: ReactNode;
}) {
  const cores = coresDeMarca(cliente.brand);

  return (
    <ThemeScope
      brand={cliente.brand}
      className="flex h-screen overflow-hidden print:block print:h-auto print:overflow-visible print:bg-white"
    >
      <ClientSidebar
        cliente={cliente}
        aba={aba}
        aoTrocarAba={aoTrocarAba}
        aoVoltar={aoVoltar}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-print-hide
          className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border bg-bg/80 px-6 py-3.5 backdrop-blur"
        >
          <div className="mr-auto flex items-center gap-2">
            <span className="text-xs text-muted">Painel do cliente</span>
          </div>

          <Select
            rotulo="Unidade"
            valor={unidadeId}
            aoMudar={aoMudarUnidade}
            opcoes={[
              { valor: TODAS_UNIDADES, rotulo: "Todas as unidades" },
              ...unidades.map((u) => ({ valor: u.id, rotulo: u.nome })),
            ]}
          />
          <Select
            rotulo="Periodo"
            valor={periodo}
            aoMudar={(v) => aoMudarPeriodo(v as PeriodoId)}
            opcoes={PERIODOS.map((p) => ({ valor: p.id, rotulo: p.rotulo }))}
          />
          <ToggleAoVivo aiMode={aiMode} aoMudarModo={aoMudarModo} />
          <button
            onClick={aoApresentar}
            className="flex items-center gap-2 rounded-lg bg-brand px-3.5 py-1.5 text-sm font-semibold transition-colors hover:bg-brand-soft"
            style={{ color: textoContraste(cores.brand) }}
          >
            <Play size={15} /> Apresentacao
          </button>
        </header>

        <main data-print-area className="flex-1 overflow-y-auto" tabIndex={-1}>
          <div key={aba} className="mx-auto max-w-[1280px] animate-fade-slide px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </ThemeScope>
  );
}

function ClientSidebar({
  cliente,
  aba,
  aoTrocarAba,
  aoVoltar,
}: {
  cliente: Cliente;
  aba: AbaId;
  aoTrocarAba: (a: AbaId) => void;
  aoVoltar: () => void;
}) {
  return (
    <aside
      data-print-hide
      className="flex w-60 shrink-0 flex-col border-r border-border bg-surface/60"
    >
      <button
        onClick={aoVoltar}
        className="flex items-center gap-1.5 px-5 pt-4 text-xs text-muted transition-colors hover:text-text"
      >
        <ChevronLeft size={14} /> Painel administrativo
      </button>

      <div className="px-5 pb-5 pt-3">
        <BrandMark brand={cliente.brand} size="md" />
        <p className="mt-1 text-[11px] text-muted">{cliente.segmento}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Telas">
        {NAV_ITENS.map(({ id, rotulo, icone: Icone }) => {
          const ativo = aba === id;
          return (
            <button
              key={id}
              onClick={() => aoTrocarAba(id)}
              aria-current={ativo ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                ativo ? "bg-brand/15 text-text" : "text-muted hover:bg-surface-2 hover:text-text"
              }`}
            >
              <Icone
                size={18}
                className={ativo ? "text-brand-soft" : "text-muted group-hover:text-text"}
              />
              {rotulo}
              {ativo && <span className="ml-auto h-4 w-1 rounded-full bg-brand-soft" />}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-4">
        <p className="mb-1 text-[11px] text-muted">Operado por</p>
        <MarcaQualylife size="sm" />
      </div>
    </aside>
  );
}

function Select({
  rotulo,
  valor,
  opcoes,
  aoMudar,
}: {
  rotulo: string;
  valor: string;
  opcoes: { valor: string; rotulo: string }[];
  aoMudar: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-xs text-muted">{rotulo}</span>
      <div className="relative">
        <select
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          className="appearance-none rounded-lg border border-border bg-surface py-1.5 pl-3 pr-8 text-sm text-text transition-colors hover:border-brand/40 focus:border-brand-soft"
        >
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </label>
  );
}

function ToggleAoVivo({
  aiMode,
  aoMudarModo,
}: {
  aiMode: AiMode;
  aoMudarModo: (m: AiMode) => void;
}) {
  const aoVivo = aiMode === "live";
  return (
    <button
      role="switch"
      aria-checked={aoVivo}
      onClick={() => aoMudarModo(aoVivo ? "mock" : "live")}
      title="Alterna entre analises de exemplo (offline) e geracao ao vivo pela IA"
      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
        aoVivo ? "border-brand/40 bg-brand/15 text-text" : "border-border bg-surface text-muted hover:text-text"
      }`}
    >
      <Radio size={15} className={aoVivo ? "text-brand-soft" : "text-muted"} />
      Ao vivo
      <span className={`relative ml-1 h-4 w-7 rounded-full transition-colors ${aoVivo ? "bg-brand-soft" : "bg-surface-2"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${aoVivo ? "left-3.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}
