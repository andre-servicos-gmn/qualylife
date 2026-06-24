import type { Avaliacao, Cliente, Criterio, Unidade } from "../types";

/**
 * Dados semeados de TRES empresas avaliadas em verticais diferentes, para
 * provar a personalizacao por cliente (identidade, criterios e metas proprios).
 *
 * Cada cliente tem ao menos duas incoerencias semeadas, calibradas para que a
 * heuristica client-side dispare exatamente nelas, sem falsos positivos.
 *
 * mapaComentario associa cada criterio ao campo de comentario que o evidencia.
 * E o que permite a heuristica generica saber qual texto varrer para cada nota.
 */

function criterio(id: string, nome: string, meta: number): Criterio {
  return { id, nome, meta, ativo: true };
}

/** Constroi as notas a partir de um array posicional e a ordem dos criterios. */
function notasDe(ordem: string[], valores: number[]): Record<string, number> {
  const r: Record<string, number> = {};
  ordem.forEach((id, i) => (r[id] = valores[i]));
  return r;
}

// ===========================================================================
// 1. REDE SABORE - Restaurantes (tema claro, vermelho)
// ===========================================================================

const SABORE_CRIT = [
  criterio("sab-atendimento", "Atendimento", 4.3),
  criterio("sab-tempo", "Tempo de espera", 4.0),
  criterio("sab-limpeza", "Limpeza", 4.4),
  criterio("sab-produto", "Qualidade do produto", 4.4),
  criterio("sab-cordialidade", "Cordialidade", 4.3),
  criterio("sab-ambiente", "Ambiente", 4.0),
  criterio("sab-cardapio", "Conhecimento do cardapio", 4.0),
  criterio("sab-conformidade", "Conformidade da marca", 4.2),
];
const SAB = SABORE_CRIT.map((c) => c.id);

// ===========================================================================
// 2. FARMACIAS VIDAPLUS - Farmacias (tema claro, verde)
// ===========================================================================

const VIDA_CRIT = [
  criterio("vp-atendimento", "Atendimento", 4.3),
  criterio("vp-caixa", "Tempo de espera no caixa", 4.0),
  criterio("vp-conhecimento", "Conhecimento tecnico do balconista", 4.5),
  criterio("vp-gondolas", "Organizacao das gondolas", 4.2),
  criterio("vp-limpeza", "Limpeza", 4.4),
  criterio("vp-disponibilidade", "Disponibilidade de produtos", 4.0),
  criterio("vp-preco", "Conformidade de preco (etiqueta x caixa)", 4.5),
  criterio("vp-cordialidade", "Cordialidade", 4.3),
];
const VP = VIDA_CRIT.map((c) => c.id);

// ===========================================================================
// 3. LEZARD - Moda / Varejo (tema escuro, dourado)
// ===========================================================================

const LEZARD_CRIT = [
  criterio("lz-abordagem", "Abordagem inicial", 4.0),
  criterio("lz-conhecimento", "Conhecimento do produto", 4.2),
  criterio("lz-provadores", "Provadores (limpeza e organizacao)", 4.0),
  criterio("lz-vm", "Visual merchandising", 4.2),
  criterio("lz-caixa", "Agilidade no caixa", 3.8),
  criterio("lz-cordialidade", "Cordialidade", 4.0),
  criterio("lz-posvenda", "Encerramento e pos-venda", 3.8),
  criterio("lz-conformidade", "Conformidade visual da loja", 4.2),
];
const LZ = LEZARD_CRIT.map((c) => c.id);

export const clientes: Cliente[] = [
  {
    id: "cli-sabore",
    nome: "Rede Sabore",
    segmento: "Restaurantes",
    metaGeral: 4.2,
    criterios: SABORE_CRIT,
    brand: {
      nomeExibicao: "Rede Sabore",
      logo: null,
      corPrimaria: "#B91C1C",
      corDestaque: "#F59E0B",
      tema: "claro",
    },
  },
  {
    id: "cli-vidaplus",
    nome: "Farmacias VidaPlus",
    segmento: "Farmacias",
    metaGeral: 4.3,
    criterios: VIDA_CRIT,
    brand: {
      nomeExibicao: "VidaPlus",
      logo: null,
      corPrimaria: "#0E9F6E",
      corDestaque: "#0BA5A5",
      tema: "claro",
    },
  },
  {
    id: "cli-lezard",
    nome: "Lezard",
    segmento: "Moda",
    metaGeral: 4.0,
    criterios: LEZARD_CRIT,
    brand: {
      nomeExibicao: "LEZARD",
      logo: null,
      corPrimaria: "#B8860B",
      corDestaque: "#E5C07B",
      tema: "escuro",
    },
  },
];

