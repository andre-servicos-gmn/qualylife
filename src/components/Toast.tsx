import { useEffect } from "react";
import { Info, X } from "lucide-react";

export interface ToastData {
  id: number;
  mensagem: string;
}

/**
 * Toast discreto, canto inferior direito. Sumira sozinho; tambem
 * pode ser fechado no X. Some na impressao.
 */
export function Toast({
  toast,
  aoFechar,
}: {
  toast: ToastData | null;
  aoFechar: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(aoFechar, 5000);
    return () => clearTimeout(t);
  }, [toast, aoFechar]);

  if (!toast) return null;

  return (
    <div
      data-print-hide
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm animate-fade-slide items-start gap-3 rounded-card border border-border bg-surface-2 px-4 py-3 shadow-card"
    >
      <Info size={18} className="mt-0.5 shrink-0 text-brand-soft" />
      <p className="text-sm leading-snug text-text">{toast.mensagem}</p>
      <button
        onClick={aoFechar}
        aria-label="Fechar aviso"
        className="ml-1 shrink-0 rounded p-0.5 text-muted transition-colors hover:text-text"
      >
        <X size={16} />
      </button>
    </div>
  );
}
