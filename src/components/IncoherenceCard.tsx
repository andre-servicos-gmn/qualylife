import { Sparkles, Unlink } from "lucide-react";
import type { Gravidade, IncoerenciaIA } from "../ai/aiService";
import { Badge } from "./Badge";

/**
 * ELEMENTO-ASSINATURA.
 *
 * Mostra lado a lado a nota declarada (alta, em mono, cor --good) e a
 * evidencia contraditoria (citacao literal do comentario, cor --bad),
 * com um conector de tensao no meio. Abaixo, a explicacao da IA e o selo
 * de gravidade. E aqui que mora o momento "uau" da demo.
 */
export function IncoherenceCard({
  incoerencia,
}: {
  incoerencia: IncoerenciaIA;
}) {
  const { categoria, notaDada, evidencia, explicacao, gravidade } = incoerencia;
  const escala = notaDada > 5 ? 10 : 5;

  return (
    <article className="card relative overflow-hidden">
      {/* Barra de acento: tensao do verde (nota) ao vermelho (evidencia). */}
      <div
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{
          background:
            "linear-gradient(90deg, var(--good) 0%, var(--warn) 50%, var(--bad) 100%)",
        }}
      />

      <div className="grid items-stretch md:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.5fr)]">
        {/* Esquerda: nota declarada */}
        <div className="flex flex-col justify-center gap-1.5 p-5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Nota declarada
          </span>
          <div className="flex items-baseline gap-1">
            <span className="metric text-5xl font-bold leading-none text-good">
              {notaDada}
            </span>
            <span className="metric text-lg text-good/50">/{escala}</span>
          </div>
          <span className="text-sm font-medium text-text">{categoria}</span>
        </div>

        {/* Meio: conector de tensao */}
        <Conector />

        {/* Direita: evidencia contraditoria */}
        <div className="flex flex-col justify-center gap-2 border-t border-border p-5 md:border-l md:border-t-0">
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
            O que o avaliador escreveu
          </span>
          <blockquote className="border-l-2 border-bad/60 pl-3 text-[15px] italic leading-snug text-bad">
            {`"${evidencia}"`}
          </blockquote>
        </div>
      </div>

      {/* Rodape: explicacao da IA + selo de gravidade */}
      <div className="flex flex-col gap-3 border-t border-border bg-surface-2/40 p-4 sm:flex-row sm:items-start">
        <Sparkles size={16} className="mt-0.5 hidden shrink-0 text-brand-soft sm:block" />
        <p className="flex-1 text-sm leading-relaxed text-muted">{explicacao}</p>
        <div className="shrink-0">
          <SeloGravidade gravidade={gravidade} />
        </div>
      </div>
    </article>
  );
}

function Conector() {
  return (
    <div className="relative flex items-center justify-center px-3 py-3 md:px-4 md:py-0">
      {/* Linha quebrada (apenas desktop). */}
      <span
        className="absolute left-0 top-1/2 hidden h-px w-full -translate-y-1/2 md:block"
        style={{
          background:
            "repeating-linear-gradient(90deg, var(--border) 0 6px, transparent 6px 12px)",
        }}
      />
      <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-bad/40 bg-bad/10 text-bad">
        <Unlink size={18} />
      </span>
    </div>
  );
}

function SeloGravidade({ gravidade }: { gravidade: Gravidade }) {
  if (gravidade === "alta") return <Badge tom="bad">Gravidade alta</Badge>;
  if (gravidade === "media") return <Badge tom="warn">Gravidade media</Badge>;
  return <Badge tom="neutro">Gravidade baixa</Badge>;
}
