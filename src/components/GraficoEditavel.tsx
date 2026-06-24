import { type ReactNode, useState } from "react";
import { Check, Pencil, RotateCcw } from "lucide-react";
import { ChartCard } from "./ChartCard";

export interface CampoEditavel {
  key: string;
  rotulo: string;
  min?: number;
  max?: number;
  step?: number;
}

/**
 * Moldura de grafico com edicao de valores. O usuario clica em "Editar",
 * ajusta os numeros numa tabela e o grafico atualiza ao vivo. "Restaurar"
 * volta aos valores calculados. As edicoes valem para esta visualizacao
 * (nao alteram os dados de origem).
 *
 * As edicoes sao indexadas pelo rotulo da linha (rotuloKey), que e estavel
 * mesmo quando o recorte/filtro muda.
 */
export function GraficoEditavel<T extends object>({
  titulo,
  descricao,
  dados,
  rotuloKey,
  campos,
  render,
  className = "",
}: {
  titulo: string;
  descricao?: string;
  dados: T[];
  rotuloKey: keyof T;
  campos: CampoEditavel[];
  render: (dados: T[]) => ReactNode;
  className?: string;
}) {
  const [editando, setEditando] = useState(false);
  const [over, setOver] = useState<Record<string, number>>({});

  const editados = dados.map((d) => {
    const id = String(d[rotuloKey]);
    let novo = d;
    for (const c of campos) {
      const k = `${id}:${c.key}`;
      if (over[k] !== undefined) {
        if (novo === d) novo = { ...d };
        (novo as Record<string, unknown>)[c.key] = over[k];
      }
    }
    return novo;
  });

  const temOverride = Object.keys(over).length > 0;

  return (
    <ChartCard
      titulo={titulo}
      descricao={descricao}
      className={className}
      acao={
        <div className="flex items-center gap-1">
          {temOverride && (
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
      {render(editados)}

      {editando && (
        <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-3">
          <p className="text-[11px] text-muted">
            Arraste os controles ou digite para ajustar. O grafico muda ao vivo.
          </p>
          {editados.map((d) => {
            const id = String(d[rotuloKey]);
            return (
              <div key={id} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="w-full truncate text-xs font-medium text-text sm:w-36" title={id}>
                  {id}
                </span>
                <div className="flex flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  {campos.map((c) => {
                    const val = Number(d[c.key as keyof T]);
                    const max = c.max ?? Math.max(10, ...editados.map((x) => Number(x[c.key as keyof T])));
                    const setVal = (n: number) =>
                      setOver((o) => ({ ...o, [`${id}:${c.key}`]: n }));
                    return (
                      <div key={c.key} className="flex flex-1 items-center gap-2">
                        {campos.length > 1 && (
                          <span className="w-12 shrink-0 text-[10px] uppercase tracking-wide text-muted">
                            {c.rotulo}
                          </span>
                        )}
                        <input
                          type="range"
                          min={c.min ?? 0}
                          max={max}
                          step={c.step ?? 1}
                          value={val}
                          onChange={(e) => setVal(Number(e.target.value))}
                          className="h-1.5 flex-1 cursor-pointer accent-[color:var(--brand)]"
                        />
                        <input
                          type="number"
                          min={c.min}
                          max={c.max}
                          step={c.step ?? 1}
                          value={val}
                          onChange={(e) => setVal(Number(e.target.value))}
                          className="metric w-16 shrink-0 rounded border border-border bg-surface px-2 py-1 text-right text-text focus:border-brand-soft"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}
