import { useMemo, useState } from "react";
import { AlertTriangle, ChevronDown } from "lucide-react";
import { type Avaliacao, criteriosAtivos } from "../types";
import { unidades } from "../data/seed";
import { mapaComentario } from "../data/seed";
import { scoreAvaliacao } from "../data/metrics";
import { incoerenciasDaAvaliacao } from "../data/incoherence";
import { useCliente } from "../store/ClienteContext";
import { Badge } from "../components/Badge";
import { classeTextoNota, fmtData, fmtMoeda, fmtScore } from "../format";

const mapaUnidade = new Map(unidades.map((u) => [u.id, u]));

function classeNps(rec: number): { rotulo: string; tom: "good" | "warn" | "bad" } {
  if (rec >= 9) return { rotulo: "Promotor", tom: "good" };
  if (rec >= 7) return { rotulo: "Neutro", tom: "warn" };
  return { rotulo: "Detrator", tom: "bad" };
}

function rotuloComentario(chave: string): string {
  return chave.charAt(0).toUpperCase() + chave.slice(1);
}

export function Avaliacoes({ avaliacoes }: { avaliacoes: Avaliacao[] }) {
  const { cliente } = useCliente();
  const crits = criteriosAtivos(cliente);
  const mapaCom = mapaComentario[cliente.id] ?? {};

  const [expandida, setExpandida] = useState<string | null>(null);
  const [soIncoerentes, setSoIncoerentes] = useState(false);

  const linhas = useMemo(() => {
    const base = [...avaliacoes].sort((a, b) => b.data.localeCompare(a.data));
    if (!soIncoerentes) return base;
    return base.filter((a) => incoerenciasDaAvaliacao(a, crits, mapaCom).length > 0);
  }, [avaliacoes, soIncoerentes, crits, mapaCom]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-text">Avaliacoes</h2>
          <p className="mt-0.5 text-sm text-muted">
            {linhas.length} de {avaliacoes.length} visitas no recorte atual.
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={soIncoerentes}
            onChange={(e) => setSoIncoerentes(e.target.checked)}
            className="h-4 w-4 accent-[color:var(--brand)]"
          />
          Somente com incoerencia
        </label>
      </div>

      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[1fr_1.4fr_1fr_0.8fr_1.1fr_1.2fr_28px] gap-3 border-b border-border px-4 py-3 text-[11px] font-medium uppercase tracking-wide text-muted md:grid">
          <span>Avaliador</span>
          <span>Unidade</span>
          <span>Data</span>
          <span>Score</span>
          <span>Recomendacao</span>
          <span>Sinal</span>
          <span />
        </div>

        {linhas.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted">
            Nenhuma avaliacao corresponde ao filtro. Ajuste o recorte na barra superior.
          </p>
        ) : (
          <ul>
            {linhas.map((av) => (
              <Linha
                key={av.id}
                av={av}
                aberta={expandida === av.id}
                aoAlternar={() =>
                  setExpandida((atual) => (atual === av.id ? null : av.id))
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Linha({
  av,
  aberta,
  aoAlternar,
}: {
  av: Avaliacao;
  aberta: boolean;
  aoAlternar: () => void;
}) {
  const { cliente } = useCliente();
  const crits = criteriosAtivos(cliente);
  const mapaCom = mapaComentario[cliente.id] ?? {};

  const unidade = mapaUnidade.get(av.unidadeId);
  const score = scoreAvaliacao(av, crits);
  const incoerencias = incoerenciasDaAvaliacao(av, crits, mapaCom);
  const nps = classeNps(av.recomendacao);

  return (
    <li className="border-b border-border last:border-b-0">
      <button
        onClick={aoAlternar}
        aria-expanded={aberta}
        className="grid w-full grid-cols-2 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/50 md:grid-cols-[1fr_1.4fr_1fr_0.8fr_1.1fr_1.2fr_28px]"
      >
        <span className="metric text-sm text-text">{av.avaliadorRef}</span>
        <span className="truncate text-sm text-text">{unidade?.nome}</span>
        <span className="hidden text-sm text-muted md:block">{fmtData(av.data)}</span>
        <span className={`metric text-sm font-semibold ${classeTextoNota(score)}`}>
          {fmtScore(score)}
        </span>
        <span className="hidden items-center gap-2 md:flex">
          <span className="metric text-sm text-text">{av.recomendacao}</span>
          <Badge tom={nps.tom}>{nps.rotulo}</Badge>
        </span>
        <span className="hidden md:block">
          {incoerencias.length > 0 ? (
            <Badge tom="bad">
              <AlertTriangle size={12} />
              {incoerencias.length} incoerencia{incoerencias.length > 1 ? "s" : ""}
            </Badge>
          ) : (
            <Badge tom="neutro">Coerente</Badge>
          )}
        </span>
        <ChevronDown
          size={16}
          className={`justify-self-end text-muted transition-transform ${aberta ? "rotate-180" : ""}`}
        />
      </button>

      {aberta && <Detalhe av={av} />}
    </li>
  );
}

function Detalhe({ av }: { av: Avaliacao }) {
  const { cliente, correcoes } = useCliente();
  const crits = criteriosAtivos(cliente);
  const mapaCom = mapaComentario[cliente.id] ?? {};
  const incoerencias = incoerenciasDaAvaliacao(av, crits, mapaCom);

  const critsIncoerentes = new Set(
    incoerencias.filter((i) => i.regra === "criterio").map((i) => i.criterioId),
  );
  const evidencias = new Set(incoerencias.map((i) => i.evidencia));

  return (
    <div className="animate-fade-slide border-t border-border bg-surface-2/30 px-4 py-5">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-muted">
            Notas por criterio
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {crits.map((c) => {
              const nota = av.notas[c.id] ?? 0;
              const alerta = critsIncoerentes.has(c.id);
              return (
                <div
                  key={c.id}
                  className={`rounded-lg border px-2.5 py-2 ${
                    alerta ? "border-bad/50 bg-bad/5" : "border-border bg-surface"
                  }`}
                >
                  <p className="truncate text-[11px] text-muted" title={c.nome}>
                    {c.nome}
                  </p>
                  <p className={`metric text-lg font-semibold ${classeTextoNota(nota)}`}>
                    {nota}
                    <span className="ml-0.5 text-xs font-normal text-muted">/5</span>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
            <span>
              Recomendacao <span className="metric text-text">{av.recomendacao}/10</span>
            </span>
            <span>
              Ticket medio <span className="metric text-text">{fmtMoeda(av.ticketMedio)}</span>
            </span>
            <span>
              Permanencia <span className="metric text-text">{av.tempoPermanenciaMin} min</span>
            </span>
          </div>
        </div>

        <div>
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-muted">
            Comentarios do avaliador
          </p>
          <div className="flex flex-col gap-2.5">
            {Object.entries(av.comentarios).map(([chave, texto]) => {
              const textoEf = correcoes[`${av.id}:${chave}`] ?? texto;
              return (
                <Comentario
                  key={chave}
                  rotulo={rotuloComentario(chave)}
                  texto={textoEf}
                  alerta={evidencias.has(textoEf)}
                />
              );
            })}
          </div>

          {incoerencias.length > 0 && (
            <p className="mt-3 flex items-start gap-2 text-xs text-bad">
              <AlertTriangle size={13} className="mt-0.5 shrink-0" />
              {resumoIncoerencia(incoerencias)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Comentario({
  rotulo,
  texto,
  alerta,
}: {
  rotulo: string;
  texto: string;
  alerta: boolean;
}) {
  return (
    <div>
      <p className="text-[11px] text-muted">{rotulo}</p>
      <p
        className={`text-sm leading-snug ${
          alerta
            ? "rounded-md border-l-2 border-bad/60 bg-bad/5 px-2 py-1 italic text-bad"
            : "text-text"
        }`}
      >
        {alerta ? `"${texto}"` : texto}
      </p>
    </div>
  );
}

function resumoIncoerencia(
  incoerencias: { regra: string; categoriaRotulo: string; notaDada: number }[],
): string {
  const partes = incoerencias.map((i) =>
    i.regra === "nps"
      ? "recomendacao alta sobre uma experiencia fraca"
      : `${i.categoriaRotulo.toLowerCase()} com nota ${i.notaDada} contradita pelo comentario`,
  );
  return `Sinal detectado: ${partes.join("; ")}.`;
}
