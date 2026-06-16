import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, X } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import {
  type Avaliacao,
  type Cliente,
  type Criterio,
  criteriosAtivos,
  type Unidade,
} from "../types";
import {
  evolucaoMensal,
  mediaPorCriterio,
  nps,
  rankingUnidades,
  scoreRede,
  unidadesAvaliadas,
} from "../data/metrics";
import { problemasRecorrentes } from "../data/incoherence";
import { useCliente } from "../store/ClienteContext";
import { corDaNotaTema, type CoresResolvidas } from "../theme";
import { ThemeScope } from "./ThemeScope";
import { BrandMark } from "./BrandMark";
import { Heatmap } from "./Heatmap";
import { ScoreRing } from "./ScoreRing";
import { SeloMeta } from "./SeloMeta";
import { MarcaQualylife } from "./Logo";
import { fmtNps, fmtScore } from "../format";

// ---------------------------------------------------------------------------
// Selecao dos principais comentarios (voz do avaliador), variando as unidades.
// ---------------------------------------------------------------------------
interface ComentarioSel {
  unidade: string;
  ref: string;
  texto: string;
}

function principaisComentarios(avs: Avaliacao[], unidades: Unidade[]): ComentarioSel[] {
  const mapU = new Map(unidades.map((u) => [u.id, u.nome]));
  const todos = avs.flatMap((av) =>
    Object.values(av.comentarios)
      .filter((t) => t && t.length > 24)
      .map((texto) => ({
        unidade: mapU.get(av.unidadeId) ?? "",
        ref: av.avaliadorRef,
        texto,
        len: texto.length,
      })),
  );
  todos.sort((a, b) => b.len - a.len);
  const escolhidos: ComentarioSel[] = [];
  const porUnidade: Record<string, number> = {};
  for (const c of todos) {
    if ((porUnidade[c.unidade] ?? 0) >= 2) continue;
    escolhidos.push({ unidade: c.unidade, ref: c.ref, texto: c.texto });
    porUnidade[c.unidade] = (porUnidade[c.unidade] ?? 0) + 1;
    if (escolhidos.length >= 6) break;
  }
  return escolhidos;
}

// ---------------------------------------------------------------------------
// SWOT gerada a partir dos dados do recorte.
// ---------------------------------------------------------------------------
interface Swot {
  forcas: string[];
  fraquezas: string[];
  oportunidades: string[];
  ameacas: string[];
}

function gerarSwot(
  cliente: Cliente,
  avaliacoes: Avaliacao[],
  unidades: Unidade[],
  crits: Criterio[],
): Swot {
  const medias = mediaPorCriterio(avaliacoes, crits);
  const ranking = rankingUnidades(avaliacoes, unidades, crits);
  const evol = evolucaoMensal(avaliacoes, crits);
  const problemas = problemasRecorrentes(avaliacoes);
  const npsV = nps(avaliacoes);

  const comGap = crits.map((c) => ({ nome: c.nome, media: medias[c.id], gap: medias[c.id] - c.meta }));
  const acima = [...comGap].filter((x) => x.gap >= 0).sort((a, b) => b.gap - a.gap);
  const abaixo = [...comGap].filter((x) => x.gap < 0).sort((a, b) => a.gap - b.gap);
  const melhorCrit = [...comGap].sort((a, b) => b.media - a.media)[0];
  const piorCrit = [...comGap].sort((a, b) => a.media - b.media)[0];
  const melhorU = ranking[0];
  const piorU = ranking[ranking.length - 1];
  const melhora = evol.length >= 2 && evol[evol.length - 1].score > evol[evol.length - 2].score;

  const forcas: string[] = [];
  acima.slice(0, 2).forEach((x) => forcas.push(`${x.nome} acima da meta, com media ${fmtScore(x.media)}.`));
  if (forcas.length === 0 && melhorCrit) forcas.push(`${melhorCrit.nome} e o ponto mais forte, com media ${fmtScore(melhorCrit.media)}.`);
  if (melhorU) forcas.push(`${melhorU.unidade.nome} lidera o desempenho, com ${fmtScore(melhorU.score)}.`);
  if (npsV > 0) forcas.push(`NPS positivo (${fmtNps(npsV)}), com clientes propensos a recomendar.`);

  const fraquezas: string[] = [];
  abaixo.slice(0, 2).forEach((x) => fraquezas.push(`${x.nome} abaixo da meta, com media ${fmtScore(x.media)}.`));
  if (fraquezas.length === 0 && piorCrit) fraquezas.push(`${piorCrit.nome} e o criterio mais fraco, com media ${fmtScore(piorCrit.media)}.`);
  if (piorU && ranking.length > 1) fraquezas.push(`${piorU.unidade.nome} fica atras das demais unidades (${fmtScore(piorU.score)}).`);

  const oportunidades: string[] = [];
  const quase = [...abaixo].filter((x) => x.gap >= -0.5).sort((a, b) => b.gap - a.gap);
  if (quase[0]) oportunidades.push(`${quase[0].nome} esta perto da meta; um ajuste pequeno ja entrega o alvo.`);
  if (melhora) oportunidades.push("A tendencia recente e de melhora; manter o ritmo consolida o ganho.");
  if (problemas[0]) oportunidades.push(`Enderecar ${problemas[0].tema.toLowerCase()} eleva a percepcao de forma rapida.`);
  if (melhorU && ranking.length > 1) oportunidades.push(`Replicar as praticas de ${melhorU.unidade.nome} nas demais unidades.`);

  const ameacas: string[] = [];
  if (!melhora && evol.length >= 2) ameacas.push("Queda no ultimo periodo; sem acao, o resultado pode regredir.");
  if (piorU && piorU.score < cliente.metaGeral - 0.5) ameacas.push(`${piorU.unidade.nome} segue distante da meta e puxa a media para baixo.`);
  if (npsV < 20) ameacas.push("NPS ainda modesto; experiencias negativas podem virar detratores.");
  if (problemas[0]) ameacas.push(`${problemas[0].tema} recorrente pode desgastar a marca se nao for tratado.`);
  if (ameacas.length === 0) ameacas.push("Concorrentes podem capturar clientes insatisfeitos com os pontos mais fracos.");

  return {
    forcas: forcas.slice(0, 3),
    fraquezas: fraquezas.slice(0, 3),
    oportunidades: oportunidades.slice(0, 3),
    ameacas: ameacas.slice(0, 3),
  };
}

