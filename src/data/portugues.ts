/**
 * Detector heuristico de erros de portugues nas respostas abertas dos
 * avaliadores. Sem API: usa um conjunto curado de regras de erros comuns,
 * escolhidas para nao depender de acentuacao.
 *
 * Cada erro carrega a "correcao" exata (texto que substitui o trecho), usada
 * pelo botao "Alterar no sistema".
 */

export type TipoErro =
  | "Grafia"
  | "Abreviacao"
  | "Concordancia"
  | "Conjugacao"
  | "Pronome"
  | "Mau/Mal"
  | "Repeticao";

interface Regra {
  re: RegExp;
  sugestao: string;
  tipo: TipoErro;
  correcao: (m: RegExpExecArray) => string;
}

const REGRAS: Regra[] = [
  { re: /\bconcerteza\b/gi, sugestao: "com certeza", tipo: "Grafia", correcao: () => "com certeza" },
  { re: /\bderrepente\b/gi, sugestao: "de repente", tipo: "Grafia", correcao: () => "de repente" },
  { re: /\bnaum\b/gi, sugestao: "nao", tipo: "Grafia", correcao: () => "nao" },
  { re: /\bmenas\b/gi, sugestao: "menos", tipo: "Grafia", correcao: () => "menos" },
  { re: /\ba\s+onde\b/gi, sugestao: "aonde", tipo: "Grafia", correcao: () => "aonde" },
  { re: /\bvc\b/gi, sugestao: "voce", tipo: "Abreviacao", correcao: () => "voce" },
  { re: /\bpq\b/gi, sugestao: "porque", tipo: "Abreviacao", correcao: () => "porque" },
  { re: /\bseje\b/gi, sugestao: "seja", tipo: "Conjugacao", correcao: () => "seja" },
  { re: /\bhouveram\b/gi, sugestao: "houve", tipo: "Concordancia", correcao: () => "houve" },
  {
    re: /\bmim\s+(fazer|ver|ir|pegar|escolher|avaliar|comprar|ajudar|falar)\b/gi,
    sugestao: "eu (mim nao conjuga verbo)",
    tipo: "Pronome",
    correcao: (m) => `eu ${m[1]}`,
  },
  {
    re: /\bmau\s+((?:atend|educad|recebid|trein|inform|sucedid)\w*)/gi,
    sugestao: "mal",
    tipo: "Mau/Mal",
    correcao: (m) => `mal ${m[1]}`,
  },
  {
    re: /\b([a-zA-Zà-úÀ-Ú]{3,})\s+\1\b/gi,
    sugestao: "palavra repetida",
    tipo: "Repeticao",
    correcao: (m) => m[1],
  },
];

export interface ErroPt {
  trecho: string;
  sugestao: string;
  correcao: string;
  tipo: TipoErro;
  inicio: number;
  fim: number;
}

/** Detecta erros em um texto, sem sobreposicao, ordenados pela posicao. */
export function detectarErrosTexto(texto: string): ErroPt[] {
  const achados: ErroPt[] = [];
  for (const regra of REGRAS) {
    regra.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regra.re.exec(texto)) !== null) {
      achados.push({
        trecho: m[0],
        sugestao: regra.sugestao,
        correcao: regra.correcao(m),
        tipo: regra.tipo,
        inicio: m.index,
        fim: m.index + m[0].length,
      });
      if (m.index === regra.re.lastIndex) regra.re.lastIndex++;
    }
  }
  achados.sort((a, b) => a.inicio - b.inicio);
  const limpo: ErroPt[] = [];
  let ultimoFim = -1;
  for (const a of achados) {
    if (a.inicio >= ultimoFim) {
      limpo.push(a);
      ultimoFim = a.fim;
    }
  }
  return limpo;
}

/** Aplica todas as correcoes ao texto (da direita para a esquerda). */
export function corrigirTexto(texto: string, erros: ErroPt[]): string {
  let r = texto;
  [...erros]
    .sort((a, b) => b.inicio - a.inicio)
    .forEach((e) => {
      r = r.slice(0, e.inicio) + e.correcao + r.slice(e.fim);
    });
  return r;
}
