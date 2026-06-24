import { type ReactNode, useEffect, useMemo } from "react";
import { Check, CheckCircle2, SpellCheck, Wand2, X } from "lucide-react";
import type { Cliente } from "../types";
import { avaliacoesDoCliente, unidadesDoCliente } from "../data/seed";
import { corrigirTexto, detectarErrosTexto, type ErroPt } from "../data/portugues";
import { useCliente } from "../store/ClienteContext";
import { Badge } from "./Badge";

interface Achado {
  chave: string;
  unidade: string;
  ref: string;
  campo: string;
  texto: string;
  erros: ErroPt[];
  resolvida: boolean;
}

function rotuloCampo(chave: string): string {
  return chave.charAt(0).toUpperCase() + chave.slice(1);
}

function realcar(texto: string, erros: ErroPt[]): ReactNode[] {
  const partes: ReactNode[] = [];
  let pos = 0;
  erros.forEach((e, i) => {
    if (e.inicio > pos) partes.push(<span key={`t${i}`}>{texto.slice(pos, e.inicio)}</span>);
    partes.push(
      <mark
        key={`m${i}`}
        className="rounded bg-bad/15 px-0.5 font-medium text-bad"
        title={`${e.tipo}: sugestao "${e.sugestao}"`}
      >
        {texto.slice(e.inicio, e.fim)}
      </mark>,
    );
    pos = e.fim;
  });
  if (pos < texto.length) partes.push(<span key="fim">{texto.slice(pos)}</span>);
  return partes;
}

export function RevisaoModal({
  cliente,
  aoFechar,
}: {
  cliente: Cliente;
  aoFechar: () => void;
}) {
  const { correcoes, resolvidas, aplicarCorrecao, alternarResolvida } = useCliente();

  const achados = useMemo<Achado[]>(() => {
    const uns = new Map(unidadesDoCliente(cliente.id).map((u) => [u.id, u.nome]));
    const lista: Achado[] = [];
    for (const av of avaliacoesDoCliente(cliente.id)) {
      for (const [campo, original] of Object.entries(av.comentarios)) {
        const chave = `${av.id}:${campo}`;
        const texto = correcoes[chave] ?? original;
        const erros = detectarErrosTexto(texto);
        if (erros.length > 0) {
          lista.push({
            chave,
            unidade: uns.get(av.unidadeId) ?? "",
            ref: av.avaliadorRef,
            campo,
            texto,
            erros,
            resolvida: !!resolvidas[chave],
          });
        }
      }
    }
    return lista;
  }, [cliente.id, correcoes, resolvidas]);

  const ativos = achados.filter((a) => !a.resolvida);
  const totalAtivos = ativos.reduce((a, b) => a + b.erros.length, 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aoFechar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Revisao de respostas"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={aoFechar} />

      <div className="relative flex max-h-[86vh] w-full max-w-2xl flex-col rounded-card border border-border bg-bg shadow-card">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                totalAtivos > 0 ? "bg-bad/10 text-bad" : "bg-good/10 text-good"
              }`}
            >
              <SpellCheck size={18} />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-text">
                Revisao de respostas
              </h3>
              <p className="text-xs text-muted">
                {cliente.brand.nomeExibicao} · {totalAtivos} pendente
                {totalAtivos === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <button onClick={aoFechar} aria-label="Fechar" className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-text">
            <X size={18} />
          </button>
        </header>

        <div className="flex flex-col gap-3 overflow-y-auto p-5">
          {achados.length === 0 ? (
            <div className="flex items-center gap-3 py-6 text-sm text-muted">
              <CheckCircle2 size={20} className="text-good" />
              Nenhum erro pendente nas respostas deste cliente.
            </div>
          ) : (
            achados.map((a) => (
              <div
                key={a.chave}
                className={`rounded-lg border bg-surface p-4 transition-opacity ${
                  a.resolvida ? "border-good/40 opacity-60" : "border-border"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-text">{a.unidade}</span>
                    <span>·</span>
                    <span className="metric">{a.ref}</span>
                    <span>·</span>
                    <span>{rotuloCampo(a.campo)}</span>
                  </span>
                  {a.resolvida ? (
                    <Badge tom="good">
                      <Check size={11} /> Resolvida
                    </Badge>
                  ) : (
                    <span className="text-bad">
                      {a.erros.length} {a.erros.length === 1 ? "erro" : "erros"}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-text">{realcar(a.texto, a.erros)}</p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {a.erros.map((e, j) => (
                    <span key={j} className="flex items-center gap-1 rounded-md border border-border bg-surface-2/50 px-2 py-1 text-xs">
                      <span className="text-bad line-through">{e.trecho}</span>
                      <span className="text-muted">{"->"}</span>
                      <span className="font-medium text-text">{e.correcao}</span>
                      <Badge tom="neutro">{e.tipo}</Badge>
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <button
                    onClick={() => alternarResolvida(a.chave)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      a.resolvida
                        ? "border-good/40 bg-good/10 text-good"
                        : "border-border bg-surface text-text hover:bg-surface-2"
                    }`}
                  >
                    <Check size={14} />
                    {a.resolvida ? "Resolvida" : "Marcar como resolvida"}
                  </button>
                  <button
                    onClick={() => aplicarCorrecao(a.chave, corrigirTexto(a.texto, a.erros))}
                    className="flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-bg transition-colors hover:bg-brand-soft"
                  >
                    <Wand2 size={14} /> Alterar no sistema
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