export function ModoApresentacao({
  avaliacoes,
  unidades,
  periodoRotulo,
  aoFechar,
}: {
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
  periodoRotulo: string;
  aoFechar: () => void;
}) {
  const { cliente, cores } = useCliente();
  const crits = criteriosAtivos(cliente);
  const ref = useRef<HTMLDivElement>(null);
  const [indice, setIndice] = useState(0);

  const score = scoreRede(avaliacoes, crits);
  const medias = mediaPorCriterio(avaliacoes, crits);
  const ranking = rankingUnidades(avaliacoes, unidades, crits);
  const swot = gerarSwot(cliente, avaliacoes, unidades, crits);
  const comentarios = principaisComentarios(avaliacoes, unidades);

  const radarData = crits.map((c) => ({
    criterio: c.nome.split(/\s+/)[0],
    valor: Number(medias[c.id].toFixed(2)),
    meta: c.meta,
  }));

  const slides = [
    <Capa key="capa" cliente={cliente} periodoRotulo={periodoRotulo} total={avaliacoes.length} />,
    <VisaoGeral key="visao" score={score} cores={cores} npsV={nps(avaliacoes)} total={avaliacoes.length} uns={unidadesAvaliadas(avaliacoes)} meta={cliente.metaGeral} />,
    <Desempenho key="desemp" radarData={radarData} cores={cores} ranking={ranking} meta={cliente.metaGeral} avaliacoes={avaliacoes} unidades={unidades} crits={crits} />,
    <Comentarios key="coment" lista={comentarios} />,
    <SwotSlide key="swot" swot={swot} />,
  ];
  const total = slides.length;

  useEffect(() => {
    ref.current?.requestFullscreen?.().catch(() => {});
    const onFs = () => {
      if (!document.fullscreenElement) aoFechar();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") setIndice((i) => Math.min(i + 1, total - 1));
      else if (e.key === "ArrowLeft") setIndice((i) => Math.max(i - 1, 0));
      else if (e.key === "Escape") aoFechar();
    };
    document.addEventListener("fullscreenchange", onFs);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [aoFechar, total]);

  const ir = (delta: number) => setIndice((i) => Math.max(0, Math.min(total - 1, i + delta)));

  return (
    <div ref={ref} className="fixed inset-0 z-[60]" data-print-hide>
      <ThemeScope brand={cliente.brand} className="relative flex h-full w-full flex-col">
        <div className="flex items-center justify-between px-8 py-5">
          <MarcaQualylife size="sm" />
          <div className="flex items-center gap-4">
            <span className="metric text-sm text-muted">{indice + 1} / {total}</span>
            <button onClick={aoFechar} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:text-text">
              <X size={15} /> Sair da apresentacao
            </button>
          </div>
        </div>

        <div className="relative flex-1 overflow-y-auto">
          <div key={indice} className="mx-auto flex min-h-full max-w-[1100px] animate-fade-slide flex-col justify-center px-10 py-6">
            {slides[indice]}
          </div>

          {indice > 0 && (
            <button aria-label="Slide anterior" onClick={() => ir(-1)} className="group absolute inset-y-0 left-0 flex w-16 items-center justify-center text-muted hover:bg-surface-2/30">
              <ChevronLeft size={28} className="opacity-40 group-hover:opacity-100" />
            </button>
          )}
          {indice < total - 1 && (
            <button aria-label="Proximo slide" onClick={() => ir(1)} className="group absolute inset-y-0 right-0 flex w-16 items-center justify-center text-muted hover:bg-surface-2/30">
              <ChevronRight size={28} className="opacity-40 group-hover:opacity-100" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 py-5">
          {slides.map((_, i) => (
            <button key={i} aria-label={`Ir para o slide ${i + 1}`} onClick={() => setIndice(i)} className={`h-2 rounded-full transition-all ${i === indice ? "w-8 bg-brand" : "w-2 bg-surface-2"}`} />
          ))}
        </div>
      </ThemeScope>
    </div>
  );
}

function SlideHeader({ eyebrow, titulo, sub }: { eyebrow: string; titulo: string; sub?: string }) {
  return (
    <div className="mb-7">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-soft">{eyebrow}</p>
      <h2 className="mt-1.5 font-display text-3xl font-bold text-text">{titulo}</h2>
      {sub && <p className="mt-1 text-base text-muted">{sub}</p>}
    </div>
  );
}

// Capa ---------------------------------------------------------------------
function Capa({
  cliente,
  periodoRotulo,
  total,
}: {
  cliente: Cliente;
  periodoRotulo: string;
  total: number;
}) {
  return (
    <div className="flex flex-col items-center gap-7 text-center">
      <span className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-muted">
        Relatorio de cliente oculto
      </span>
      <BrandMark brand={cliente.brand} size="xl" />
      <div>
        <h1 className="font-display text-4xl font-bold text-text">Devolutiva de resultados</h1>
        <p className="mt-3 text-lg text-muted">{periodoRotulo} · {total} visitas avaliadas</p>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm text-muted">
        Conduzido por <MarcaQualylife size="sm" />
      </div>
    </div>
  );
}

// 01 -----------------------------------------------------------------------
function VisaoGeral({
  score,
  cores,
  npsV,
  total,
  uns,
  meta,
}: {
  score: number;
  cores: CoresResolvidas;
  npsV: number;
  total: number;
  uns: number;
  meta: number;
}) {
  return (
    <div>
      <SlideHeader
        eyebrow="01 · Visao geral do periodo"
        titulo="Resultados do periodo"
        sub="Indicadores consolidados das visitas de cliente oculto"
      />

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-border bg-surface p-8">
          <ScoreRing valor={score} cores={cores} size={150} />
          <SeloMeta valor={score} meta={meta} />
          <p className="text-xs uppercase tracking-wide text-muted">Score geral</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <KpiGrande rotulo="NPS" valor={fmtNps(npsV)} />
          <KpiGrande rotulo="Visitas" valor={String(total)} />
          <KpiGrande rotulo="Unidades" valor={String(uns)} />
          <div className="rounded-card border border-border bg-surface-2/40 p-6 sm:col-span-3">
            <p className="text-base leading-relaxed text-text">
              O score geral fica em <span className="metric font-semibold">{fmtScore(score)}</span> de 5,
              {score >= meta ? " acima da meta definida para o periodo." : " ainda abaixo da meta definida para o periodo."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiGrande({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-6">
      <p className="metric text-4xl font-bold text-text">{valor}</p>
      <p className="mt-2 text-sm uppercase tracking-wide text-muted">{rotulo}</p>
    </div>
  );
}

// 02 -----------------------------------------------------------------------
function Desempenho({
  radarData,
  cores,
  ranking,
  meta,
  avaliacoes,
  unidades,
  crits,
}: {
  radarData: { criterio: string; valor: number; meta: number }[];
  cores: CoresResolvidas;
  ranking: { unidade: Unidade; score: number }[];
  meta: number;
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
  crits: Criterio[];
}) {
  return (
    <div>
      <SlideHeader eyebrow="02 · Desempenho geral" titulo="Desempenho geral" sub="Por criterio e por unidade, frente a meta" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-card border border-border bg-surface p-5">
          <p className="mb-2 text-sm font-semibold text-text">Perfil por criterio</p>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData} outerRadius="72%">
              <PolarGrid stroke={cores.border} />
              <PolarAngleAxis dataKey="criterio" tick={{ fill: cores.muted, fontSize: 11 }} />
              <Radar name="Meta" dataKey="meta" stroke={cores.muted} strokeDasharray="4 3" fill="none" strokeWidth={1.5} />
              <Radar name="Score" dataKey="valor" stroke={cores.brandSoft} fill={cores.brand} fillOpacity={0.3} strokeWidth={2.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-card border border-border bg-surface p-5">
          <p className="mb-3 text-sm font-semibold text-text">Ranking de unidades</p>
          <ul className="flex flex-col gap-3">
            {ranking.map((r) => (
              <li key={r.unidade.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text">{r.unidade.nome}</span>
                  <span className="flex items-center gap-2">
                    <span className="metric font-semibold text-text">{fmtScore(r.score)}</span>
                    <SeloMeta valor={r.score} meta={meta} compacto />
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full" style={{ width: `${(r.score / 5) * 100}%`, backgroundColor: corDaNotaTema(r.score, cores) }} />
                  <span className="absolute top-0 h-full w-0.5" style={{ left: `${(meta / 5) * 100}%`, backgroundColor: cores.muted }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-5 rounded-card border border-border bg-surface p-5">
        <p className="mb-3 text-sm font-semibold text-text">Mapa de calor unidade x criterio</p>
        <Heatmap avaliacoes={avaliacoes} unidades={unidades} criterios={crits} cores={cores} />
      </div>
    </div>
  );
}

// 03 -----------------------------------------------------------------------
function Comentarios({ lista }: { lista: ComentarioSel[] }) {
  return (
    <div>
      <SlideHeader eyebrow="03 · Principais comentarios" titulo="Principais comentarios" sub="O que os avaliadores registraram nas visitas" />
      {lista.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-lg text-muted">
          Sem comentarios registrados neste recorte.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {lista.map((c, i) => (
            <figure key={i} className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
              <Quote size={20} className="text-brand-soft" />
              <blockquote className="text-[15px] leading-relaxed text-text">{c.texto}</blockquote>
              <figcaption className="mt-auto flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-text">{c.unidade}</span>
                <span>·</span>
                <span className="metric">{c.ref}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

// 04 -----------------------------------------------------------------------
const PAD = {
  tl: "pl-5 pt-5 pr-10 pb-10",
  tr: "pr-5 pt-5 pl-10 pb-10",
  bl: "pl-5 pb-5 pr-10 pt-10",
  br: "pr-5 pb-5 pl-10 pt-10",
} as const;

const PONTO = { good: "bg-good", warn: "bg-warn", bad: "bg-bad", brand: "bg-brand-soft" } as const;
const TEXTO = { good: "text-good", warn: "text-warn", bad: "text-bad", brand: "text-brand-soft" } as const;

function SwotSlide({ swot }: { swot: Swot }) {
  return (
    <div>
      <SlideHeader eyebrow="04 · Analise SWOT" titulo="Analise SWOT" sub="Forcas, fraquezas, oportunidades e ameacas do periodo" />
      <div className="relative">
        <div className="grid grid-cols-2 gap-4">
          <Quadrante titulo="Pontos fortes" tom="good" pos="tl" itens={swot.forcas} />
          <Quadrante titulo="Pontos fracos" tom="warn" pos="tr" itens={swot.fraquezas} />
          <Quadrante titulo="Oportunidades" tom="brand" pos="bl" itens={swot.oportunidades} />
          <Quadrante titulo="Ameacas" tom="bad" pos="br" itens={swot.ameacas} />
        </div>
        <SwotCubo />
      </div>
    </div>
  );
}

function SwotCubo() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 grid-cols-2 grid-rows-2 overflow-hidden rounded-2xl border-2 border-border bg-bg shadow-card">
      <Letra letra="S" tom="good" className="border-b border-r border-border" />
      <Letra letra="W" tom="warn" className="border-b border-border" />
      <Letra letra="O" tom="brand" className="border-r border-border" />
      <Letra letra="T" tom="bad" />
    </div>
  );
}

function Letra({ letra, tom, className = "" }: { letra: string; tom: keyof typeof TEXTO; className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <span className={`font-display text-xl font-bold ${TEXTO[tom]}`}>{letra}</span>
    </div>
  );
}

function Quadrante({
  titulo,
  tom,
  pos,
  itens,
}: {
  titulo: string;
  tom: keyof typeof TEXTO;
  pos: keyof typeof PAD;
  itens: string[];
}) {
  return (
    <div className={`rounded-card border border-border bg-surface ${PAD[pos]}`}>
      <h3 className="flex items-center gap-2 font-display text-base font-bold text-text">
        <span className={`h-2.5 w-2.5 rounded-sm ${PONTO[tom]}`} />
        {titulo}
      </h3>
      <ul className="mt-2.5 flex flex-col gap-2">
        {itens.map((it, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-snug text-text">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${PONTO[tom]}`} />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
