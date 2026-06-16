import type { BrandConfig } from "../types";

const ALTURA = { sm: "h-6", md: "h-8", lg: "h-11", xl: "h-16" } as const;
const TEXTO = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl",
  xl: "text-5xl",
} as const;

/**
 * Marca da empresa avaliada. Usa o logo enviado (dataURL) quando existe,
 * senao cai no fallback textual com o nome de exibicao na cor da marca.
 * A classe "marca-cliente" preserva a cor da marca na impressao.
 */
export function BrandMark({
  brand,
  size = "md",
  className = "",
}: {
  brand: BrandConfig;
  size?: keyof typeof ALTURA;
  className?: string;
}) {
  if (brand.logo) {
    return (
      <img
        src={brand.logo}
        alt={brand.nomeExibicao}
        className={`${ALTURA[size]} w-auto object-contain ${className}`}
      />
    );
  }
  return (
    <span
      className={`marca-cliente font-display font-bold tracking-tight text-brand ${TEXTO[size]} ${className}`}
    >
      {brand.nomeExibicao}
    </span>
  );
}