export const unidades: Unidade[] = [
  // Sabore
  { id: "u-moema", clienteId: "cli-sabore", nome: "Sabore Moema", cidade: "Sao Paulo" },
  { id: "u-pinheiros", clienteId: "cli-sabore", nome: "Sabore Pinheiros", cidade: "Sao Paulo" },
  { id: "u-tatuape", clienteId: "cli-sabore", nome: "Sabore Tatuape", cidade: "Sao Paulo" },
  { id: "u-santoandre", clienteId: "cli-sabore", nome: "Sabore Santo Andre", cidade: "Santo Andre" },
  { id: "u-centro", clienteId: "cli-sabore", nome: "Sabore Centro", cidade: "Sao Paulo" },
  // VidaPlus
  { id: "vp-centro", clienteId: "cli-vidaplus", nome: "VidaPlus Centro", cidade: "Sao Paulo" },
  { id: "vp-jardins", clienteId: "cli-vidaplus", nome: "VidaPlus Jardins", cidade: "Sao Paulo" },
  { id: "vp-santana", clienteId: "cli-vidaplus", nome: "VidaPlus Santana", cidade: "Sao Paulo" },
  { id: "vp-osasco", clienteId: "cli-vidaplus", nome: "VidaPlus Osasco", cidade: "Osasco" },
  // Lezard
  { id: "lz-iguatemi", clienteId: "cli-lezard", nome: "Lezard Iguatemi", cidade: "Sao Paulo" },
  { id: "lz-oscar", clienteId: "cli-lezard", nome: "Lezard Oscar Freire", cidade: "Sao Paulo" },
  { id: "lz-morumbi", clienteId: "cli-lezard", nome: "Lezard Morumbi", cidade: "Sao Paulo" },
  { id: "lz-campinas", clienteId: "cli-lezard", nome: "Lezard Campinas", cidade: "Campinas" },
];

/** criterioId -> chave do comentario que o evidencia (por cliente). */
export const mapaComentario: Record<string, Record<string, string>> = {
  "cli-sabore": {
    "sab-atendimento": "atendimento",
    "sab-tempo": "atendimento",
    "sab-cordialidade": "atendimento",
    "sab-cardapio": "atendimento",
    "sab-produto": "produto",
    "sab-limpeza": "geral",
    "sab-ambiente": "geral",
    "sab-conformidade": "geral",
  },
  "cli-vidaplus": {
    "vp-atendimento": "atendimento",
    "vp-caixa": "atendimento",
    "vp-cordialidade": "atendimento",
    "vp-conhecimento": "atendimento",
    "vp-gondolas": "geral",
    "vp-limpeza": "geral",
    "vp-disponibilidade": "geral",
    "vp-preco": "geral",
  },
  "cli-lezard": {
    "lz-abordagem": "atendimento",
    "lz-conhecimento": "atendimento",
    "lz-cordialidade": "atendimento",
    "lz-posvenda": "atendimento",
    "lz-caixa": "atendimento",
    "lz-provadores": "geral",
    "lz-vm": "geral",
    "lz-conformidade": "geral",
  },
};

type EntradaAv = {
  id: string;
  unidadeId: string;
  data: string;
  ref: string;
  notas: number[];
  rec: number;
  ticket: number;
  perm: number;
  at?: string;
  pr?: string;
  ge?: string;
  demo?: boolean;
};

