/**
 * Dataset de CONFORMIDADE (Sim/Nao), isolado do modelo de nota 0..5.
 *
 * Recria a base do dashboard de cliente oculto de varejo da Qualylife
 * (modelo Power BI): areas tematicas, perguntas com resposta Sim/Nao/N.A.,
 * lojas, dois ciclos de visita e meses. Os registros sao gerados de forma
 * deterministica, com percentuais realistas proximos ao modelo de referencia.
 */

export type Resposta = "sim" | "nao" | "na";

export interface Area {
  id: number;
  nome: string;
}

export interface Pergunta {
  id: string;
  texto: string;
  area: number;
  base: number; // % de conformidade base
  na?: boolean; // admite "Nao se aplica"
}

export const AREAS: Area[] = [
  { id: 1, nome: "1. Exterior da loja" },
  { id: 2, nome: "2. Ambiente interno" },
  { id: 3, nome: "3. Atendimento ao cliente" },
  { id: 4, nome: "4. Conhecimento tecnico" },
  { id: 5, nome: "5. Processo de compra" },
  { id: 6, nome: "6. Sinalizacao e informacao" },
  { id: 7, nome: "7. Pos-venda e finalizacao" },
];

export const PERGUNTAS: Pergunta[] = [
  { id: "ext-fachada", texto: "Fachada limpa e organizada?", area: 1, base: 97 },
  { id: "ext-sinalizacao", texto: "Sinalizacao visivel e clara?", area: 1, base: 98 },
  { id: "ext-iluminacao", texto: "Iluminacao adequada?", area: 1, base: 98 },
  { id: "ext-identidade", texto: "Identidade visual da marca bem aplicada?", area: 1, base: 99 },
  { id: "ext-obstaculos", texto: "Area em frente a loja livre de obstaculos?", area: 1, base: 90 },

  { id: "amb-limpo", texto: "Ambiente limpo e organizado?", area: 2, base: 89 },
  { id: "amb-produtos", texto: "Produtos bem dispostos e etiquetados?", area: 2, base: 97 },
  { id: "amb-cheiro", texto: "Cheiro agradavel?", area: 2, base: 94 },
  { id: "amb-musica", texto: "Musica ambiente suave e compativel com a loja?", area: 2, base: 82 },
  { id: "amb-iluminacao", texto: "Iluminacao interna agradavel e funcional?", area: 2, base: 99 },

  { id: "at-abordagem", texto: "Voce foi abordada por algum atendente?", area: 3, base: 58 },
  { id: "at-cumprimento", texto: "Operador(a) do caixa cumprimentou de forma cordial?", area: 3, base: 88 },
  { id: "at-uniforme", texto: "Operador(a) do caixa estava uniformizado?", area: 3, base: 99 },
  { id: "at-cracha", texto: "Operador(a) do caixa utilizava cracha?", area: 3, base: 80 },
  { id: "at-despedida", texto: "Operador(a) de caixa se despediu de forma cordial?", area: 3, base: 89 },

  { id: "ct-conhecimento", texto: "Atendente demonstrou conhecimento sobre os produtos?", area: 4, base: 86 },
  { id: "ct-tratamento", texto: "Atendente usou nome ou tratamento pessoal na conversa?", area: 4, base: 78 },
  { id: "ct-pressao", texto: "Respeito ao tempo do cliente (sem pressao para compra)?", area: 4, base: 90 },

  { id: "pc-espera", texto: "Tempo de espera para passar no caixa menor que 5 minutos?", area: 5, base: 92 },
  { id: "pc-caixa", texto: "Caixa organizado e funcionando corretamente?", area: 5, base: 94 },
  { id: "pc-finalizacao", texto: "Tempo de finalizacao da compra foi rapido?", area: 5, base: 98 },
  { id: "pc-embalagem", texto: "Embalagem condiz com a identidade da marca?", area: 5, base: 88 },
  { id: "pc-troca", texto: "Se houve troca, foi realizada conforme politica da loja?", area: 5, base: 93, na: true },

  { id: "si-placas", texto: "Placas informativas claras (setorizacao, promocoes, precos)?", area: 6, base: 97 },
  { id: "si-precos", texto: "Precos visiveis e atualizados?", area: 6, base: 97 },
  { id: "si-promocoes", texto: "Informacoes sobre promocoes ou eventos em destaque?", area: 6, base: 85 },

  { id: "pv-contato", texto: "Atendente mencionou formas de contato pos-venda?", area: 7, base: 93 },
  { id: "pv-reclamacao", texto: "Se houve reclamacao ou duvida, foi resolvido de imediato?", area: 7, base: 82, na: true },
];

export const LOJAS: string[] = [
  "Balneario",
  "Salvador Norte II",
  "Salvador Shopping I",
  "Maringa",
  "Porto Alegre I",
  "Porto Alegre II",
  "Sao Miguel",
  "Sao Bernardo II",
  "Aricanduva",
  "Carapicuiba",
  "Campinas",
  "Curitiba",
];

export const MESES = [
  { id: "2026-01", rotulo: "Jan" },
  { id: "2026-02", rotulo: "Fev" },
  { id: "2026-03", rotulo: "Mar" },
  { id: "2026-04", rotulo: "Abr" },
];

export const VISITAS = [1, 2] as const;

export interface Registro {
  loja: string;
  mes: string;
  visita: number;
  perguntaId: string;
  area: number;
  resposta: Resposta;
}

