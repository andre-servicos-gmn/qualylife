import { type ReactNode, useEffect, useState } from "react";
import {
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  ListChecks,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { type Avaliacao, type Cliente } from "../types";
import { demoDefaultDoCliente, unidadesDoCliente } from "../data/seed";
import {
  type AiMode,
  type AnaliseInput,
  type AnaliseResult,
  analisar as analisarIA,
} from "../ai/aiService";
import { construirAnalise } from "../ai/mock";
import { useCliente } from "../store/ClienteContext";
import { textoContraste } from "../theme";
import { Badge } from "../components/Badge";
import { IncoherenceCard } from "../components/IncoherenceCard";
import { Spinner, Shimmer } from "../components/Spinner";
import { fmtDataCurta } from "../format";

type Modo = "avaliacao" | "unidade";

function opcoesIds(modo: Modo, avs: Avaliacao[], cliente: Cliente): string[] {
  if (modo === "avaliacao") {
    return [...avs].sort((a, b) => b.data.localeCompare(a.data)).map((a) => a.id);
  }
  return unidadesDoCliente(cliente.id)
    .filter((u) => avs.some((a) => a.unidadeId === u.id))
    .map((u) => u.id);
}

function defaultIdPara(modo: Modo, avs: Avaliacao[], cliente: Cliente): string {
  const ids = opcoesIds(modo, avs, cliente);
  if (modo === "avaliacao") {
    const demo = demoDefaultDoCliente(cliente.id);
    return demo && ids.includes(demo) ? demo : (ids[0] ?? "");
  }
  return ids[0] ?? "";
}

function inputPara(
  modo: Modo,
  id: string,
  avs: Avaliacao[],
  cliente: Cliente,
): AnaliseInput | null {
  const unidades = unidadesDoCliente(cliente.id);
  if (modo === "avaliacao") {
    const av = avs.find((a) => a.id === id);
    const unidade = av && unidades.find((u) => u.id === av.unidadeId);
    if (!av || !unidade) return null;
    return { tipo: "avaliacao", cliente, avaliacao: av, unidade };
  }
  const unidade = unidades.find((u) => u.id === id);
  const lote = avs.filter((a) => a.unidadeId === id);
  if (!unidade || lote.length === 0) return null;
  return { tipo: "unidade", cliente, unidade, avaliacoes: lote };
}

export function AnaliseIA({
  avaliacoes,
  aiMode,
  notificar,
}: {
  avaliacoes: Avaliacao[];
  aiMode: AiMode;
  notificar: (m: string) => void;
}) {
  const { cliente, cores } = useCliente();
  const [modo, setModo] = useState<Modo>("avaliacao");
  const [selecaoId, setSelecaoId] = useState<string>(() =>
    defaultIdPara("avaliacao", avaliacoes, cliente),
  );
  const [resultado, setResultado] = useState<AnaliseResult | null>(() => {
    const input = inputPara("avaliacao", defaultIdPara("avaliacao", avaliacoes, cliente), avaliacoes, cliente);
    return input ? construirAnalise(input) : null;
  });
  const [carregando, setCarregando] = useState(false);

  // Corrige a selecao quando o recorte ou o cliente deixam de conter o item.
  useEffect(() => {
    const ids = opcoesIds(modo, avaliacoes, cliente);
    if (!ids.includes(selecaoId)) {
      const novo = defaultIdPara(modo, avaliacoes, cliente);
      setSelecaoId(novo);
      const input = inputPara(modo, novo, avaliacoes, cliente);
      setResultado(input ? construirAnalise(input) : null);
    }
  }, [avaliacoes, modo, selecaoId, cliente]);

  function aoSelecionar(id: string) {
    setSelecaoId(id);
    const input = inputPara(modo, id, avaliacoes, cliente);
    if (input) setResultado(construirAnalise(input));
  }

  function aoTrocarModo(novo: Modo) {
    const id = defaultIdPara(novo, avaliacoes, cliente);
    setModo(novo);
    setSelecaoId(id);
    const input = inputPara(novo, id, avaliacoes, cliente);
    if (input) setResultado(construirAnalise(input));
  }

  async function aoAnalisar() {
    const input = inputPara(modo, selecaoId, avaliacoes, cliente);
    if (!input) return;
    setCarregando(true);
    try {
      const r = await analisarIA(input, aiMode);
      setResultado(r);
      if (r.avisoFallback) notificar(r.avisoFallback);
    } finally {
      setCarregando(false);
    }
  }

  const opcoes = opcoesIds(modo, avaliacoes, cliente);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-text">Analise IA</h2>
        <p className="mt-0.5 text-sm text-muted">
          Leitura assistida que cruza notas e comentarios para revelar o que o
          numero sozinho nao mostra.
        </p>
      </div>

      <Seletor
        modo={modo}
        selecaoId={selecaoId}
        opcoes={opcoes}
        avaliacoes={avaliacoes}
        cliente={cliente}
        carregando={carregando}
        corTextoBotao={textoContraste(cores.brand)}
        aoTrocarModo={aoTrocarModo}
        aoSelecionar={aoSelecionar}
        aoAnalisar={aoAnalisar}
      />

      {carregando ? (
        <Esqueleto />
      ) : resultado ? (
        <Resultado resultado={resultado} />
      ) : (
        <p className="card p-8 text-center text-sm text-muted">
          Selecione um item e gere a analise.
        </p>
      )}
    </div>
  );
}