function montar(
  clienteId: string,
  ordem: string[],
  entradas: EntradaAv[],
): Avaliacao[] {
  return entradas.map((e) => ({
    id: e.id,
    clienteId,
    unidadeId: e.unidadeId,
    data: e.data,
    avaliadorRef: e.ref,
    notas: notasDe(ordem, e.notas),
    recomendacao: e.rec,
    ticketMedio: e.ticket,
    tempoPermanenciaMin: e.perm,
    comentarios: {
      ...(e.at ? { atendimento: e.at } : {}),
      ...(e.pr ? { produto: e.pr } : {}),
      ...(e.ge ? { geral: e.ge } : {}),
    },
    ...(e.demo ? { demoDefault: true } : {}),
  }));
}

const avSabore = montar("cli-sabore", SAB, [
  { id: "AV-001", unidadeId: "u-moema", data: "2026-03-20", ref: "CO-0417", notas: [5, 4, 5, 4, 5, 4, 4, 5], rec: 10, ticket: 82, perm: 58, at: "Atendimento atencioso, o garcom explicou bem as opcoes.", pr: "Prato bem servido e saboroso.", ge: "Ambiente agradavel e organizado." },
  { id: "AV-002", unidadeId: "u-moema", data: "2026-04-12", ref: "CO-0431", notas: [5, 4, 5, 5, 5, 3, 4, 3], rec: 9, ticket: 95, perm: 64, at: "Fui bem recebido e o atendente foi solicito.", pr: "Comida saborosa e bem apresentada.", ge: "O banheiro estava com papel no chao e a pia molhada e suja." },
  { id: "AV-003", unidadeId: "u-moema", data: "2026-05-08", ref: "CO-0455", notas: [5, 5, 4, 5, 5, 5, 4, 4], rec: 10, ticket: 88, perm: 55, at: "Equipe muito cordial e atenciosa do inicio ao fim.", pr: "Qualidade excelente, recomendo.", ge: "Limpeza impecavel e ambiente acolhedor." },
  { id: "AV-004", unidadeId: "u-moema", data: "2026-05-28", ref: "CO-0460", notas: [3, 3, 5, 4, 3, 4, 4, 5], rec: 8, ticket: 79, perm: 61, at: "Perguntei os ingredientes do prato e o atendente nao soube responder, foi perguntar na cozinha.", pr: "Prato correto, dentro do esperado.", ge: "Salao limpo e bem cuidado." },
  { id: "AV-005", unidadeId: "u-pinheiros", data: "2026-03-05", ref: "CO-0402", notas: [5, 2, 4, 4, 3, 4, 3, 4], rec: 7, ticket: 76, perm: 72, at: "Esperei quase 15 minutos em pe ate alguem me notar e o garcom parecia com pressa.", pr: "O prato estava bom quando chegou.", ge: "Espaco bonito e bem decorado." },
  { id: "AV-006", unidadeId: "u-pinheiros", data: "2026-04-02", ref: "CO-0428", notas: [4, 4, 4, 5, 4, 4, 4, 4], rec: 9, ticket: 84, perm: 60, at: "Atendimento eficiente e simpatico.", pr: "Prato muito bem preparado.", ge: "Tudo limpo e organizado, concerteza voltarei." },
  { id: "AV-007", unidadeId: "u-pinheiros", data: "2026-04-24", ref: "CO-0441", notas: [4, 3, 4, 4, 4, 5, 4, 4], rec: 8, ticket: 80, perm: 66, at: "Fui bem atendido e a equipe foi atenciosa.", pr: "Boa apresentacao e sabor.", ge: "Ambiente confortavel." },
  { id: "AV-008", unidadeId: "u-pinheiros", data: "2026-05-14", ref: "CO-0458", notas: [5, 4, 5, 5, 5, 4, 4, 5], rec: 10, ticket: 90, perm: 57, at: "Excelente atendimento, muito atenciosos.", pr: "Prato delicioso.", ge: "Ambiente impecavel." },
  { id: "AV-009", unidadeId: "u-tatuape", data: "2026-03-18", ref: "CO-0409", notas: [3, 2, 3, 3, 3, 3, 2, 3], rec: 9, ticket: 68, perm: 74, demo: true, at: "Demorou muito para alguem anotar o pedido e ninguem voltou para perguntar se estava tudo certo.", pr: "O prato veio morno e sem o capricho que esperava para o preco.", ge: "Sai com a impressao de que faltou cuidado em varios pontos, da organizacao ao atendimento." },
  { id: "AV-010", unidadeId: "u-tatuape", data: "2026-04-16", ref: "CO-0436", notas: [3, 3, 2, 3, 3, 2, 3, 3], rec: 5, ticket: 64, perm: 70, at: "Atendimento lento e pouco atencioso.", pr: "Prato simples, nada marcante.", ge: "Mesas precisando de limpeza e ambiente abafado." },
  { id: "AV-011", unidadeId: "u-tatuape", data: "2026-05-09", ref: "CO-0457", notas: [3, 3, 3, 4, 3, 3, 3, 3], rec: 6, ticket: 70, perm: 63, at: "Atendimento um pouco melhor, ainda assim demorado.", pr: "O prato estava ok desta vez.", ge: "Ainda ha pontos a melhorar na organizacao do salao." },
  { id: "AV-012", unidadeId: "u-santoandre", data: "2026-03-06", ref: "CO-0405", notas: [4, 4, 4, 4, 4, 4, 3, 4], rec: 8, ticket: 72, perm: 62, at: "Atendimento correto e cordial.", pr: "Comida boa.", ge: "Ambiente agradavel." },
  { id: "AV-013", unidadeId: "u-santoandre", data: "2026-04-22", ref: "CO-0439", notas: [4, 4, 4, 5, 4, 4, 4, 4], rec: 9, ticket: 78, perm: 59, at: "Equipe simpatica e prestativa.", pr: "O prato veio frio e precisei pedir para esquentar.", ge: "Salao limpo e bem cuidado." },
  { id: "AV-014", unidadeId: "u-santoandre", data: "2026-05-16", ref: "CO-0459", notas: [4, 4, 5, 4, 5, 4, 4, 5], rec: 9, ticket: 81, perm: 56, at: "Fomos muito bem recebidos.", pr: "Prato saboroso e bem servido.", ge: "Limpeza e organizacao otimas." },
  { id: "AV-015", unidadeId: "u-centro", data: "2026-03-11", ref: "CO-0407", notas: [4, 3, 4, 4, 4, 4, 3, 4], rec: 7, ticket: 69, perm: 64, at: "Atendimento ok, vc percebe que da pra melhorar.", pr: "Prato bom.", ge: "Ambiente simples mas agradavel." },
  { id: "AV-016", unidadeId: "u-centro", data: "2026-04-09", ref: "CO-0433", notas: [4, 4, 4, 4, 4, 4, 4, 4], rec: 8, ticket: 74, perm: 60, at: "Atendimento muito muito atencioso.", pr: "Boa comida.", ge: "Tudo organizado." },
  { id: "AV-017", unidadeId: "u-centro", data: "2026-05-10", ref: "CO-0456", notas: [4, 4, 3, 4, 4, 3, 4, 5], rec: 8, ticket: 77, perm: 58, at: "Fui bem atendido.", pr: "Prato bem preparado.", ge: "Dois atendentes estavam sem cracha e um sem o avental do padrao." },
  { id: "AV-018", unidadeId: "u-centro", data: "2026-05-23", ref: "CO-0461", notas: [5, 4, 4, 5, 4, 4, 4, 4], rec: 9, ticket: 83, perm: 57, at: "Atendimento agil e cordial.", pr: "Prato muito bom.", ge: "Ambiente limpo e agradavel." },
]);

