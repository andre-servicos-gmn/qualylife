import type { CSSProperties, ReactNode } from "react";
import type { BrandConfig } from "../types";
import { variaveisDeMarca } from "../theme";

/**
 * Aplica a identidade visual de um cliente a um subtree, via CSS variables
 * inline. O chrome da Qualylife (fora deste wrapper) segue intacto.
 * O proprio wrapper ja pinta fundo e texto com os tokens do tema.
 */
export function ThemeScope({
  brand,
  children,
  className = "",
  style,
}: {
  brand: BrandConfig;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const vars = variaveisDeMarca(brand) as CSSProperties;
  return (
    <div
      data-theme-scope
      style={{ ...vars, ...style }}
      className={`bg-bg text-text ${className}`}
    >
      {children}
    </div>
  );
}
