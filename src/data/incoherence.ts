import type { Avaliacao, Criterio } from "../types";
import { scoreAvaliacao } from "./metrics";

/**
 * Heuristica de incoerencia (client-side, instantanea), agora generica sobre
 * os criterios do cliente.
 *
 * Regras:
 *  1. Para cada criterio com nota >= 4, varremos o comentario associado (via
 *     mapaComentario) por uma lista de termos negativos. Se encontrar ->
 *     incoerencia de criterio.
 *  2. Se recomendacao >= 9 e scoreAvaliacao <= 3 -> incoerencia NPS x experiencia.
 */

const NOTA_ALTA_MINIMA = 4;
const NPS_MINIMO = 9;
const SCORE_MAXIMO_NPS = 3;

/** Termos negativos buscados nos comentarios (forma normalizada, sem acento). */
const TERMOS_NEGATIVOS = [
  "suj", "molhad", "papel no chao", "frio", "fria", "morno",
  "esperei", "demor", "lento", "lentid", "nao soube",
  "sem cracha", "sem o avental", "avental do padrao", "fora do padrao",
  "grosseir", "apressad", "mal educad", "abafad",
  "diferente do", "alfinetes", "amontoad", "sem reposicao",
];

/** Remove acentos e baixa a caixa, para casar termos de forma robusta. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function termoNegativoEm(texto: string | undefined): string | null {
  if (!texto) return null;
  const alvo = normalizar(texto);
  return TERMOS_NEGATIVOS.find((t) => alvo.includes(t)) ?? null;
}

export type RegraIncoerencia = "criterio" | "nps";

export interface Incoerencia {
  avaliacaoId: string;
  criterioId: string; // id do criterio ou "recomendacao"
  categoriaRotulo: string;
  notaDada: number;
  evidencia: string; // citacao literal do comentario
  termo: string | null;
  regra: RegraIncoerencia;
}

/** Detecta as incoerencias de uma avaliacao, dado os criterios e o mapa. */
export function incoerenciasDaAvaliacao(
  av: Avaliacao,
  criterios: Criterio[],
  mapaComentario: Record<string, string>,
): Incoerencia[] {
  const achados: Incoerencia[] = [];

  for (const c of criterios) {
    const nota = av.notas[c.id];
    if (nota === undefined || nota < NOTA_ALTA_MINIMA) continue;
    const chave = mapaComentario[c.id];
    if (!chave) continue;
    const comentario = av.comentarios[chave];
    const termo = termoNegativoEm(comentario);
    if (termo) {
      achados.push({
        avaliacaoId: av.id,
        criterioId: c.id,
        categoriaRotulo: c.nome,
        notaDada: nota,
        evidencia: comentario ?? "",
        termo,
        regra: "criterio",
      });
    }
  }

  if (
    av.recomendacao >= NPS_MINIMO &&
    scoreAvaliacao(av, criterios) <= SCORE_MAXIMO_NPS
  ) {
    achados.push({
      avaliacaoId: av.id,
      criterioId: "recomendacao",
      categoriaRotulo: "Recomendacao x experiencia",
      notaDada: av.recomendacao,
      evidencia: av.comentarios.geral ?? av.comentarios.atendimento ?? "",
      termo: null,
      regra: "nps",
    });
  }

  return achados;
}

export function detectarIncoerencias(
  avs: Avaliacao[],
  criterios: Criterio[],
  mapaComentario: Record<string, string>,
): Incoerencia[] {
  return avs.flatMap((a) => incoerenciasDaAvaliacao(a, criterios, mapaComentario));
}

export function contarAvaliacoesIncoerentes(
  avs: Avaliacao[],
  criterios: Criterio[],
  mapaComentario: Record<string, string>,
): number {
  return avs.filter(
    (a) => incoerenciasDaAvaliacao(a, criterios, mapaComentario).length > 0,
  ).length;
}

// ---------------------------------------------------------------------------
// Problemas recorrentes: contagem de temas negativos nos comentarios.
// Generico sobre as verticais semeadas (restaurante, farmacia, moda).
// ---------------------------------------------------------------------------

interface TemaNegativo {
  tema: string;
  categoria: string;
  termos: string[];
}

const TEMAS_NEGATIVOS: TemaNegativo[] = [
  { tema: "Tempo de espera e lentidao", categoria: "Agilidade", termos: ["esperei", "demor", "lento", "lentid"] },
  { tema: "Temperatura do prato", categoria: "Qualidade do produto", termos: ["frio", "fria", "morno"] },
  { tema: "Limpeza e higiene", categoria: "Limpeza", termos: ["suj", "molhad", "papel no chao"] },
  { tema: "Provadores e organizacao", categoria: "Provadores", termos: ["alfinetes", "amontoad"] },
  { tema: "Conformidade e padrao", categoria: "Conformidade", termos: ["sem cracha", "sem o avental", "avental do padrao", "fora do padrao"] },
  { tema: "Conhecimento e informacao", categoria: "Conhecimento", termos: ["nao soube"] },
  { tema: "Conformidade de preco", categoria: "Preco", termos: ["diferente do"] },
  { tema: "Disponibilidade de produtos", categoria: "Disponibilidade", termos: ["sem reposicao"] },
  { tema: "Conforto do ambiente", categoria: "Ambiente", termos: ["abafad"] },
];

export interface ProblemaRecorrente {
  tema: string;
  categoria: string;
  ocorrencias: number;
}

/** Lista os temas negativos mais frequentes nos comentarios (desc). */
export function problemasRecorrentes(avs: Avaliacao[]): ProblemaRecorrente[] {
  return TEMAS_NEGATIVOS.map((tema) => {
    let ocorrencias = 0;
    for (const av of avs) {
      const textos = Object.values(av.comentarios).map((t) => normalizar(t));
      if (textos.some((texto) => tema.termos.some((termo) => texto.includes(termo)))) {
        ocorrencias += 1;
      }
    }
    return { tema: tema.tema, categoria: tema.categoria, ocorrencias };
  })
    .filter((p) => p.ocorrencias > 0)
    .sort((a, b) => b.ocorrencias - a.ocorrencias);
}