const avVidaPlus = montar("cli-vidaplus", VP, [
  { id: "VP-01", unidadeId: "vp-centro", data: "2026-03-09", ref: "CO-1102", notas: [4, 4, 5, 4, 5, 4, 5, 4], rec: 9, ticket: 58, perm: 16, at: "Atendimento atencioso e agil.", ge: "Loja limpa e bem organizada." },
  { id: "VP-02", unidadeId: "vp-centro", data: "2026-04-13", ref: "CO-1130", notas: [5, 4, 5, 5, 5, 4, 5, 5], rec: 10, ticket: 62, perm: 15, at: "Fui muito bem atendido e orientado.", ge: "Gondolas organizadas e bem sinalizadas." },
  { id: "VP-03", unidadeId: "vp-centro", data: "2026-05-11", ref: "CO-1155", notas: [4, 4, 4, 3, 3, 3, 5, 4], rec: 8, ticket: 60, perm: 17, at: "Atendimento cordial.", pr: "Encontrei o que precisava.", ge: "O preco da gondola era diferente do que apareceu no caixa." },
  { id: "VP-04", unidadeId: "vp-jardins", data: "2026-03-14", ref: "CO-1108", notas: [5, 4, 5, 5, 4, 4, 5, 5], rec: 10, ticket: 71, perm: 14, at: "Equipe simpatica e prestativa.", ge: "Ambiente limpo e agradavel." },
  { id: "VP-05", unidadeId: "vp-jardins", data: "2026-04-20", ref: "CO-1141", notas: [3, 3, 5, 4, 5, 4, 4, 3], rec: 8, ticket: 64, perm: 19, demo: true, at: "Perguntei sobre a interacao entre dois remedios e o balconista nao soube e nao chamou o farmaceutico.", ge: "Gondolas e prateleiras bem organizadas." },
  { id: "VP-06", unidadeId: "vp-jardins", data: "2026-05-19", ref: "CO-1160", notas: [4, 4, 4, 4, 4, 4, 4, 4], rec: 8, ticket: 66, perm: 16, at: "Atendimento correto.", ge: "Loja organizada, derrepente falta um pouco de sinalizacao." },
  { id: "VP-07", unidadeId: "vp-santana", data: "2026-03-22", ref: "CO-1115", notas: [3, 3, 3, 3, 3, 3, 3, 3], rec: 6, ticket: 49, perm: 22, at: "Atendimento poderia ser mais agil.", ge: "Loja simples, sem destaque." },
  { id: "VP-08", unidadeId: "vp-santana", data: "2026-04-25", ref: "CO-1144", notas: [3, 4, 3, 3, 3, 4, 3, 3], rec: 6, ticket: 52, perm: 20, at: "Fui atendido sem muita atencao.", ge: "Algumas gondolas precisavam de reposicao." },
  { id: "VP-09", unidadeId: "vp-santana", data: "2026-05-20", ref: "CO-1166", notas: [4, 4, 4, 3, 4, 3, 4, 4], rec: 7, ticket: 55, perm: 18, at: "Atendimento um pouco melhor desta vez.", ge: "Organizacao em evolucao, seje paciente que melhora." },
  { id: "VP-10", unidadeId: "vp-osasco", data: "2026-03-28", ref: "CO-1121", notas: [4, 4, 4, 4, 5, 4, 4, 5], rec: 9, ticket: 57, perm: 15, at: "Atendimento cordial e atencioso.", ge: "Loja limpa e bem cuidada." },
  { id: "VP-11", unidadeId: "vp-osasco", data: "2026-04-30", ref: "CO-1149", notas: [5, 4, 5, 4, 5, 4, 5, 4], rec: 9, ticket: 61, perm: 14, at: "Excelente atendimento.", ge: "Tudo bem sinalizado e disponivel." },
  { id: "VP-12", unidadeId: "vp-osasco", data: "2026-05-24", ref: "CO-1171", notas: [4, 5, 4, 5, 4, 5, 4, 5], rec: 10, ticket: 64, perm: 13, at: "Atendimento agil e eficiente.", ge: "Loja impecavel." },
]);

