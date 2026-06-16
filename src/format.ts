import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

/** Score 0..5 com uma casa decimal e virgula (pt-BR). Ex.: 3,9 */
export function fmtScore(n: number): string {
  return n.toFixed(1).replace(".", ",");
}

/** NPS inteiro com sinal explicito. Ex.: +39 */
export function fmtNps(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

/** Valor em reais. Ex.: R$ 82 */
export function fmtMoeda(n: number): string {
  return n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

/** Data ISO -> "20 mar 2026". */
export function fmtData(iso: string): string {
  return format(parseISO(iso), "dd MMM yyyy", { locale: ptBR });
}

/** Data ISO -> "20/03". */
export function fmtDataCurta(iso: string): string {
  return format(parseISO(iso), "dd/MM", { locale: ptBR });
}

// ---------------------------------------------------------------------------
// Escala de cor por nota (0..5). Semantica, nao decorativa:
//   1 -> --bad, 3 -> --warn, 5 -> --good. Interpolacao linear entre os stops.
// Os RGB espelham os tokens --bad/--warn/--good de src/index.css.
// ---------------------------------------------------------------------------
const STOP_BAD = [239, 68, 68]; // #EF4444
const STOP_WARN = [245, 158, 11]; // #F59E0B
const STOP_GOOD = [52, 211, 153]; // #34D399

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function mistura(c1: number[], c2: number[], t: number): string {
  return `rgb(${lerp(c1[0], c2[0], t)}, ${lerp(c1[1], c2[1], t)}, ${lerp(
    c1[2],
    c2[2],
    t,
  )})`;
}

/** Cor solida para uma nota em [1..5]. */
export function corDaNota(valor: number): string {
  const v = Math.max(1, Math.min(5, valor));
  if (v <= 3) {
    return mistura(STOP_BAD, STOP_WARN, (v - 1) / 2);
  }
  return mistura(STOP_WARN, STOP_GOOD, (v - 3) / 2);
}

/**
 * Le um token de cor resolvido como rgb() concreto, a partir dos canais
 * "--<nome>-rgb" do :root. Usado para passar cores ao recharts, que aplica
 * stroke/fill como atributos SVG (onde var() nem sempre resolve de forma
 * consistente entre navegadores). Respeita a troca de marca, pois le a mesma
 * fonte de verdade dos tokens.
 */
export function tokenColor(nome: string): string {
  if (typeof window === "undefined") return "#888888";
  const canais = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${nome}-rgb`)
    .trim();
  return canais ? `rgb(${canais})` : "#888888";
}

/** Token semantico para uma nota, usado para escolher cor de KPI/badge. */
export function tokenDaNota(valor: number): "good" | "warn" | "bad" {
  if (valor >= 4) return "good";
  if (valor >= 3) return "warn";
  return "bad";
}

/**
 * Classe de cor de texto (literal) para uma nota. Precisa retornar a classe
 * completa para que o Tailwind a detecte na varredura (nada de interpolar
 * `text-${token}`, que o JIT nao consegue resolver).
 */
export function classeTextoNota(valor: number): string {
  if (valor >= 4) return "text-good";
  if (valor >= 3) return "text-warn";
  return "text-bad";
}
