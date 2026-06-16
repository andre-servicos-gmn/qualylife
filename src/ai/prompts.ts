import type { Avaliacao, Cliente } from "../types";
import { criteriosAtivos } from "../types";
import { scoreAvaliacao } from "../data/metrics";
import { fmtScore } from "../format";
import type { AnaliseInput, RelatorioInput } from "./aiService";

/**
 * Templates de prompt em pt-BR, com voz Nouvaris:
 * profissional, anti-hype, prova antes de promessa, sem travessao,
 * usando "nos" e nunca "a gente".
 */

const VOZ =
  'Voz: profissional, sobria e anti-hype. Prova antes de promessa. ' +
  'Use a primeira pessoa do plural ("nos", "recomendamos", "observamos"). ' +
  'Nunca use "a gente". Nunca use travessao. Escreva em portugues do Brasil, ' +
  "em sentence case, com frases diretas e sem jargao corporativo.";

export const SYSTEM_ANALISE =
  "Voce e um analista senior da Qualylife, consultoria de cliente oculto. " +
  "Analisa avaliacoes de visitas a estabelecimentos e produz inteligencia, nao achismo. " +
  VOZ +
  " Sua tarefa central e detectar incoerencias entre as notas declaradas e o que o " +
  "avaliador escreveu nos comentarios. Ao apontar uma incoerencia, cite literalmente " +
  "o trecho do comentario que comprova o conflito, pois a citacao e o que da credibilidade " +
  "na devolutiva ao cliente. Avalie apenas pelos criterios informados. " +
  "Responda EXCLUSIVAMENTE com um objeto JSON valido, sem texto antes ou depois, " +
  "sem cercas de codigo, no formato exato: " +
  '{"resumo": string, "insights": string[], "incoerencias": ' +
  '[{"categoria": string, "notaDada": number, "evidencia": string, "explicacao": string, ' +
  '"gravidade": "alta" | "media" | "baixa"}], "recomendacoes": string[]}. ' +
  'O campo "evidencia" deve conter a citacao literal do comentario do avaliador.';

export const SYSTEM_RELATORIO =
  "Voce e um consultor senior da Qualylife e esta escrevendo a devolutiva executiva " +
  "que sera entregue ao cliente final apos um ciclo de visitas de cliente oculto. " +
  VOZ +
  " O tom e de devolutiva executiva: claro, util e orientado a acao. " +
  "Responda EXCLUSIVAMENTE com um objeto JSON valido, sem texto antes ou depois, " +
  "sem cercas de codigo, no formato exato: " +
  '{"sumarioExecutivo": string, "destaques": string[], "pontosAtencao": string[], ' +
  '"planoAcao": [{"janela": "30 dias" | "60 dias" | "90 dias", "acoes": string[]}], ' +
  '"conclusao": string}.';

/** Serializa uma avaliacao em um bloco legivel, usando os criterios do cliente. */
function blocoAvaliacao(av: Avaliacao, cliente: Cliente): string {
  const notas = criteriosAtivos(cliente)
    .map((c) => `  - ${c.nome}: ${av.notas[c.id] ?? "?"} de 5`)
    .join("\n");
  const comentarios = Object.entries(av.comentarios)
    .map(([chave, texto]) => `  - ${chave}: "${texto}"`)
    .join("\n");

  return [
    `Avaliacao ${av.avaliadorRef} (${av.data})`,
    `Score de experiencia: ${fmtScore(scoreAvaliacao(av, criteriosAtivos(cliente)))} de 5`,
    `Recomendacao (base do NPS): ${av.recomendacao} de 10`,
    `Ticket medio: R$ ${av.ticketMedio} | Permanencia: ${av.tempoPermanenciaMin} min`,
    "Notas por criterio:",
    notas,
    "Comentarios do avaliador:",
    comentarios || "  - (sem comentarios)",
  ].join("\n");
}

export function montarUserAnalise(input: AnaliseInput): string {
  const { cliente } = input;
  if (input.tipo === "avaliacao") {
    return [
      `Empresa avaliada: ${cliente.nome} (${cliente.segmento}).`,
      `Analise a visita abaixo, da unidade ${input.unidade.nome} (${input.unidade.cidade}).`,
      "",
      blocoAvaliacao(input.avaliacao, cliente),
      "",
      "Lembre-se: ao apontar incoerencia entre nota e relato, cite literalmente o trecho do comentario.",
    ].join("\n");
  }

  const blocos = input.avaliacoes.map((a) => blocoAvaliacao(a, cliente)).join("\n\n");
  return [
    `Empresa avaliada: ${cliente.nome} (${cliente.segmento}).`,
    `Analise o conjunto de ${input.avaliacoes.length} visitas a unidade ${input.unidade.nome} (${input.unidade.cidade}).`,
    "Produza uma leitura consolidada da unidade, nao visita a visita.",
    "",
    blocos,
    "",
    "Liste apenas as incoerencias reais entre nota e relato, sempre com a citacao literal do comentario.",
  ].join("\n");
}

export function montarUserRelatorio(input: RelatorioInput): string {
  const { cliente } = input;
  const alvo = input.unidade
    ? `${input.unidade.nome} (${input.unidade.cidade})`
    : `toda a operacao de ${cliente.nome}`;
  const blocos = input.avaliacoes.map((a) => blocoAvaliacao(a, cliente)).join("\n\n");
  const criterios = criteriosAtivos(cliente).map((c) => c.nome).join(", ");

  return [
    `Empresa avaliada: ${cliente.nome} (${cliente.segmento}).`,
    `Escreva a devolutiva executiva sobre ${alvo}, no recorte ${input.periodoRotulo}.`,
    `Base: ${input.avaliacoes.length} visitas de cliente oculto.`,
    `Os criterios avaliados sao: ${criterios}.`,
    "Inclua as incoerencias entre nota e relato nos pontos de atencao, com citacao literal quando ajudar.",
    "",
    blocos,
  ].join("\n");
}
