import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ChevronRight,
  ClipboardCheck,
  Gauge,
  type LucideIcon,
  Settings2,
  SpellCheck,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { type Cliente, criteriosAtivos } from "../types";
import {
  avaliacoesDoCliente,
  mapaComentario,
  unidadesDoCliente,
} from "../data/seed";
import { nps, scoreRede } from "../data/metrics";
import { detectarIncoerencias } from "../data/incoherence";
import { detectarErrosTexto } from "../data/portugues";
import { useCliente } from "../store/ClienteContext";
import { BRAND_QUALYLIFE, coresDeMarca } from "../theme";
import { SeloMeta } from "../components/SeloMeta";
import { ScoreRing } from "../components/ScoreRing";
import { IncoerenciasModal } from "../components/IncoerenciasModal";
import { NovoClienteModal } from "../components/NovoClienteModal";
import { RevisaoModal } from "../components/RevisaoModal";
import { fmtNps, fmtScore } from "../format";

const CORES = coresDeMarca(BRAND_QUALYLIFE);

interface StatsCliente {
  avaliacoes: number;
  unidades: number;
  score: number;
  nps: number;
  incoerencias: number;
  errosPt: number;
}

function stats(
  cli: Cliente,
  correcoes: Record<string, string>,
  resolvidas: Record<string, true>,
): StatsCliente {
  const avs = avaliacoesDoCliente(cli.id);
  const crits = criteriosAtivos(cli);
  const errosPt = avs.reduce(
    (acc, av) =>
      acc +
      Object.entries(av.comentarios).reduce((s, [campo, original]) => {
        const chave = `${av.id}:${campo}`;
        if (resolvidas[chave]) return s;
        const texto = correcoes[chave] ?? original;
        return s + detectarErrosTexto(texto).length;
      }, 0),
    0,
  );
  return {
    avaliacoes: avs.length,
    unidades: unidadesDoCliente(cli.id).length,
    score: scoreRede(avs, crits),
    nps: nps(avs),
    incoerencias: detectarIncoerencias(avs, crits, mapaComentario[cli.id] ?? {}).length,
    errosPt,
  };
}

