import type { ReactNode } from "react";

/** Moldura padrao dos cards de grafico: titulo, descricao e corpo. */
export function ChartCard({
  titulo,
  descricao,
  acao,
  children,
  className = "",
}: {
  titulo: string;
  descricao?: string;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card flex flex-col p-5 ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-text">{titulo}</h3>
          {descricao && (
            <p className="mt-0.5 text-xs text-muted">{descricao}</p>
          )}
        </div>
        {acao}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}