function Seletor({
  modo,
  selecaoId,
  opcoes,
  avaliacoes,
  cliente,
  carregando,
  corTextoBotao,
  aoTrocarModo,
  aoSelecionar,
  aoAnalisar,
}: {
  modo: Modo;
  selecaoId: string;
  opcoes: string[];
  avaliacoes: Avaliacao[];
  cliente: Cliente;
  carregando: boolean;
  corTextoBotao: string;
  aoTrocarModo: (m: Modo) => void;
  aoSelecionar: (id: string) => void;
  aoAnalisar: () => void;
}) {
  const unidades = unidadesDoCliente(cliente.id);
  function rotulo(id: string): string {
    if (modo === "avaliacao") {
      const av = avaliacoes.find((a) => a.id === id);
      if (!av) return id;
      const u = unidades.find((x) => x.id === av.unidadeId);
      const marca = av.demoDefault ? " · exemplo" : "";
      const nomeCurto = u?.nome.replace(/^(Sabore|VidaPlus|Lezard) /, "") ?? "";
      return `${av.avaliadorRef} · ${nomeCurto} · ${fmtDataCurta(av.data)}${marca}`;
    }
    const u = unidades.find((x) => x.id === id);
    const n = avaliacoes.filter((a) => a.unidadeId === id).length;
    return `${u?.nome} · ${n} visita${n > 1 ? "s" : ""}`;
  }

  return (
    <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-end">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted">O que analisar</span>
        <div className="flex rounded-lg border border-border bg-bg p-0.5">
          <BotaoModo ativo={modo === "avaliacao"} onClick={() => aoTrocarModo("avaliacao")}>
            Uma avaliacao
          </BotaoModo>
          <BotaoModo ativo={modo === "unidade"} onClick={() => aoTrocarModo("unidade")}>
            Uma unidade
          </BotaoModo>
        </div>
      </div>

      <label className="flex flex-1 flex-col gap-1.5">
        <span className="text-xs text-muted">
          {modo === "avaliacao" ? "Avaliacao" : "Unidade"}
        </span>
        <select
          value={selecaoId}
          onChange={(e) => aoSelecionar(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text transition-colors hover:border-brand/40 focus:border-brand-soft"
        >
          {opcoes.map((id) => (
            <option key={id} value={id}>
              {rotulo(id)}
            </option>
          ))}
        </select>
      </label>

      <button
        onClick={aoAnalisar}
        disabled={carregando}
        className="flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold transition-colors hover:bg-brand-soft disabled:opacity-60"
        style={{ color: corTextoBotao }}
      >
        {carregando ? <Spinner size={15} /> : <BrainCircuit size={16} />}
        {carregando ? "Analisando" : "Analisar com IA"}
      </button>
    </div>
  );
}

function BotaoModo({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={ativo}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        ativo ? "bg-brand/20 text-text" : "text-muted hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}

function Resultado({ resultado }: { resultado: AnaliseResult }) {
  const aoVivo = resultado.fonte === "live";
  return (
    <div className="flex flex-col gap-5">
      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-text">
            <Sparkles size={16} className="text-brand-soft" />
            Resumo da analise
          </h3>
          <Badge tom={aoVivo ? "brand" : "neutro"}>
            {aoVivo ? "Gerado ao vivo" : "Analise de exemplo"}
          </Badge>
        </div>
        <p className="text-[15px] leading-relaxed text-text">{resultado.resumo}</p>
      </section>

      <section className="card p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
          <Lightbulb size={16} className="text-brand-soft" />
          Insights principais
        </h3>
        <ul className="flex flex-col gap-2.5">
          {resultado.insights.map((it, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-text">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-soft" />
              {it}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
          <ListChecks size={16} className="text-bad" />
          Incoerencias detectadas
          <Badge tom={resultado.incoerencias.length > 0 ? "bad" : "good"}>
            {resultado.incoerencias.length}
          </Badge>
        </h3>
        {resultado.incoerencias.length === 0 ? (
          <div className="card flex items-center gap-3 p-5 text-sm text-muted">
            <ShieldCheck size={18} className="text-good" />
            Nenhuma incoerencia entre nota e relato neste recorte. As avaliacoes
            se mostram coerentes.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {resultado.incoerencias.map((inc, i) => (
              <IncoherenceCard key={i} incoerencia={inc} />
            ))}
          </div>
        )}
      </section>

      <section className="card p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
          <CheckCircle2 size={16} className="text-brand-soft" />
          Recomendacoes
        </h3>
        <ol className="flex flex-col gap-2.5">
          {resultado.recomendacoes.map((rec, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-text">
              <span className="metric flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand/15 text-xs font-semibold text-brand-soft">
                {i + 1}
              </span>
              {rec}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-5">
      <div className="card flex flex-col gap-3 p-5">
        <Shimmer height={14} className="w-40" />
        <Shimmer height={12} className="w-full" />
        <Shimmer height={12} className="w-11/12" />
        <Shimmer height={12} className="w-4/5" />
      </div>
      <div className="card flex flex-col gap-3 p-5">
        <Shimmer height={14} className="w-44" />
        <Shimmer height={12} className="w-full" />
        <Shimmer height={12} className="w-10/12" />
      </div>
      <div className="card flex flex-col gap-3 p-5">
        <Shimmer height={64} className="w-full" />
      </div>
    </div>
  );
}
