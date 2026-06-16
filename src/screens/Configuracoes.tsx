import { useEffect, useRef, useState } from "react";
import { Download, Eye, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import type { BrandConfig, Criterio } from "../types";
import { avaliacoesDoCliente } from "../data/seed";
import { scoreRede } from "../data/metrics";
import { coresDeMarca, textoContraste } from "../theme";
import { exportarFormularioCsv } from "../data/formulario";
import { useCliente } from "../store/ClienteContext";
import { ThemeScope } from "../components/ThemeScope";
import { BrandMark } from "../components/BrandMark";
import { SeloMeta } from "../components/SeloMeta";
import { Badge } from "../components/Badge";
import { fmtScore } from "../format";

const TAMANHO_MAX = 1024 * 1024; // 1 MB
const TIPOS_OK = ["image/png", "image/svg+xml", "image/jpeg", "image/webp"];

interface Rascunho {
  brand: BrandConfig;
  criterios: Criterio[];
  metaGeral: number;
}

export function Configuracoes({ notificar }: { notificar: (m: string) => void }) {
  const { cliente, salvarConfig, restaurarPadrao } = useCliente();
  const [rascunho, setRascunho] = useState<Rascunho>(() => clonar(cliente));
  const fileRef = useRef<HTMLInputElement>(null);

  // Reinicia o rascunho quando troca a empresa avaliada no topbar.
  useEffect(() => {
    setRascunho(clonar(cliente));
  }, [cliente.id]);

  function patchBrand(p: Partial<BrandConfig>) {
    setRascunho((r) => ({ ...r, brand: { ...r.brand, ...p } }));
  }

  function aoEnviarLogo(file: File | undefined) {
    if (!file) return;
    if (!TIPOS_OK.includes(file.type)) {
      notificar("Use uma imagem PNG, SVG, JPG ou WEBP.");
      return;
    }
    if (file.size > TAMANHO_MAX) {
      notificar("A imagem deve ter ate 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => patchBrand({ logo: String(reader.result) });
    reader.readAsDataURL(file);
  }

  function salvar() {
    salvarConfig(cliente.id, {
      brand: rascunho.brand,
      criterios: rascunho.criterios,
      metaGeral: rascunho.metaGeral,
    });
    notificar("Personalizacao salva e aplicada.");
  }

  function restaurar() {
    restaurarPadrao(cliente.id);
    notificar("Identidade e criterios voltaram ao padrao.");
  }

  const ativos = rascunho.criterios.filter((c) => c.ativo);
  const scorePreview = scoreRede(avaliacoesDoCliente(cliente.id), ativos);
  const coresPreview = coresDeMarca(rascunho.brand);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-text">
            Identidade & personalizacao
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Configurando {cliente.nome}. As mudancas aplicam ao conteudo do
            dashboard e ao modo apresentacao.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              exportarFormularioCsv(cliente.nome, ativos);
              notificar("Formulario exportado em CSV.");
            }}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            <Download size={15} /> Exportar formulario
          </button>
          <button
            onClick={restaurar}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            <RotateCcw size={15} /> Restaurar padrao
          </button>
          <button
            onClick={salvar}
            className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-bg transition-colors hover:bg-brand-soft"
          >
            <Save size={15} /> Salvar
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Formulario */}
        <div className="flex flex-col gap-5">
          {/* Identidade visual */}
          <section className="card flex flex-col gap-4 p-5">
            <h3 className="text-sm font-semibold text-text">Identidade visual</h3>

            <Campo rotulo="Nome de exibicao">
              <input
                value={rascunho.brand.nomeExibicao}
                onChange={(e) => patchBrand({ nomeExibicao: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text focus:border-brand-soft"
              />
            </Campo>

            <Campo rotulo="Logo">
              <div className="flex items-center gap-3">
                <div className="flex h-12 min-w-[96px] items-center justify-center rounded-lg border border-border bg-surface-2 px-3">
                  {rascunho.brand.logo ? (
                    <img
                      src={rascunho.brand.logo}
                      alt="Logo"
                      className="h-8 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-xs text-muted">sem logo</span>
                  )}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text hover:bg-surface-2"
                >
                  <Upload size={14} /> Enviar imagem
                </button>
                {rascunho.brand.logo && (
                  <button
                    onClick={() => patchBrand({ logo: null })}
                    className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted hover:text-bad"
                  >
                    <Trash2 size={14} /> Remover
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/svg+xml,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    aoEnviarLogo(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                PNG, SVG, JPG ou WEBP de ate 1 MB. Sem logo, usamos o nome de
                exibicao na cor da marca.
              </p>
            </Campo>

            <div className="grid grid-cols-2 gap-4">
              <Campo rotulo="Cor primaria">
                <CorInput
                  valor={rascunho.brand.corPrimaria}
                  aoMudar={(corPrimaria) => patchBrand({ corPrimaria })}
                />
              </Campo>
              <Campo rotulo="Cor de destaque">
                <CorInput
                  valor={rascunho.brand.corDestaque}
                  aoMudar={(corDestaque) => patchBrand({ corDestaque })}
                />
              </Campo>
            </div>

            <Campo rotulo="Tema">
              <div className="flex rounded-lg border border-border bg-surface p-0.5">
                {(["claro", "escuro"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => patchBrand({ tema: t })}
                    className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                      rascunho.brand.tema === t ? "bg-brand/20 text-text" : "text-muted"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Campo>
          </section>

          {/* Criterios */}
          <section className="card flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">Criterios de avaliacao</h3>
              <button
                onClick={() =>
                  setRascunho((r) => ({
                    ...r,
                    criterios: [
                      ...r.criterios,
                      {
                        id: `c-${r.criterios.length + 1}-${r.criterios.reduce((s, c) => s + c.nome.length, 0)}`,
                        nome: "Novo criterio",
                        meta: r.metaGeral,
                        ativo: true,
                      },
                    ],
                  }))
                }
                className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text hover:bg-surface-2"
              >
                <Plus size={13} /> Adicionar criterio
              </button>
            </div>
            <p className="text-xs text-muted">
              Mudar os criterios reorganiza os graficos e a analise. Apenas os
              ativos entram nas metricas.
            </p>
            <div className="flex flex-col gap-2">
              {rascunho.criterios.map((c, i) => (
                <CriterioLinha
                  key={c.id}
                  criterio={c}
                  aoMudar={(patch) =>
                    setRascunho((r) => ({
                      ...r,
                      criterios: r.criterios.map((x, j) =>
                        j === i ? { ...x, ...patch } : x,
                      ),
                    }))
                  }
                />
              ))}
            </div>
          </section>

          {/* Metas */}
          <section className="card flex flex-col gap-4 p-5">
            <h3 className="text-sm font-semibold text-text">Metas</h3>
            <Campo rotulo={`Meta geral: ${fmtScore(rascunho.metaGeral)}`}>
              <input
                type="range"
                min={1}
                max={5}
                step={0.1}
                value={rascunho.metaGeral}
                onChange={(e) =>
                  setRascunho((r) => ({ ...r, metaGeral: Number(e.target.value) }))
                }
                className="w-full accent-[color:var(--brand)]"
              />
            </Campo>
            <div className="flex flex-wrap gap-2">
              {ativos.map((c) => (
                <span
                  key={c.id}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2.5 py-1 text-xs text-muted"
                >
                  {c.nome}
                  <span className="metric text-text">{fmtScore(c.meta)}</span>
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Preview ao vivo */}
        <div className="lg:sticky lg:top-2 lg:self-start">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
            <Eye size={13} /> Preview ao vivo
          </div>
          <ThemeScope
            brand={rascunho.brand}
            className="rounded-card border border-border p-5 shadow-card"
          >
            <BrandMark brand={rascunho.brand} size="md" />
            <p className="mt-1 text-xs text-muted">Visao geral · cliente oculto</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted">Score</p>
                <p className="metric text-2xl font-semibold text-text">
                  {fmtScore(scorePreview)}
                  <span className="ml-1 text-xs font-normal text-muted">/5</span>
                </p>
                <div className="mt-1">
                  <SeloMeta valor={scorePreview} meta={rascunho.metaGeral} compacto />
                </div>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted">Criterios ativos</p>
                <p className="metric text-2xl font-semibold text-text">{ativos.length}</p>
                <p className="mt-1 text-[11px] text-muted">no perfil da rede</p>
              </div>
            </div>

            <button
              className="mt-4 w-full rounded-lg bg-brand py-2 text-sm font-semibold"
              style={{ color: textoContraste(coresPreview.brand) }}
              type="button"
            >
              Acao primaria
            </button>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tom="good">Acima da meta</Badge>
              <Badge tom="bad">Incoerencia</Badge>
              <Badge tom="brand">Destaque</Badge>
            </div>
          </ThemeScope>
        </div>
      </div>
    </div>
  );
}

function clonar(cliente: { brand: BrandConfig; criterios: Criterio[]; metaGeral: number }): Rascunho {
  return {
    brand: { ...cliente.brand },
    criterios: cliente.criterios.map((c) => ({ ...c })),
    metaGeral: cliente.metaGeral,
  };
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs text-muted">{rotulo}</span>
      {children}
    </label>
  );
}

function CorInput({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded border border-border bg-surface"
      />
      <input
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="metric w-24 rounded-lg border border-border bg-surface px-2 py-1.5 text-sm uppercase text-text focus:border-brand-soft"
      />
    </div>
  );
}

function CriterioLinha({
  criterio,
  aoMudar,
}: {
  criterio: Criterio;
  aoMudar: (patch: Partial<Criterio>) => void;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${
        criterio.ativo ? "border-border bg-surface" : "border-border bg-surface-2/40 opacity-60"
      }`}
    >
      <input
        value={criterio.nome}
        onChange={(e) => aoMudar({ nome: e.target.value })}
        className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none"
      />
      <label className="flex items-center gap-1 text-xs text-muted">
        meta
        <input
          type="number"
          min={1}
          max={5}
          step={0.1}
          value={criterio.meta}
          onChange={(e) => aoMudar({ meta: Number(e.target.value) })}
          className="metric w-14 rounded border border-border bg-surface px-1.5 py-1 text-sm text-text"
        />
      </label>
      <button
        onClick={() => aoMudar({ ativo: !criterio.ativo })}
        role="switch"
        aria-checked={criterio.ativo}
        title={criterio.ativo ? "Desativar criterio" : "Ativar criterio"}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          criterio.ativo ? "bg-brand-soft" : "bg-surface-2"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
            criterio.ativo ? "left-[18px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}
