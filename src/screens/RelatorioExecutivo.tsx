import { type ReactNode, useEffect, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Check, Copy, FileText, Printer, RefreshCw } from "lucide-react";
import { type Avaliacao, type Cliente } from "../types";
import { unidades } from "../data/seed";
import { PERIODOS, type PeriodoId, TODAS_UNIDADES } from "../filters";
import {
  type AiMode,
  type RelatorioInput,
  type RelatorioResult,
  gerarRelatorio,
} from "../ai/aiService";
import { construirRelatorio } from "../ai/mock";
import { useCliente } from "../store/ClienteContext";
import { textoContraste } from "../theme";
import { Badge } from "../components/Badge";
import { BrandMark } from "../components/BrandMark";
import { MarcaQualylife } from "../components/Logo";
import { Spinner } from "../components/Spinner";

// Roadmap: export de PDF com a identidade visual completa da Qualylife/cliente
// entra na proxima fase. Por ora usamos window.print isolando o relatorio.

const mapaUnidade = new Map(unidades.map((u) => [u.id, u]));

function montarInput(
  avaliacoes: Avaliacao[],
  unidadeId: string,
  periodo: PeriodoId,
  cliente: Cliente,
): RelatorioInput {
  const unidade =
    unidadeId === TODAS_UNIDADES ? null : (mapaUnidade.get(unidadeId) ?? null);
  const periodoRotulo =
    PERIODOS.find((p) => p.id === periodo)?.rotulo ?? "Todo o periodo";
  return { cliente, unidade, periodoRotulo, avaliacoes };
}

