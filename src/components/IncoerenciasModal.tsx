import { useEffect } from "react";
import { AlertTriangle, MapPin, X } from "lucide-react";
import type { Avaliacao, Unidade } from "../types";
import type { Incoerencia } from "../data/incoherence";
import type { IncoerenciaIA } from "../ai/aiService";
import { IncoherenceCard } from "./IncoherenceCard";
import { fmtData } from "../format";

function paraIA(inc: Incoerencia): IncoerenciaIA {
  if (inc.regra === "nps") {
    return {
      categoria: "Recomendacao x experiencia",
      notaDada: inc.notaDada,
      evidencia: inc.evidencia,
      explicacao:
        "A nota de recomendacao classificaria a visita como promotora, mas a experiencia relatada nao sustenta a leitura. Recomendamos tratar como detrator qualitativo.",
      gravidade: "alta",
    };
  }
  return {
    categoria: inc.categoriaRotulo,
    notaDada: inc.notaDada,
    evidencia: inc.evidencia,
    explicacao: `O criterio ${inc.categoriaRotulo.toLowerCase()} recebeu nota ${inc.notaDada}, mas o comentario do avaliador aponta o contrario.`,
    gravidade: inc.notaDada >= 5 ? "alta" : "media",
  };
}

export function IncoerenciasModal({
  incoerencias,
  avaliacoes,
  unidades,
  aoFechar,
}: {
  incoerencias: Incoerencia[];
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
  aoFechar: () => void;
}) {
  const mapaAv = new Map(avaliacoes.map((a) => [a.id, a]));
  const mapaUn = new Map(unidades.map((u) => [u.id, u]));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aoFechar]);

  return (
    <div
      data-print-hide
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Incoerencias detectadas"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={aoFechar} />

      <div className="relative flex max-h-[86vh] w-full max-w-2xl flex-col rounded-card border border-border bg-bg shadow-card">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-bad/10 text-bad">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-text">
                Incoerencias detectadas
              </h3>
              <p className="text-xs text-muted">
                {incoerencias.length} no recorte atual, entre nota e relato
              </p>
            </div>
          </div>
          <button
            onClick={aoFechar}
            aria-label="Fechar"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          {incoerencias.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              Nenhuma incoerencia neste recorte.
            </p>
          ) : (
            incoerencias.map((inc, i) => {
              const av = mapaAv.get(inc.avaliacaoId);
              const un = av && mapaUn.get(av.unidadeId);
              return (
                <div key={`${inc.avaliacaoId}-${i}`} className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-text">
                      <MapPin size={12} /> {un?.nome ?? "Unidade"}
                    </span>
                    {av && (
                      <>
                        <span>·</span>
                        <span className="metric">{av.avaliadorRef}</span>
                        <span>·</span>
                        <span>{fmtData(av.data)}</span>
                      </>
                    )}
                  </div>
                  <IncoherenceCard incoerencia={paraIA(inc)} />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
