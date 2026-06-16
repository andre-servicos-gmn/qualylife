import type { BrandConfig, Tema } from "./types";

/**
 * Motor de tema em runtime.
 *
 * Cada cliente dirige o tema da AREA DE CONTEUDO (e do modo apresentacao) por
 * CSS variables aplicadas em um wrapper, sem tocar no :root global. Assim o
 * chrome da Qualylife mantem a identidade fixa dela e o conteudo adota a
 * identidade da empresa avaliada selecionada.
 *
 * Os tokens sao canais RGB ("r g b"), o mesmo formato que o Tailwind usa para
 * gerar variacoes de opacidade (ver tailwind.config.js e index.css).
 */

/** "#E8821E" | "#fff" -> "232 130 30". */
export function hexParaCanais(hex: string): string {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return "136 136 136";
  return `${r} ${g} ${b}`;
}

type Tokens =
  | "bg"
  | "surface"
  | "surface-2"
  | "border"
  | "text"
  | "muted"
  | "good"
  | "warn"
  | "bad";

const PALETA_ESCURA: Record<Tokens, string> = {
  bg: "11 11 15",
  surface: "20 20 27",
  "surface-2": "27 27 36",
  border: "38 38 51",
  text: "236 236 242",
  muted: "154 154 171",
  good: "52 211 153", // #34D399
  warn: "245 158 11", // #F59E0B
  bad: "239 68 68", // #EF4444
};

const PALETA_CLARA: Record<Tokens, string> = {
  bg: "247 247 249",
  surface: "255 255 255",
  "surface-2": "240 240 243",
  border: "226 226 232",
  text: "26 26 34",
  muted: "107 107 120",
  good: "21 128 61", // #15803D (contraste em fundo claro)
  warn: "180 83 9", // #B45309
  bad: "220 38 38", // #DC2626
};

function paletaBase(tema: Tema): Record<Tokens, string> {
  return tema === "claro" ? PALETA_CLARA : PALETA_ESCURA;
}

export interface CoresResolvidas {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  good: string;
  warn: string;
  bad: string;
  brand: string;
  brandSoft: string;
}

/**
 * Mapa de CSS variables para aplicar no wrapper de conteudo.
 *
 * Sobrescreve TANTO os canais "--x-rgb" (usados pelos utilitarios Tailwind)
 * QUANTO as cores derivadas "--x" (usadas pela classe .card e por estilos
 * crus). Sem reescrever a derivada, ela ficaria congelada no valor do :root,
 * e os containers nao trocariam de cor ao mudar o tema.
 */
export function variaveisDeMarca(brand: BrandConfig): Record<string, string> {
  const base = paletaBase(brand.tema);
  const vars: Record<string, string> = {};
  (Object.keys(base) as Tokens[]).forEach((token) => {
    vars[`--${token}-rgb`] = base[token];
    vars[`--${token}`] = `rgb(${base[token]})`;
  });
  const primaria = hexParaCanais(brand.corPrimaria);
  const destaque = hexParaCanais(brand.corDestaque);
  vars["--brand-rgb"] = primaria;
  vars["--brand"] = `rgb(${primaria})`;
  vars["--brand-soft-rgb"] = destaque;
  vars["--brand-soft"] = `rgb(${destaque})`;
  return vars;
}

/** Identidade da Qualylife (chrome administrativo): tema claro, laranja. */
export const BRAND_QUALYLIFE: BrandConfig = {
  nomeExibicao: "Qualylife",
  logo: null,
  corPrimaria: "#E8821E",
  corDestaque: "#F4A24C",
  tema: "claro",
};

/** Cores concretas (rgb()) para passar ao recharts, que aplica como atributo SVG. */
export function coresDeMarca(brand: BrandConfig): CoresResolvidas {
  const base = paletaBase(brand.tema);
  const rgb = (canais: string) => `rgb(${canais})`;
  return {
    bg: rgb(base.bg),
    surface: rgb(base.surface),
    surface2: rgb(base["surface-2"]),
    border: rgb(base.border),
    text: rgb(base.text),
    muted: rgb(base.muted),
    good: rgb(base.good),
    warn: rgb(base.warn),
    bad: rgb(base.bad),
    brand: rgb(hexParaCanais(brand.corPrimaria)),
    brandSoft: rgb(hexParaCanais(brand.corDestaque)),
  };
}

/** Cor solida para uma nota em [1..5], na escala bad -> warn -> good do tema. */
export function corDaNotaTema(valor: number, cores: CoresResolvidas): string {
  const v = Math.max(1, Math.min(5, valor));
  // Interpola entre os tokens do tema (em vez de cores fixas), para casar
  // com a paleta clara ou escura do cliente.
  const parse = (rgbStr: string) =>
    rgbStr
      .replace(/[rgb()]/g, "")
      .split(/[ ,]+/)
      .filter(Boolean)
      .map(Number);
  const bad = parse(cores.bad);
  const warn = parse(cores.warn);
  const good = parse(cores.good);
  const mix = (a: number[], b: number[], t: number) =>
    `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(" ")})`;
  return v <= 3 ? mix(bad, warn, (v - 1) / 2) : mix(warn, good, (v - 3) / 2);
}

/** Texto preto ou branco conforme a luminancia da cor de fundo. */
export function textoContraste(rgbStr: string): string {
  const [r, g, b] = rgbStr
    .replace(/[rgb()]/g, "")
    .split(/[ ,]+/)
    .filter(Boolean)
    .map(Number);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#0b0b0f" : "#ffffff";
}
