import type { Avaliacao, Cliente, Unidade } from "../types";
import { analisarMock, gerarRelatorioMock } from "./mock";
import { analisarLive, gerarRelatorioLive } from "./live";

export type AiMode = "mock" | "live";

export type Gravidade = "alta" | "media" | "baixa";

export interface IncoerenciaIA {
  categoria: string;
  notaDada: number;
  evidencia: string; // citacao literal do comentario
  explicacao: string;
  gravidade: Gravidade;
}

export interface AnaliseResult {
  resumo: string;
  insights: string[];
  incoerencias: IncoerenciaIA[];
  recomendacoes: string[];
  /** Metadados de origem (nao vem da IA; preenchidos pela camada). */
  fonte?: AiMode;
  avisoFallback?: string;
}

export interface RelatorioResult {
  sumarioExecutivo: string;
  destaques: string[];
  pontosAtencao: string[];
  planoAcao: { janela: "30 dias" | "60 dias" | "90 dias"; acoes: string[] }[];
  conclusao: string;
  fonte?: AiMode;
  avisoFallback?: string;
}

/** Entrada da analise: uma avaliacao individual ou uma unidade (lote). */
export type AnaliseInput =
  | { tipo: "avaliacao"; cliente: Cliente; avaliacao: Avaliacao; unidade: Unidade }
  | { tipo: "unidade"; cliente: Cliente; unidade: Unidade; avaliacoes: Avaliacao[] };

export interface RelatorioInput {
  cliente: Cliente;
  unidade: Unidade | null; // null = empresa inteira
  periodoRotulo: string;
  avaliacoes: Avaliacao[];
}

export const MSG_FALLBACK =
  "Nao foi possivel gerar ao vivo agora. Exibindo analise de exemplo.";

/** Dispatcher: roteia para mock ou live conforme o modo selecionado. */
export async function analisar(
  input: AnaliseInput,
  mode: AiMode,
): Promise<AnaliseResult> {
  if (mode === "live") {
    return analisarLive(input);
  }
  return analisarMock(input);
}

export async function gerarRelatorio(
  input: RelatorioInput,
  mode: AiMode,
): Promise<RelatorioResult> {
  if (mode === "live") {
    return gerarRelatorioLive(input);
  }
  return gerarRelatorioMock(input);
}