const avLezard = montar("cli-lezard", LZ, [
  { id: "LZ-01", unidadeId: "lz-iguatemi", data: "2026-03-10", ref: "CO-2103", notas: [4, 4, 4, 5, 4, 4, 4, 5], rec: 9, ticket: 320, perm: 24, at: "Abordagem no tempo certo, sem pressa.", ge: "Loja impecavel e bem montada." },
  { id: "LZ-02", unidadeId: "lz-iguatemi", data: "2026-04-15", ref: "CO-2131", notas: [4, 4, 5, 3, 4, 4, 4, 3], rec: 8, ticket: 290, perm: 28, at: "Vendedor atencioso e elegante.", ge: "O provador tinha alfinetes no chao e roupas amontoadas no canto." },
  { id: "LZ-03", unidadeId: "lz-iguatemi", data: "2026-05-13", ref: "CO-2158", notas: [4, 5, 4, 4, 4, 5, 4, 4], rec: 9, ticket: 335, perm: 22, at: "Atendimento conhecedor das pecas.", ge: "Provadores limpos e bem organizados." },
  { id: "LZ-04", unidadeId: "lz-oscar", data: "2026-03-17", ref: "CO-2109", notas: [5, 4, 4, 5, 4, 4, 4, 5], rec: 9, ticket: 410, perm: 26, at: "Recepcao calorosa e elegante.", ge: "Vitrine e visual merchandising bem cuidados." },
  { id: "LZ-05", unidadeId: "lz-oscar", data: "2026-04-21", ref: "CO-2138", notas: [4, 4, 4, 4, 4, 4, 4, 4], rec: 8, ticket: 380, perm: 25, at: "Bom atendimento.", ge: "Loja bem apresentada, a onde tem provador e bem cuidado." },
  { id: "LZ-06", unidadeId: "lz-oscar", data: "2026-05-18", ref: "CO-2162", notas: [5, 5, 4, 5, 4, 5, 4, 5], rec: 10, ticket: 430, perm: 23, at: "Atendimento impecavel e consultivo.", ge: "Ambiente sofisticado e impecavel." },
  { id: "LZ-07", unidadeId: "lz-morumbi", data: "2026-03-19", ref: "CO-2112", notas: [3, 3, 3, 3, 2, 3, 2, 3], rec: 9, ticket: 260, perm: 30, at: "Fui abordado com pouca atencao e ninguem acompanhou depois.", ge: "Sai com a sensacao de que faltou cuidado do inicio ao fim da visita." },
  { id: "LZ-08", unidadeId: "lz-morumbi", data: "2026-04-24", ref: "CO-2140", notas: [3, 3, 3, 3, 3, 3, 3, 3], rec: 6, ticket: 250, perm: 27, at: "Atendimento morno.", ge: "Loja sem grande destaque." },
  { id: "LZ-09", unidadeId: "lz-morumbi", data: "2026-05-22", ref: "CO-2167", notas: [4, 3, 4, 3, 4, 3, 3, 4], rec: 7, ticket: 275, perm: 25, at: "Atendimento um pouco melhor.", ge: "Apresentacao da loja em evolucao." },
  { id: "LZ-10", unidadeId: "lz-campinas", data: "2026-03-26", ref: "CO-2124", notas: [4, 4, 4, 4, 4, 4, 4, 4], rec: 8, ticket: 300, perm: 24, at: "Atendimento cordial, pq a equipe e bem treinada.", ge: "Loja organizada e agradavel." },
  { id: "LZ-11", unidadeId: "lz-campinas", data: "2026-04-28", ref: "CO-2151", notas: [5, 4, 5, 4, 5, 4, 4, 5], rec: 9, ticket: 340, perm: 22, at: "Vendedor muito atencioso.", ge: "Visual da loja impecavel." },
  { id: "LZ-12", unidadeId: "lz-campinas", data: "2026-05-25", ref: "CO-2174", notas: [4, 5, 4, 5, 4, 4, 5, 4], rec: 9, ticket: 355, perm: 23, at: "Encerramento atencioso e pos-venda cuidadoso.", ge: "Loja bem montada e sinalizada." },
]);

export const avaliacoes: Avaliacao[] = [...avSabore, ...avVidaPlus, ...avLezard];

export const unidadesDoCliente = (clienteId: string) =>
  unidades.filter((u) => u.clienteId === clienteId);

export const avaliacoesDoCliente = (clienteId: string) =>
  avaliacoes.filter((a) => a.clienteId === clienteId);

/** Avaliacao que abre selecionada na Analise IA para um cliente. */
export function demoDefaultDoCliente(clienteId: string): string | undefined {
  return avaliacoes.find((a) => a.clienteId === clienteId && a.demoDefault)?.id;
}

export const CLIENTE_PADRAO = "cli-sabore";
