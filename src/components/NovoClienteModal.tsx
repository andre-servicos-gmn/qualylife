import { type ReactNode, useEffect, useState } from "react";
import { Download, Plus, Trash2, UserPlus, X } from "lucide-react";
import type { Cliente, Tema } from "../types";
import { useCliente } from "../store/ClienteContext";
import { exportarFormularioCsv } from "../data/formulario";
import { fmtScore } from "../format";

interface CritDraft {
  nome: string;
  meta: number;
}

const CRITERIOS_PADRAO: CritDraft[] = [
  { nome: "Atendimento", meta: 4.2 },
  { nome: "Tempo de espera", meta: 4.0 },
  { nome: "Limpeza", meta: 4.2 },
  { nome: "Ambiente", meta: 4.0 },
  { nome: "Cordialidade", meta: 4.2 },
];

export function NovoClienteModal({
  aoFechar,
  notificar,
}: {
  aoFechar: () => void;
  notificar: (m: string) => void;
}) {
  const { criarCliente, selecionarCliente } = useCliente();

  const [nome, setNome] = useState("");
  const [segmento, setSegmento] = useState("");
  const [nomeExibicao, setNomeExibicao] = useState("");
  const [corPrimaria, setCorPrimaria] = useState("#2563EB");
  const [corDestaque, setCorDestaque] = useState("#60A5FA");
  const [tema, setTema] = useState<Tema>("claro");
  const [metaGeral, setMetaGeral] = useState(4.2);
  const [criterios, setCriterios] = useState<CritDraft[]>(CRITERIOS_PADRAO);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aoFechar]);

  const ativos = criterios.filter((c) => c.nome.trim().length > 0);
  const nomeFinal = nome.trim();

  function exportar() {
    exportarFormularioCsv(nomeFinal || "cliente", ativos.length ? ativos : criterios);
    notificar("Formulario exportado em CSV.");
  }

  function cadastrar() {
    if (!nomeFinal) {
      notificar("Informe o nome da empresa.");
      return;
    }
    if (ativos.length === 0) {
      notificar("Adicione ao menos um criterio.");
      return;
    }
    const base = Date.now().toString(36);
    const cliente: Cliente = {
      id: `cli-novo-${base}`,
      nome: nomeFinal,
      segmento: segmento.trim() || "Geral",
      metaGeral,
      criterios: ativos.map((c, i) => ({
        id: `crit-${base}-${i}`,
        nome: c.nome.trim(),
        meta: c.meta,
        ativo: true,
      })),
      brand: {
        nomeExibicao: nomeExibicao.trim() || nomeFinal,
        logo: null,
        corPrimaria,
        corDestaque,
        tema,
      },
    };
    criarCliente(cliente);
    selecionarCliente(cliente.id);
    notificar(`${cliente.nome} cadastrado.`);
    aoFechar();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cadastrar novo cliente"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={aoFechar} />

      <div className="relative flex max-h-[88vh] w-full max-w-xl flex-col rounded-card border border-border bg-bg shadow-card">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <UserPlus size={18} />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-text">Novo cliente</h3>
              <p className="text-xs text-muted">Cadastre a empresa avaliada e o formulario de coleta</p>
            </div>
          </div>
          <button onClick={aoFechar} aria-label="Fechar" className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-text">
            <X size={18} />
          </button>
        </header>

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Nome da empresa">
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Rede Aurora" className={input} />
            </Campo>
            <Campo rotulo="Segmento">
              <input value={segmento} onChange={(e) => setSegmento(e.target.value)} placeholder="Ex.: Farmacias" className={input} />
            </Campo>
          </div>

          <Campo rotulo="Nome de exibicao">
            <input value={nomeExibicao} onChange={(e) => setNomeExibicao(e.target.value)} placeholder="Usa o nome da empresa se vazio" className={input} />
          </Campo>

          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Cor primaria">
              <Cor valor={corPrimaria} aoMudar={setCorPrimaria} />
            </Campo>
            <Campo rotulo="Cor de destaque">
              <Cor valor={corDestaque} aoMudar={setCorDestaque} />
            </Campo>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Tema">
              <div className="flex rounded-lg border border-border bg-surface p-0.5">
                {(["claro", "escuro"] as const).map((t) => (
                  <button key={t} onClick={() => setTema(t)} className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${tema === t ? "bg-brand/20 text-text" : "text-muted"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </Campo>
            <Campo rotulo={`Meta geral: ${fmtScore(metaGeral)}`}>
              <input type="range" min={1} max={5} step={0.1} value={metaGeral} onChange={(e) => setMetaGeral(Number(e.target.value))} className="w-full accent-[color:var(--brand)]" />
            </Campo>
          </div>

          {/* Criterios */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">Criterios / perguntas do formulario</span>
              <button
                onClick={() => setCriterios((c) => [...c, { nome: "", meta: metaGeral }])}
                className="flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-xs font-medium text-text hover:bg-surface-2"
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>
            {criterios.map((c, i) => (
              <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5">
                <input
                  value={c.nome}
                  onChange={(e) => setCriterios((cs) => cs.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))}
                  placeholder="Nome do criterio"
                  className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  step={0.1}
                  value={c.meta}
                  onChange={(e) => setCriterios((cs) => cs.map((x, j) => (j === i ? { ...x, meta: Number(e.target.value) } : x)))}
                  className="metric w-14 rounded border border-border bg-surface px-1.5 py-1 text-sm text-text"
                  title="Meta do criterio"
                />
                <button onClick={() => setCriterios((cs) => cs.filter((_, j) => j !== i))} aria-label="Remover criterio" className="rounded p-1 text-muted hover:text-bad">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
          <button
            onClick={exportar}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            <Download size={15} /> Exportar formulario (CSV)
          </button>
          <div className="flex items-center gap-2">
            <button onClick={aoFechar} className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-text">
              Cancelar
            </button>
            <button onClick={cadastrar} className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-bg transition-colors hover:bg-brand-soft">
              <UserPlus size={15} /> Cadastrar cliente
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

const input =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text focus:border-brand-soft";

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs text-muted">{rotulo}</span>
      {children}
    </label>
  );
}

function Cor({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input type="color" value={valor} onChange={(e) => aoMudar(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-border bg-surface" />
      <input value={valor} onChange={(e) => aoMudar(e.target.value)} className="metric w-24 rounded-lg border border-border bg-surface px-2 py-1.5 text-sm uppercase text-text focus:border-brand-soft" />
    </div>
  );
}