export function RelatorioExecutivo({
  avaliacoes,
  unidadeId,
  periodo,
  aiMode,
  notificar,
}: {
  avaliacoes: Avaliacao[];
  unidadeId: string;
  periodo: PeriodoId;
  aiMode: AiMode;
  notificar: (m: string) => void;
}) {
  const { cliente, cores } = useCliente();
  const [relatorio, setRelatorio] = useState<RelatorioResult>(() =>
    construirRelatorio(montarInput(avaliacoes, unidadeId, periodo, cliente)),
  );
  const [carregando, setCarregando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const escopoNome =
    unidadeId === TODAS_UNIDADES
      ? cliente.brand.nomeExibicao
      : (mapaUnidade.get(unidadeId)?.nome ?? cliente.brand.nomeExibicao);
  const periodoRotulo =
    PERIODOS.find((p) => p.id === periodo)?.rotulo ?? "Todo o periodo";

  useEffect(() => {
    setRelatorio(construirRelatorio(montarInput(avaliacoes, unidadeId, periodo, cliente)));
  }, [avaliacoes, unidadeId, periodo, cliente]);

  async function aoGerar() {
    setCarregando(true);
    try {
      const r = await gerarRelatorio(
        montarInput(avaliacoes, unidadeId, periodo, cliente),
        aiMode,
      );
      setRelatorio(r);
      if (r.avisoFallback) notificar(r.avisoFallback);
    } finally {
      setCarregando(false);
    }
  }

  async function aoCopiar() {
    const texto = relatorioParaTexto(relatorio, escopoNome, periodoRotulo);
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      notificar("Nao foi possivel copiar agora. Tente novamente.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div data-print-hide className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-text">
            Relatorio executivo
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Devolutiva pronta para entregar ao cliente, a partir do recorte selecionado.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={aoCopiar}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            {copiado ? <Check size={15} className="text-good" /> : <Copy size={15} />}
            {copiado ? "Copiado" : "Copiar relatorio"}
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            <Printer size={15} />
            Imprimir / salvar PDF
          </button>
          <button
            onClick={aoGerar}
            disabled={carregando}
            className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold transition-colors hover:bg-brand-soft disabled:opacity-60"
            style={{ color: textoContraste(cores.brand) }}
          >
            {carregando ? <Spinner size={15} /> : <RefreshCw size={15} />}
            {carregando ? "Gerando" : "Gerar relatorio executivo"}
          </button>
        </div>
      </div>

      <Documento
        relatorio={relatorio}
        cliente={cliente}
        escopo={escopoNome}
        periodoRotulo={periodoRotulo}
        carregando={carregando}
        avaliacoes={avaliacoes.length}
      />
    </div>
  );
}

function Documento({
  relatorio,
  cliente,
  escopo,
  periodoRotulo,
  carregando,
  avaliacoes,
}: {
  relatorio: RelatorioResult;
  cliente: Cliente;
  escopo: string;
  periodoRotulo: string;
  carregando: boolean;
  avaliacoes: number;
}) {
  const dataGeracao = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  return (
    <article
      className={`print-block mx-auto w-full max-w-[820px] rounded-card border border-border bg-surface p-8 transition-opacity sm:p-10 ${
        carregando ? "opacity-60" : ""
      }`}
    >
      <header className="mb-7 border-b border-border pb-5">
        <div className="mb-5 flex items-start justify-between gap-3">
          <BrandMark brand={cliente.brand} size="lg" />
          <span data-print-hide className="shrink-0">
            <Badge tom={relatorio.fonte === "live" ? "brand" : "neutro"}>
              {relatorio.fonte === "live" ? "Gerado ao vivo" : "Relatorio de exemplo"}
            </Badge>
          </span>
        </div>
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
          <FileText size={14} /> Devolutiva executiva de cliente oculto
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-text">{escopo}</h1>
        <p className="mt-1 text-sm text-muted">
          {periodoRotulo} · {avaliacoes} visitas · gerado em {dataGeracao}
        </p>
      </header>

      <Secao titulo="Sumario executivo">
        <p className="text-[15px] leading-relaxed text-text">{relatorio.sumarioExecutivo}</p>
      </Secao>

      <Secao titulo="Destaques positivos">
        <Lista itens={relatorio.destaques} marcador="good" />
      </Secao>

      <Secao titulo="Pontos de atencao">
        <Lista itens={relatorio.pontosAtencao} marcador="bad" />
      </Secao>

      <Secao titulo="Plano de acao">
        <div className="grid gap-4 sm:grid-cols-3">
          {relatorio.planoAcao.map((bloco) => (
            <div key={bloco.janela} className="rounded-lg border border-border bg-surface-2/40 p-4">
              <p className="metric mb-2 text-sm font-semibold text-brand-soft">{bloco.janela}</p>
              <ul className="flex flex-col gap-2">
                {bloco.acoes.map((a, i) => (
                  <li key={i} className="text-sm leading-snug text-text">{a}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo="Conclusao">
        <p className="text-[15px] leading-relaxed text-text">{relatorio.conclusao}</p>
      </Secao>

      <footer className="mt-7 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
        Relatorio conduzido por
        <MarcaQualylife size="sm" />
      </footer>
    </article>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Lista({ itens, marcador }: { itens: string[]; marcador: "good" | "bad" }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {itens.map((it, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-text">
          <span
            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
              marcador === "good" ? "bg-good" : "bg-bad"
            }`}
          />
          {it}
        </li>
      ))}
    </ul>
  );
}

function relatorioParaTexto(
  r: RelatorioResult,
  escopo: string,
  periodoRotulo: string,
): string {
  const linhas: string[] = [];
  linhas.push(`RELATORIO EXECUTIVO: ${escopo}`);
  linhas.push(`Cliente oculto · ${periodoRotulo}`);
  linhas.push("");
  linhas.push("SUMARIO EXECUTIVO");
  linhas.push(r.sumarioExecutivo);
  linhas.push("");
  linhas.push("DESTAQUES POSITIVOS");
  r.destaques.forEach((d) => linhas.push(`- ${d}`));
  linhas.push("");
  linhas.push("PONTOS DE ATENCAO");
  r.pontosAtencao.forEach((p) => linhas.push(`- ${p}`));
  linhas.push("");
  linhas.push("PLANO DE ACAO");
  r.planoAcao.forEach((b) => {
    linhas.push(`${b.janela}:`);
    b.acoes.forEach((a) => linhas.push(`  - ${a}`));
  });
  linhas.push("");
  linhas.push("CONCLUSAO");
  linhas.push(r.conclusao);
  return linhas.join("\n");
}
