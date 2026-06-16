import type { Avaliacao, Criterio, Unidade } from "../types";

/** Media das notas dos criterios informados (escala 0..5). */
export function scoreAvaliacao(av: Avaliacao, criterios: Criterio[]): number {
  if (criterios.length === 0) return 0;
  const soma = criterios.reduce((acc, c) => acc + (av.notas[c.id] ?? 0), 0);
  return soma / criterios.length;
}

/** Media de todos os scoreAvaliacao do recorte. */
export function scoreRede(avs: Avaliacao[], criterios: Criterio[]): number {
  if (avs.length === 0) return 0;
  return (
    avs.reduce((acc, av) => acc + scoreAvaliacao(av, criterios), 0) / avs.length
  );
}

/** NPS = %promotores(9-10) - %detratores(0-6), arredondado. */
export function nps(avs: Avaliacao[]): number {
  if (avs.length === 0) return 0;
  const promotores = avs.filter((a) => a.recomendacao >= 9).length;
  const detratores = avs.filter((a) => a.recomendacao <= 6).length;
  return Math.round((promotores / avs.length - detratores / avs.length) * 100);
}

/** Media de cada criterio no recorte (indexado por criterioId). */
export function mediaPorCriterio(
  avs: Avaliacao[],
  criterios: Criterio[],
): Record<string, number> {
  const acc: Record<string, number> = {};
  for (const c of criterios) {
    acc[c.id] = avs.length
      ? avs.reduce((s, av) => s + (av.notas[c.id] ?? 0), 0) / avs.length
      : 0;
  }
  return acc;
}

export interface RankingItem {
  unidade: Unidade;
  score: number;
  avaliacoes: number;
}

/** Unidades ordenadas por score medio (desc). */
export function rankingUnidades(
  avs: Avaliacao[],
  unidades: Unidade[],
  criterios: Criterio[],
): RankingItem[] {
  return unidades
    .map((unidade) => {
      const doUnidade = avs.filter((a) => a.unidadeId === unidade.id);
      return {
        unidade,
        score: scoreRede(doUnidade, criterios),
        avaliacoes: doUnidade.length,
      };
    })
    .filter((item) => item.avaliacoes > 0)
    .sort((a, b) => b.score - a.score);
}

export interface PontoMensal {
  mes: string;
  rotulo: string;
  score: number;
  avaliacoes: number;
}

const ROTULOS_MES = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

/** Score medio por mes (ordem cronologica). */
export function evolucaoMensal(
  avs: Avaliacao[],
  criterios: Criterio[],
): PontoMensal[] {
  const porMes = new Map<string, Avaliacao[]>();
  for (const av of avs) {
    const mes = av.data.slice(0, 7);
    const lista = porMes.get(mes) ?? [];
    lista.push(av);
    porMes.set(mes, lista);
  }
  return [...porMes.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mes, lista]) => ({
      mes,
      rotulo: ROTULOS_MES[Number(mes.slice(5, 7)) - 1] ?? mes,
      score: scoreRede(lista, criterios),
      avaliacoes: lista.length,
    }));
}

export interface CelulaHeatmap {
  unidadeId: string;
  criterioId: string;
  valor: number;
  temDado: boolean;
}

/** Grid unidade x criterio com a media por celula (alimenta o heatmap). */
export function matrizUnidadeCriterio(
  avs: Avaliacao[],
  unidades: Unidade[],
  criterios: Criterio[],
): CelulaHeatmap[][] {
  return unidades.map((unidade) => {
    const doUnidade = avs.filter((a) => a.unidadeId === unidade.id);
    const medias = mediaPorCriterio(doUnidade, criterios);
    return criterios.map((c) => ({
      unidadeId: unidade.id,
      criterioId: c.id,
      valor: doUnidade.length ? medias[c.id] : 0,
      temDado: doUnidade.length > 0,
    }));
  });
}

/** Ticket medio do recorte (R$). */
export function ticketMedioRede(avs: Avaliacao[]): number {
  if (avs.length === 0) return 0;
  return avs.reduce((s, a) => s + a.ticketMedio, 0) / avs.length;
}

/** Quantas unidades distintas aparecem no recorte. */
export function unidadesAvaliadas(avs: Avaliacao[]): number {
  return new Set(avs.map((a) => a.unidadeId)).size;
}
