/**
 * Logo da Qualylife, recriado como wordmark para se adaptar ao tema.
 *
 * Reproduz a marca "Qualylife" com o "Q" e "life" em laranja (cor da marca)
 * e "ualy" na cor de texto, que fica clara no tema escuro e escura na
 * impressao. A classe "logo-brand" mantem o laranja vivo no PDF (ver o
 * bloco @media print em index.css).
 *
 * Para usar o arquivo oficial da Qualylife no lugar desta recriacao, basta
 * trocar este componente por uma <img src="/qualylife-logo.svg" />.
 */

import type { CSSProperties } from "react";

/** Canais da cor da Qualylife, para fixar o laranja do logo. */
export const MARCA_QUALYLIFE_RGB = "232 130 30";

const TAMANHOS = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
} as const;

export function Logo({
  size = "md",
  tagline = false,
  className = "",
}: {
  size?: keyof typeof TAMANHOS;
  tagline?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <div
        className={`font-display font-bold leading-none tracking-tight ${TAMANHOS[size]}`}
      >
        <span className="logo-brand text-brand" style={{ fontSize: "1.12em" }}>
          Q
        </span>
        <span className="text-text">ualy</span>
        <span className="logo-brand text-brand">life</span>
      </div>
      {tagline && (
        <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.14em] text-muted">
          Consulting · Research · Auditing · Training
        </div>
      )}
    </div>
  );
}

/**
 * Logo da Qualylife com o laranja fixo, para uso DENTRO de areas tematizadas
 * com a identidade de um cliente (relatorio, apresentacao, workspace). Sobrescreve
 * apenas --brand-rgb; o "ualy" segue a cor de texto do tema, mantendo a leitura.
 */
export function MarcaQualylife(props: {
  size?: keyof typeof TAMANHOS;
  tagline?: boolean;
  className?: string;
}) {
  return (
    <span style={{ "--brand-rgb": MARCA_QUALYLIFE_RGB } as CSSProperties}>
      <Logo {...props} />
    </span>
  );
}
