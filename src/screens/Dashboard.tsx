import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  Check,
  ClipboardCheck,
  Pencil,
  Receipt,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { type Avaliacao, type Unidade, criteriosAtivos } from "../types";
import {
  evolucaoMensal,
  mediaPorCriterio,
  nps,
  rankingUnidades,
  scoreRede,
  ticketMedioRede,
  unidadesAvaliadas,
} from "../data/metrics";
import { problemasRecorrentes } from "../data/incoherence";
import { useCliente } from "../store/ClienteContext";
import { ChartCard } from "../components/ChartCard";
import { GraficoEditavel } from "../components/GraficoEditavel";
import { Heatmap } from "../components/Heatmap";
import { KpiTile } from "../components/KpiTile";
import { ScoreRing } from "../components/ScoreRing";
import { SeloMeta } from "../components/SeloMeta";
import { corDaNotaTema, type CoresResolvidas } from "../theme";
import { fmtMoeda, fmtNps, fmtScore } from "../format";

function abreviarCriterio(nome: string): string {
  const ignorar = new Set(["de", "do", "da", "e", "no", "na", "x"]);
  const palavra = nome.split(/\s+/).find((p) => !ignorar.has(p.toLowerCase())) ?? nome;
  return palavra.length > 9 ? `${palavra.slice(0, 8)}.` : palavra;
}

