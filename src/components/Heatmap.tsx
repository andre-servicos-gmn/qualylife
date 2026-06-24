import type { Avaliacao, Criterio, Unidade } from "../types";
import { matrizUnidadeCriterio } from "../data/metrics";
import { corDaNotaTema, type CoresResolvidas, textoContraste } from "../theme";
import { fmtScore } from "../format";

const IGNORAR = new Set(["de", "do", "da", "das", "dos", "e", "no", "na", "x", "a", "o"]);

/** Rotulo curto a partir do nome do criterio (primeira palavra significativa). */
function abreviar(nome: string): string {
  const palavra =
    nome.split(/\s+/).find((p) => !IGNORAR.has(p.toLowerCase())) ?? nome;
  return palavra.length > 8 ? `${palavra.slice(0, 7)}.` : palavra;
}

/**
 * Heatmap unidade x criterio em CSS grid (nao usa recharts).
 * Cada celula colore na escala bad -> warn -> good do tema do cliente.
 */
export function Heatmap({
  avaliacoes,
  unidades,
  criterios,
  cores,
  editando = false,
  overrides,
  aoEditar,
}: {
  avaliacoes: Avaliacao[];
  unidades: Unidade[];
  criterios: Criterio[];
  cores: CoresResolvidas;
  editando?: boolean;
  overrides?: Record<string, number>;
  aoEditar?: (chave: string, valor: number) => void;
}) {
  const matriz = matrizUnidadeCriterio(avaliacoes, unidades, criterios);
  const colunas = `minmax(110px, 1.4fr) repeat(${criterios.length}, minmax(52px, 1fr))`;
  const minW = 140 + criterios.length * 56;

  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: minW }}>
        <div className="grid items-end gap-1.5" style={{ gridTemplateColumns: colunas }}>
          <div />
          {criterios.map((c) => (
            <div
              key={c.id}
              className="px-1 pb-1 text-center text-[10px] font-medium leading-tight text-muted"
              title={c.nome}
            >
              {abreviar(c.nome)}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          {unidades.map((unidade, i) => (
            <div
              key={unidade.id}
              className="grid items-center gap-1.5"
              style={{ gridTemplateColumns: colunas }}
            >
              <div className="truncate pr-2 text-xs text-text" title={unidade.nome}>
                {unidade.nome}
              </div>
              {matriz[i].map((celula) => {
                const chave = `${celula.unidadeId}:${celula.criterioId}`;
                const valor = overrides?.[chave] ?? celula.valor;
                return (
                  <Celula
                    key={celula.criterioId}
                    valor={valor}
                    temDado={celula.temDado}
                    cores={cores}
                    editando={editando}
                    aoEditar={(v) => aoEditar?.(chave, v)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        <Legenda cores={cores} />
      </div>
    </div>
  );
}

function Celula({
  valor,
  temDado,
  cores,
  editando,
  aoEditar,
}: {
  valor: number;
  temDado: boolean;
  cores: CoresResolvidas;
  editando?: boolean;
  aoEditar?: (valor: number) => void;
}) {
  if (!temDado) {
    return (
      <div className="flex h-9 items-center justify-center rounded-md border border-border bg-surface-2 text-xs text-muted">
        <span className="metric">·</span>
      </div>
    );
  }
  const fundo = corDaNotaTema(valor, cores);
  if (editando) {
    return (
      <div className="flex h-9 items-center justify-center rounded-md" style={{ backgroundColor: fundo }}>
        <input
          type="number"
          min={0}
          max={5}
          step={0.1}
          value={Number(valor.toFixed(2))}
          onChange={(e) => aoEditar?.(Number(e.target.value))}
          className="metric h-7 w-12 rounded bg-white/85 px-1 text-center text-xs font-semibold text-[#0b0b0f] outline-none"
        />
      </div>
    );
  }
  return (
    <div
      className="flex h-9 items-center justify-center rounded-md"
      style={{ backgroundColor: fundo }}
      title={`Nota ${fmtScore(valor)}`}
    >
      <span className="metric text-xs font-semibold" style={{ color: textoContraste(fundo) }}>
        {fmtScore(valor)}
      </span>
    </div>
  );
}

function Legenda({ cores }: { cores: CoresResolvidas }) {
  return (
    <div className="mt-4 flex items-center gap-3 text-[11px] text-muted">
      <span>Menor</span>
      <div
        className="h-2 w-32 rounded-full"
        style={{
          background: `linear-gradient(90deg, ${corDaNotaTema(1, cores)}, ${corDaNotaTema(3, cores)}, ${corDaNotaTema(5, cores)})`,
        }}
      />
      <span>Maior</span>
    </div>
  );
}
