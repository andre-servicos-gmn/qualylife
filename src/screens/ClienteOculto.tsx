import { useMemo, useState } from "react";
import { ChevronDown, Store } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AREAS,
  type DonutPergunta,
  type Filtros,
  LOJAS,
  MESES,
  comentarios,
  mediaGeral,
  porArea,
  porMes,
  porPergunta,
  porUnidade,
  qtdLojas,
  type SerieVisita,
} from "../data/conformidade";
import { useCliente } from "../store/ClienteContext";
import type { CoresResolvidas } from "../theme";
import { textoContraste } from "../theme";
import { ChartCard } from "../components/ChartCard";
import {
  type CampoEditavel,
  GraficoEditavel,
} from "../components/GraficoEditavel";

function pct(n: number): string {
  return `${n.toFixed(1).replace(".", ",")}%`;
}

const CAMPOS_VISITA: CampoEditavel[] = [
  { key: "v1", rotulo: "Visita 1", min: 0, max: 100, step: 1 },
  { key: "v2", rotulo: "Visita 2", min: 0, max: 100, step: 1 },
];

// Fatias nao-conformes em cinza (como no modelo: marca + cinza claro).
const COR_NAO = "#D1D5DB";
const COR_NA = "#9CA3AF";

export function ClienteOculto() {
  const { cores } = useCliente();
  const [filtros, setFiltros] = useState<Filtros>({
    loja: "todas",
    mes: "todos",
    visita: "todas",
  });

  const dados = useMemo(
    () => ({
      media: mediaGeral(filtros),
      lojas: qtdLojas(filtros),
      mes: porMes(filtros),
      unidade: porUnidade(filtros),
      area: porArea(filtros),
      perguntas: porPergunta(filtros),
    }),
    [filtros],
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-text">
          Painel de conformidade
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Checklist de cliente oculto por loja, area e pergunta, com comparativo
          entre os ciclos de visita.
        </p>
      </div>

      {/* Faixa de KPIs + filtros */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div
          className="flex items-center gap-6 rounded-card px-6 py-4"
          style={{ backgroundColor: cores.brand, color: textoContraste(cores.brand) }}
        >
          <div>
            <p className="metric text-3xl font-bold leading-none">{pct(dados.media)}</p>
            <p className="mt-1 text-xs opacity-80">Media da nota</p>
          </div>
          <div className="h-10 w-px opacity-30" style={{ backgroundColor: textoContraste(cores.brand) }} />
          <div>
            <p className="metric text-3xl font-bold leading-none">{dados.lojas}</p>
            <p className="mt-1 flex items-center gap-1 text-xs opacity-80">
              <Store size={12} /> Lojas
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-3 rounded-card border border-border bg-surface px-4 py-3">
          <Select
            rotulo="Loja"
            valor={filtros.loja}
            aoMudar={(loja) => setFiltros((f) => ({ ...f, loja }))}
            opcoes={[{ valor: "todas", rotulo: "Todas" }, ...LOJAS.map((l) => ({ valor: l, rotulo: l }))]}
          />
          <Select
            rotulo="Visita"
            valor={filtros.visita}
            aoMudar={(visita) => setFiltros((f) => ({ ...f, visita }))}
            opcoes={[
              { valor: "todas", rotulo: "Todas" },
              { valor: "1", rotulo: "Visita 1" },
              { valor: "2", rotulo: "Visita 2" },
            ]}
          />
          <Select
            rotulo="Mes"
            valor={filtros.mes}
            aoMudar={(mes) => setFiltros((f) => ({ ...f, mes }))}
            opcoes={[{ valor: "todos", rotulo: "Todos" }, ...MESES.map((m) => ({ valor: m.id, rotulo: m.rotulo }))]}
          />
        </div>
      </div>

      {/* Barras agrupadas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GraficoEditavel
          titulo="Media de nota por mes"
          descricao="Comparativo Visita 1 e Visita 2"
          dados={dados.mes}
          rotuloKey="rotulo"
          campos={CAMPOS_VISITA}
          render={(d) => <Barras dados={d} cores={cores} rotulos />}
        />
        <GraficoEditavel
          titulo="Media de nota por area"
          descricao="Comparativo por eixo de avaliacao"
          dados={dados.area}
          rotuloKey="rotulo"
          campos={CAMPOS_VISITA}
          render={(d) => <Barras dados={d} cores={cores} curto />}
        />
      </div>

      <GraficoEditavel
        titulo="Media de nota por unidade"
        descricao="Comparativo Visita 1 e Visita 2 por loja"
        dados={dados.unidade}
        rotuloKey="rotulo"
        campos={CAMPOS_VISITA}
        render={(d) => (
          <div className="overflow-x-auto">
            <div style={{ minWidth: Math.max(640, d.length * 70) }}>
              <Barras dados={d} cores={cores} altura={260} />
            </div>
          </div>
        )}
      />

      {/* Pizzas por pergunta, agrupadas por area */}
      <GraficoEditavel
        titulo="Resultado por pergunta"
        descricao="Percentual de conformidade (Sim) por pergunta"
        dados={dados.perguntas}
        rotuloKey="texto"
        campos={[{ key: "sim", rotulo: "Sim %", min: 0, max: 100, step: 1 }]}
        render={(d) => (
          <div className="flex flex-col gap-4">
            {AREAS.map((area) => {
              const perguntas = d.filter((p) => p.area === area.id);
              if (perguntas.length === 0) return null;
              return (
                <div key={area.id}>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                    {area.nome}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {perguntas.map((p) => (
                      <PizzaCard key={p.id} d={p} cores={cores} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      />

      {/* Comentarios */}
      <ChartCard titulo="Comentarios dos avaliadores" descricao="Relatos abertos por unidade">
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-2/50 text-[11px] uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">Unidade</th>
                <th className="px-3 py-2 font-medium">Comentario</th>
              </tr>
            </thead>
            <tbody>
              {comentarios.map((c, i) => (
                <tr key={i} className="border-b border-border last:border-b-0">
                  <td className="whitespace-nowrap px-3 py-2.5 align-top font-medium text-text">
                    {c.loja}
                  </td>
                  <td className="px-3 py-2.5 align-top text-muted">{c.texto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}

function Barras({
  dados,
  cores,
  curto = false,
  rotulos = false,
  altura = 240,
}: {
  dados: SerieVisita[];
  cores: CoresResolvidas;
  curto?: boolean;
  rotulos?: boolean;
  altura?: number;
}) {
  const data = dados.map((d) => ({
    rotulo: curto ? d.rotulo.replace(/^\d+\.\s*/, "") : d.rotulo,
    v1: Number(d.v1.toFixed(1)),
    v2: Number(d.v2.toFixed(1)),
  }));
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={data} margin={{ top: 16, right: 8, bottom: curto ? 8 : 0, left: -20 }}>
        <CartesianGrid stroke={cores.border} vertical={false} />
        <XAxis
          dataKey="rotulo"
          tick={{ fill: cores.muted, fontSize: 10 }}
          axisLine={{ stroke: cores.border }}
          tickLine={false}
          interval={0}
          angle={curto ? -12 : 0}
          textAnchor={curto ? "end" : "middle"}
          height={curto ? 48 : 30}
        />
        <YAxis domain={[0, 100]} tick={{ fill: cores.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: cores.surface2, border: `1px solid ${cores.border}`, borderRadius: 10, color: cores.text, fontSize: 12 }}
          formatter={(v: number) => pct(v)}
          cursor={{ fill: cores.surface2 }}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: cores.muted }} iconType="circle" />
        <Bar dataKey="v1" name="Visita 1" fill={cores.brand} radius={[3, 3, 0, 0]} maxBarSize={26}>
          {rotulos && <LabelList dataKey="v1" position="top" formatter={(v: number) => Math.round(v)} style={{ fill: cores.muted, fontSize: 10, fontFamily: "JetBrains Mono, monospace" }} />}
        </Bar>
        <Bar dataKey="v2" name="Visita 2" fill={cores.muted} radius={[3, 3, 0, 0]} maxBarSize={26}>
          {rotulos && <LabelList dataKey="v2" position="top" formatter={(v: number) => Math.round(v)} style={{ fill: cores.muted, fontSize: 10, fontFamily: "JetBrains Mono, monospace" }} />}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function PizzaCard({ d, cores }: { d: DonutPergunta; cores: CoresResolvidas }) {
  // "Nao" e derivado do "Sim" editado, para o total fechar em 100%.
  const nao = Math.max(0, 100 - d.sim - d.na);
  const fatias = [
    { nome: "Sim", valor: d.sim, cor: cores.brand },
    { nome: "Nao", valor: nao, cor: COR_NAO },
    ...(d.na > 0.5 ? [{ nome: "N.A.", valor: d.na, cor: COR_NA }] : []),
  ].filter((f) => f.valor > 0);

  return (
    <div className="card flex flex-col p-3">
      <p
        className="line-clamp-2 min-h-[2rem] text-xs font-medium leading-snug text-text"
        title={d.texto}
      >
        {d.texto}
      </p>
      <div className="flex items-center gap-2">
        <ResponsiveContainer width={118} height={108}>
          <PieChart>
            <Pie
              data={fatias}
              dataKey="valor"
              nameKey="nome"
              cx="50%"
              cy="50%"
              outerRadius={48}
              startAngle={90}
              endAngle={-270}
              stroke={cores.surface}
              strokeWidth={2}
              isAnimationActive={false}
              labelLine={false}
              label={(p: { index: number; value: number } & Record<string, number>) =>
                rotuloFatia(p, cores)
              }
            >
              {fatias.map((f) => (
                <Cell key={f.nome} fill={f.cor} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: cores.surface2, border: `1px solid ${cores.border}`, borderRadius: 10, color: cores.text, fontSize: 12 }}
              formatter={(v: number, n) => [pct(v), String(n)]}
            />
          </PieChart>
        </ResponsiveContainer>
        <ul className="flex min-w-0 flex-1 flex-col gap-1 text-[11px] text-muted">
          <li className="flex items-center justify-between gap-2">
            <Legenda cor={cores.brand} rotulo="Sim" />
            <span className="metric text-text">{pct(d.sim)}</span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <Legenda cor={COR_NAO} rotulo="Nao" />
            <span className="metric text-text">{pct(nao)}</span>
          </li>
          {d.na > 0.5 && (
            <li className="flex items-center justify-between gap-2">
              <Legenda cor={COR_NA} rotulo="N.A." />
              <span className="metric text-text">{pct(d.na)}</span>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

/** Rotulo de % dentro da fatia (apenas para fatias relevantes). */
function rotuloFatia(
  p: { index: number; value: number } & Record<string, number>,
  cores: CoresResolvidas,
) {
  const { cx, cy, midAngle, innerRadius, outerRadius, value, index } = p;
  if (value < 7) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55 + 8;
  const rad = (-midAngle * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);
  const cor = index === 0 ? textoContraste(cores.brand) : "#1f2937";
  return (
    <text
      x={x}
      y={y}
      fill={cor}
      fontSize={10}
      fontWeight={600}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily="JetBrains Mono, monospace"
    >
      {Math.round(value)}%
    </text>
  );
}

function Legenda({ cor, rotulo }: { cor: string; rotulo: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cor }} />
      {rotulo}
    </span>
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