export function AdminPanel({
  clientes,
  aoAbrir,
  aoConfigurar,
  notificar,
}: {
  clientes: Cliente[];
  aoAbrir: (id: string) => void;
  aoConfigurar: (id: string) => void;
  notificar: (m: string) => void;
}) {
  const { correcoes, resolvidas } = useCliente();
  const [verCliente, setVerCliente] = useState<Cliente | null>(null);
  const [verErrosDe, setVerErrosDe] = useState<Cliente | null>(null);
  const [novoAberto, setNovoAberto] = useState(false);
  const todos = clientes.map((c) => ({ cliente: c, s: stats(c, correcoes, resolvidas) }));
  const totalAval = todos.reduce((acc, t) => acc + t.s.avaliacoes, 0);
  const totalUnid = todos.reduce((acc, t) => acc + t.s.unidades, 0);
  const totalInc = todos.reduce((acc, t) => acc + t.s.incoerencias, 0);
  const scoreMedio =
    todos.length ? todos.reduce((acc, t) => acc + t.s.score, 0) / todos.length : 0;

  return (
    <div className="flex flex-col gap-7">
      {/* Intro */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-text">
            Carteira de clientes
          </h2>
          <p className="mt-1 text-sm text-muted">
            Acompanhe o desempenho de cada empresa avaliada e abra o painel
            individual.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs text-muted">
            <span className="flex h-2 w-2 rounded-full bg-good" />
            {clientes.length} clientes ativos
          </span>
          <button
            onClick={() => setNovoAberto(true)}
            className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-bg transition-colors hover:bg-brand-soft"
          >
            <UserPlus size={16} /> Novo cliente
          </button>
        </div>
      </div>

      {/* KPIs agregados */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi icone={Users} rotulo="Clientes" valor={String(clientes.length)} />
        <Kpi icone={Gauge} rotulo="Score medio" valor={fmtScore(scoreMedio)} sufixo="/5" />
        <Kpi icone={ClipboardCheck} rotulo="Avaliacoes" valor={String(totalAval)} />
        <Kpi icone={Building2} rotulo="Unidades" valor={String(totalUnid)} />
        <Kpi icone={AlertTriangle} rotulo="Incoerencias" valor={String(totalInc)} alerta />
      </div>

      {/* Cards de clientes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text">Clientes</h3>
          <span className="text-xs text-muted">Clique no card para abrir o dashboard</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {todos.map(({ cliente, s }) => (
            <CardCliente
              key={cliente.id}
              cliente={cliente}
              s={s}
              aoAbrir={() => aoAbrir(cliente.id)}
              aoConfigurar={() => aoConfigurar(cliente.id)}
              aoVerIncoerencias={() => setVerCliente(cliente)}
              aoRevisar={() => setVerErrosDe(cliente)}
            />
          ))}
        </div>
      </section>

      {verCliente && (
        <IncoerenciasModal
          incoerencias={detectarIncoerencias(
            avaliacoesDoCliente(verCliente.id),
            criteriosAtivos(verCliente),
            mapaComentario[verCliente.id] ?? {},
          )}
          avaliacoes={avaliacoesDoCliente(verCliente.id)}
          unidades={unidadesDoCliente(verCliente.id)}
          aoFechar={() => setVerCliente(null)}
        />
      )}

      {novoAberto && (
        <NovoClienteModal aoFechar={() => setNovoAberto(false)} notificar={notificar} />
      )}

      {verErrosDe && (
        <RevisaoModal cliente={verErrosDe} aoFechar={() => setVerErrosDe(null)} />
      )}
    </div>
  );
}

function Kpi({
  icone: Icone,
  rotulo,
  valor,
  sufixo,
  alerta = false,
}: {
  icone: LucideIcon;
  rotulo: string;
  valor: string;
  sufixo?: string;
  alerta?: boolean;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          alerta ? "bg-bad/10 text-bad" : "bg-brand/10 text-brand"
        }`}
      >
        <Icone size={20} />
      </span>
      <div className="min-w-0">
        <p className={`metric text-2xl font-bold leading-none ${alerta ? "text-bad" : "text-text"}`}>
          {valor}
          {sufixo && <span className="ml-0.5 text-sm font-normal text-muted">{sufixo}</span>}
        </p>
        <p className="mt-1 truncate text-xs text-muted">{rotulo}</p>
      </div>
    </div>
  );
}

function CardCliente({
  cliente,
  s,
  aoAbrir,
  aoConfigurar,
  aoVerIncoerencias,
  aoRevisar,
}: {
  cliente: Cliente;
  s: StatsCliente;
  aoAbrir: () => void;
  aoConfigurar: () => void;
  aoVerIncoerencias: () => void;
  aoRevisar: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={aoAbrir}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          aoAbrir();
        }
      }}
      className="group card relative flex cursor-pointer flex-col p-5 transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full border border-border bg-surface-2/60 px-2.5 py-0.5 text-[11px] font-medium text-muted">
          {cliente.segmento}
        </span>
        <div className="-mr-1 -mt-1 flex items-center gap-0.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              aoRevisar();
            }}
            title={`Revisao de respostas (${s.errosPt} ${s.errosPt === 1 ? "erro" : "erros"} de portugues)`}
            className="relative rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <SpellCheck size={16} className={s.errosPt > 0 ? "text-bad" : ""} />
            {s.errosPt > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-bad px-1 text-[9px] font-bold leading-none text-white">
                {s.errosPt}
              </span>
            )}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              aoConfigurar();
            }}
            title="Configurar identidade e criterios"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <Settings2 size={16} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 font-display text-xl font-bold text-text">
        {cliente.brand.nomeExibicao}
      </h3>

      <div className="mt-4 flex items-center gap-4">
        <ScoreRing valor={s.score} cores={CORES} />
        <div className="flex flex-1 flex-col gap-1.5">
          <StatLinha icone={TrendingUp} rotulo="NPS" valor={fmtNps(s.nps)} />
          <StatLinha icone={Building2} rotulo="Unidades" valor={String(s.unidades)} />
          <StatLinha
            icone={AlertTriangle}
            rotulo="Incoerencias"
            valor={String(s.incoerencias)}
            alerta={s.incoerencias > 0}
            onClick={s.incoerencias > 0 ? aoVerIncoerencias : undefined}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
        <SeloMeta valor={s.score} meta={cliente.metaGeral} compacto />
        <span className="flex items-center gap-1.5 text-sm font-semibold text-brand">
          Abrir dashboard
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </div>
  );
}

function StatLinha({
  icone: Icone,
  rotulo,
  valor,
  alerta = false,
  onClick,
}: {
  icone: LucideIcon;
  rotulo: string;
  valor: string;
  alerta?: boolean;
  onClick?: () => void;
}) {
  const esquerda = (
    <span className="flex items-center gap-1.5 text-muted">
      <Icone size={13} className={alerta ? "text-bad" : "text-muted"} />
      {rotulo}
    </span>
  );
  const direita = (
    <span className={`metric font-semibold ${alerta ? "text-bad" : "text-text"}`}>
      {valor}
    </span>
  );

  if (onClick) {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        title="Ver incoerencias detectadas"
        className="group/stat -mx-1 flex w-[calc(100%_+_0.5rem)] items-center justify-between rounded px-1 py-0.5 text-sm transition-colors hover:bg-bad/10"
      >
        {esquerda}
        <span className="flex items-center gap-0.5">
          {direita}
          <ChevronRight size={13} className="text-bad opacity-60 group-hover/stat:opacity-100" />
        </span>
      </button>
    );
  }

  return (
    <div className="flex items-center justify-between text-sm">
      {esquerda}
      {direita}
    </div>
  );
}

