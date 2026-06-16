import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Tile de KPI com chip de icone. Numero sempre em mono (leitura de instrumento).
 * Quando recebe onClick, vira clicavel (com indicador) e acessivel por teclado.
 */
export function KpiTile({
  icone: Icone,
  rotulo,
  valor,
  sufixo,
  nota,
  alerta = false,
  onClick,
}: {
  icone: LucideIcon;
  rotulo: string;
  valor: string;
  sufixo?: string;
  nota?: ReactNode;
  alerta?: boolean;
  onClick?: () => void;
}) {
  const clicavel = !!onClick;
  return (
    <div
      {...(clicavel
        ? {
            role: "button",
            tabIndex: 0,
            onClick,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            },
          }
        : {})}
      className={`card flex items-center gap-3 p-4 ${
        clicavel ? "cursor-pointer transition-colors hover:border-brand/40" : ""
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          alerta ? "bg-bad/10 text-bad" : "bg-brand/10 text-brand-soft"
        }`}
      >
        <Icone size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`metric text-2xl font-bold leading-none ${alerta ? "text-bad" : "text-text"}`}>
          {valor}
          {sufixo && <span className="ml-0.5 text-sm font-normal text-muted">{sufixo}</span>}
        </p>
        <p className="mt-1 truncate text-xs text-muted">{rotulo}</p>
        {nota && <div className="mt-1">{nota}</div>}
      </div>
      {clicavel && <ChevronRight size={16} className="shrink-0 text-muted" />}
    </div>
  );
}
