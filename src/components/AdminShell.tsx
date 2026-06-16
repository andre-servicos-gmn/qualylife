import type { ReactNode } from "react";
import { BRAND_QUALYLIFE } from "../theme";
import { Logo } from "./Logo";
import { ThemeScope } from "./ThemeScope";

/**
 * Frame do painel administrativo da Qualylife. Identidade fixa da Qualylife
 * (chrome), independente de qualquer cliente.
 */
export function AdminShell({
  titulo,
  subtitulo,
  acaoEsquerda,
  acaoDireita,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  acaoEsquerda?: ReactNode;
  acaoDireita?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ThemeScope brand={BRAND_QUALYLIFE} className="min-h-screen">
      <header className="border-b border-border bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-6 py-4">
          <Logo size="md" />
          <span className="hidden h-8 w-px bg-border sm:block" />
          <div className="min-w-0 flex-1">
            {acaoEsquerda}
            <h1 className="truncate font-display text-base font-semibold text-text">
              {titulo}
            </h1>
            {subtitulo && <p className="truncate text-xs text-muted">{subtitulo}</p>}
          </div>
          {acaoDireita}
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] animate-fade-slide px-6 py-7">
        {children}
      </main>
    </ThemeScope>
  );
}