// Pseudo-aleatorio deterministico (sem estado, sem Math.random).
function rng(seed: number): number {
  const x = Math.sin(seed) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function gerar(): Registro[] {
  const regs: Registro[] = [];
  LOJAS.forEach((loja, li) => {
    const lojaOff = rng(li * 2.3) * 12 - 6; // -6..+6
    MESES.forEach((mes, mi) => {
      VISITAS.forEach((visita, vi) => {
        const visitaOff = visita === 2 ? rng(li * 3.1 + 0.5) * 6 - 3 : 0;
        const mesOff = mi * 0.6; // leve melhora ao longo dos meses
        PERGUNTAS.forEach((p, qi) => {
          const seed = li * 7919 + mi * 131 + vi * 17 + qi * 3 + 1;
          let resposta: Resposta;
          if (p.na && rng(seed * 1.7) < 0.12) {
            resposta = "na";
          } else {
            const taxa = clamp(p.base + lojaOff + visitaOff + mesOff, 35, 100);
            resposta = rng(seed) * 100 <= taxa ? "sim" : "nao";
          }
          regs.push({ loja, mes: mes.id, visita, perguntaId: p.id, area: p.area, resposta });
        });
      });
    });
  });
  return regs;
}

export const registros: Registro[] = gerar();

// ---------------------------------------------------------------------------
// Filtros e agregacoes
// ---------------------------------------------------------------------------

export interface Filtros {
  loja: string; // "todas" ou nome
  mes: string; // "todos" ou id
  visita: string; // "todas" ou "1"/"2"
}

function aplica(r: Registro, f: Filtros, ignorarVisita = false): boolean {
  if (f.loja !== "todas" && r.loja !== f.loja) return false;
  if (f.mes !== "todos" && r.mes !== f.mes) return false;
  if (!ignorarVisita && f.visita !== "todas" && String(r.visita) !== f.visita) return false;
  return true;
}

/** Conformidade = sim / (sim + nao), ignorando N.A. */
function conformidade(regs: Registro[]): number {
  const sim = regs.filter((r) => r.resposta === "sim").length;
  const nao = regs.filter((r) => r.resposta === "nao").length;
  const total = sim + nao;
  return total ? (sim / total) * 100 : 0;
}

export function mediaGeral(f: Filtros): number {
  return conformidade(registros.filter((r) => aplica(r, f)));
}

export function qtdLojas(f: Filtros): number {
  const regs = registros.filter((r) => aplica(r, f));
  return new Set(regs.map((r) => r.loja)).size;
}

export interface SerieVisita {
  rotulo: string;
  v1: number;
  v2: number;
}

/** Conformidade por mes, separada por visita (barras agrupadas). */
export function porMes(f: Filtros): SerieVisita[] {
  return MESES.map((m) => {
    const base = registros.filter((r) => r.mes === m.id && aplica(r, f, true));
    return {
      rotulo: m.rotulo,
      v1: conformidade(base.filter((r) => r.visita === 1)),
      v2: conformidade(base.filter((r) => r.visita === 2)),
    };
  });
}

/** Conformidade por unidade, separada por visita. */
export function porUnidade(f: Filtros): SerieVisita[] {
  return LOJAS.map((loja) => {
    const base = registros.filter((r) => r.loja === loja && aplica(r, f, true));
    return {
      rotulo: loja,
      v1: conformidade(base.filter((r) => r.visita === 1)),
      v2: conformidade(base.filter((r) => r.visita === 2)),
    };
  }).filter((s) => s.v1 > 0 || s.v2 > 0);
}

/** Conformidade por area, separada por visita. */
export function porArea(f: Filtros): SerieVisita[] {
  return AREAS.map((a) => {
    const base = registros.filter((r) => r.area === a.id && aplica(r, f, true));
    return {
      rotulo: a.nome,
      v1: conformidade(base.filter((r) => r.visita === 1)),
      v2: conformidade(base.filter((r) => r.visita === 2)),
    };
  });
}

export interface DonutPergunta {
  id: string;
  texto: string;
  area: number;
  sim: number;
  nao: number;
  na: number;
}

/** Distribuicao Sim/Nao/N.A. por pergunta (donuts). */
export function porPergunta(f: Filtros): DonutPergunta[] {
  return PERGUNTAS.map((p) => {
    const regs = registros.filter((r) => r.perguntaId === p.id && aplica(r, f));
    const total = regs.length || 1;
    const sim = regs.filter((r) => r.resposta === "sim").length;
    const nao = regs.filter((r) => r.resposta === "nao").length;
    const na = regs.filter((r) => r.resposta === "na").length;
    return {
      id: p.id,
      texto: p.texto,
      area: p.area,
      sim: (sim / total) * 100,
      nao: (nao / total) * 100,
      na: (na / total) * 100,
    };
  });
}

export interface Comentario {
  loja: string;
  texto: string;
}

export const comentarios: Comentario[] = [
  { loja: "Porto Alegre I", texto: "A atendente da loja foi extremamente cordial e se mostrou interessada em resolver o meu problema." },
  { loja: "Porto Alegre I", texto: "A atendente foi muito cordial. A loja nao ficou bem sinalizada quanto ao segundo piso. Importante colocar o visor para o cliente enquanto registram os produtos." },
  { loja: "Carapicuiba", texto: "A atendente foi muito simpatica e atenciosa." },
  { loja: "Porto Alegre II", texto: "A caixa foi extremamente cordial, inclusive falando sobre produtos e promocoes na loja e sobre formas de pagamento." },
  { loja: "Maringa", texto: "Esperei alguns minutos para ser abordada, mas o atendimento depois foi atencioso." },
  { loja: "Salvador Shopping I", texto: "Loja muito bem organizada e cheirosa. O operador nao estava com cracha." },
  { loja: "Sao Miguel", texto: "Faltou sinalizacao de precos em algumas prateleiras." },
  { loja: "Balneario", texto: "Atendimento rapido no caixa e embalagem caprichada, dentro do padrao da marca." },
];