export function Dashboard({
  avaliacoes,
  unidades,
}: {
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
}) {
  const { cliente, cores } = useCliente();
  const crits = criteriosAtivos(cliente);

  const score = scoreRede(avaliacoes, crits);
  const npsValor = nps(avaliacoes);
  const medias = mediaPorCriterio(avaliacoes, crits);
  const evolucao = evolucaoMensal(avaliacoes, crits);
  const ranking = rankingUnidades(avaliacoes, unidades, crits);
  const problemas = problemasRecorrentes(avaliacoes);

  const radarData = crits.map((c) => ({
    criterio: abreviarCriterio(c.nome),
    valor: Number(medias[c.id].toFixed(2)),
    meta: c.meta,
  }));

  const evolucaoData = evolucao.map((e) => ({
    ...e,
    score: Number(e.score.toFixed(2)),
  }));

  const rankingData = ranking.map((r) => ({
    nome: r.unidade.nome.replace(/^(Sabore|VidaPlus|Lezard) /, ""),
    score: Number(r.score.toFixed(2)),
  }));

  const tooltipProps = {
    contentStyle: {
      background: cores.surface2,
      border: `1px solid ${cores.border}`,
      borderRadius: 10,
      color: cores.text,
      fontSize: 12,
    },
    labelStyle: { color: cores.muted },
    itemStyle: { color: cores.text },
  } as const;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-text">Visao geral</h2>
        <p className="mt-0.5 text-sm text-muted">Inteligencia de cliente oculto</p>
      </div>

      {/* Hero de score + KPIs de apoio */}
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1.55fr]">
        <div className="card flex items-center gap-5 p-5">
          <ScoreRing valor={score} cores={cores} size={104} />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Score geral da rede
            </p>
            <div className="mt-2">
              <SeloMeta valor={score} meta={cliente.metaGeral} />
            </div>
            <p className="mt-2.5 text-sm text-muted">
              {avaliacoes.length} avaliacoes em {unidadesAvaliadas(avaliacoes)} unidades
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <KpiTile icone={TrendingUp} rotulo="NPS" valor={fmtNps(npsValor)} />
          <KpiTile icone={ClipboardCheck} rotulo="Avaliacoes" valor={String(avaliacoes.length)} />
          <KpiTile icone={Building2} rotulo="Unidades" valor={String(unidadesAvaliadas(avaliacoes))} />
          <KpiTile
            icone={Receipt}
            rotulo="Ticket medio"
            valor={fmtMoeda(ticketMedioRede(avaliacoes))}
          />
        </div>
      </div>

      {/* Radar + Linha */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GraficoEditavel
          titulo="Perfil por criterio"
          descricao="Score medio por criterio, com a meta de cada um"
          dados={radarData}
          rotuloKey="criterio"
          campos={[{ key: "valor", rotulo: "Score", min: 0, max: 5, step: 0.1 }]}
          render={(d) => (
            <ResponsiveContainer width="100%" height={290}>
              <RadarChart data={d} outerRadius="70%">
                <PolarGrid stroke={cores.border} />
                <PolarAngleAxis dataKey="criterio" tick={{ fill: cores.muted, fontSize: 10 }} />
                <Radar name="Meta" dataKey="meta" stroke={cores.muted} strokeDasharray="4 3" fill="none" strokeWidth={1.5} />
                <Radar name="Score" dataKey="valor" stroke={cores.brandSoft} fill={cores.brand} fillOpacity={0.28} strokeWidth={2} />
                <Tooltip {...tooltipProps} formatter={(v: number) => fmtScore(v)} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        />

        <GraficoEditavel
          titulo="Evolucao do score"
          descricao="Score medio por mes, com a meta geral de referencia"
          dados={evolucaoData}
          rotuloKey="rotulo"
          campos={[{ key: "score", rotulo: "Score", min: 0, max: 5, step: 0.1 }]}
          render={(d) => (
            <ResponsiveContainer width="100%" height={290}>
              <LineChart data={d} margin={{ top: 10, right: 16, bottom: 0, left: -16 }}>
                <CartesianGrid stroke={cores.border} vertical={false} />
                <XAxis dataKey="rotulo" tick={{ fill: cores.muted, fontSize: 12 }} axisLine={{ stroke: cores.border }} tickLine={false} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: cores.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipProps} formatter={(v: number) => [fmtScore(v), "Score"]} />
                <ReferenceLine y={cliente.metaGeral} stroke={cores.muted} strokeDasharray="5 4" label={{ value: `Meta ${fmtScore(cliente.metaGeral)}`, position: "insideTopRight", fill: cores.muted, fontSize: 11 }} />
                <Line type="monotone" dataKey="score" stroke={cores.brandSoft} strokeWidth={2.5} dot={{ r: 4, fill: cores.brandSoft, strokeWidth: 0 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        />
      </div>

      {/* Ranking + Problemas recorrentes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GraficoEditavel
          titulo="Ranking de unidades"
          descricao="Score medio por unidade, comparado a meta geral"
          dados={rankingData}
          rotuloKey="nome"
          campos={[{ key: "score", rotulo: "Score", min: 0, max: 5, step: 0.1 }]}
          render={(d) => (
            <ul className="flex flex-col gap-3 pt-1">
              {[...d]
                .sort((a, b) => b.score - a.score)
                .map((r) => (
                  <li key={r.nome} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate text-text">{r.nome}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="metric font-semibold text-text">{fmtScore(r.score)}</span>
                        <SeloMeta valor={r.score} meta={cliente.metaGeral} compacto />
                      </div>
                    </div>
                    <Barra valor={r.score} meta={cliente.metaGeral} cor={corDaNotaTema(r.score, cores)} corMeta={cores.muted} />
                  </li>
                ))}
            </ul>
          )}
        />

        {problemas.length === 0 ? (
          <ChartCard titulo="Problemas recorrentes" descricao="Temas negativos mais citados nos comentarios">
            <p className="py-8 text-center text-sm text-muted">
              Nenhum tema negativo recorrente neste recorte.
            </p>
          </ChartCard>
        ) : (
          <GraficoEditavel
            titulo="Problemas recorrentes"
            descricao="Temas negativos mais citados nos comentarios"
            dados={problemas}
            rotuloKey="tema"
            campos={[{ key: "ocorrencias", rotulo: "Visitas", min: 0, step: 1 }]}
            render={(d) => (
              <ul className="flex flex-col gap-2">
                {d.map((p) => (
                  <li key={p.tema} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2/40 px-3 py-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-bad/10 text-bad">
                      <AlertTriangle size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text">{p.tema}</p>
                      <p className="text-xs text-muted">{p.categoria}</p>
                    </div>
                    <span className="metric shrink-0 text-sm font-semibold text-text">
                      {p.ocorrencias}
                      <span className="ml-1 text-xs font-normal text-muted">
                        {p.ocorrencias > 1 ? "visitas" : "visita"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          />
        )}
      </div>

      {/* Heatmap */}
      <HeatmapCard avaliacoes={avaliacoes} unidades={unidades} criterios={crits} cores={cores} />
    </div>
  );
}

/** Heatmap com edicao de valores nas celulas. */
function HeatmapCard({
  avaliacoes,
  unidades,
  criterios,
  cores,
}: {
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
  criterios: ReturnType<typeof criteriosAtivos>;
  cores: CoresResolvidas;
}) {
  const [editando, setEditando] = useState(false);
  const [over, setOver] = useState<Record<string, number>>({});
  const tem = Object.keys(over).length > 0;
  return (
    <ChartCard
      titulo="Unidade x criterio"
      descricao="Media de cada criterio por unidade. Quanto mais verde, melhor"
      acao={
        <div className="flex items-center gap-1">
          {tem && (
            <button
              onClick={() => setOver({})}
              title="Restaurar valores calculados"
              className="flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-muted transition-colors hover:text-text"
            >
              <RotateCcw size={13} /> Restaurar
            </button>
          )}
          <button
            onClick={() => setEditando((e) => !e)}
            className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
              editando ? "border-brand/40 bg-brand/15 text-text" : "border-border bg-surface text-muted hover:text-text"
            }`}
          >
            {editando ? <Check size={13} /> : <Pencil size={13} />}
            {editando ? "Concluir" : "Editar"}
          </button>
        </div>
      }
    >
      <Heatmap
        avaliacoes={avaliacoes}
        unidades={unidades}
        criterios={criterios}
        cores={cores}
        editando={editando}
        overrides={over}
        aoEditar={(k, v) => setOver((o) => ({ ...o, [k]: v }))}
      />
    </ChartCard>
  );
}

/** Barra horizontal com marcador de meta. */
function Barra({
  valor,
  meta,
  cor,
  corMeta,
}: {
  valor: number;
  meta: number;
  cor: string;
  corMeta: string;
}) {
  return (
    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full"
        style={{ width: `${(valor / 5) * 100}%`, backgroundColor: cor }}
      />
      <span
        className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full"
        style={{ left: `${(meta / 5) * 100}%`, backgroundColor: corMeta }}
        title={`Meta ${meta}`}
      />
    </div>
  );
}
