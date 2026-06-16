import type { Avaliacao } from "./types";

export type PeriodoId = "todos" | "2026-03" | "2026-04" | "2026-05";

export const PERIODOS: { id: PeriodoId; rotulo: string }[] = [
  { id: "todos", rotulo: "Todo o periodo" },
  { id: "2026-03", rotulo: "Marco 2026" },
  { id: "2026-04", rotulo: "Abril 2026" },
  { id: "2026-05", rotulo: "Maio 2026" },
];

export const TODAS_UNIDADES = "todas";

/** Aplica os filtros de unidade e periodo ao conjunto de avaliacoes. */
export function aplicarFiltros(
  avs: Avaliacao[],
  unidadeId: string,
  periodo: PeriodoId,
): Avaliacao[] {
  return avs.filter((av) => {
    const okUnidade = unidadeId === TODAS_UNIDADES || av.unidadeId === unidadeId;
    const okPeriodo = periodo === "todos" || av.data.slice(0, 7) === periodo;
    return okUnidade && okPeriodo;
  });
}
