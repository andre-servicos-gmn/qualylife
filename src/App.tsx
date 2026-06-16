import { useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { AdminShell } from "./components/AdminShell";
import { ClientShell, type AbaId } from "./components/ClientShell";
import { Toast, type ToastData } from "./components/Toast";
import { ModoApresentacao } from "./components/ModoApresentacao";
import type { AiMode } from "./ai/aiService";
import { avaliacoesDoCliente, unidadesDoCliente } from "./data/seed";
import { aplicarFiltros, type PeriodoId, PERIODOS, TODAS_UNIDADES } from "./filters";
import { useCliente } from "./store/ClienteContext";
import { AdminPanel } from "./screens/AdminPanel";
import { Dashboard } from "./screens/Dashboard";
import { ClienteOculto } from "./screens/ClienteOculto";
import { Avaliacoes } from "./screens/Avaliacoes";
import { AnaliseIA } from "./screens/AnaliseIA";
import { RelatorioExecutivo } from "./screens/RelatorioExecutivo";
import { Configuracoes } from "./screens/Configuracoes";

const MODO_INICIAL: AiMode =
  (import.meta.env.VITE_AI_MODE as string) === "live" ? "live" : "mock";

type Vista = "admin" | "cliente" | "config";

export default function App() {
  const { clientes, cliente, clienteId, selecionarCliente } = useCliente();

  const [vista, setVista] = useState<Vista>("admin");
  const [aba, setAba] = useState<AbaId>("visao-geral");
  const [unidadeId, setUnidadeId] = useState<string>(TODAS_UNIDADES);
  const [periodo, setPeriodo] = useState<PeriodoId>("todos");
  const [aiMode, setAiMode] = useState<AiMode>(MODO_INICIAL);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [apresentando, setApresentando] = useState(false);

  const unidadesCliente = useMemo(() => unidadesDoCliente(clienteId), [clienteId]);
  const avaliacoesFiltradas = useMemo(
    () => aplicarFiltros(avaliacoesDoCliente(clienteId), unidadeId, periodo),
    [clienteId, unidadeId, periodo],
  );
  const periodoRotulo = PERIODOS.find((p) => p.id === periodo)?.rotulo ?? "Todo o periodo";

  function notificar(mensagem: string) {
    setToast({ id: Date.now() + Math.random(), mensagem });
  }

  function abrirCliente(id: string) {
    selecionarCliente(id);
    setUnidadeId(TODAS_UNIDADES);
    setPeriodo("todos");
    setAba("visao-geral");
    setVista("cliente");
  }

  function abrirConfig(id: string) {
    selecionarCliente(id);
    setVista("config");
  }

  if (vista === "admin") {
    return (
      <>
        <AdminShell
          titulo="Painel administrativo"
          subtitulo="Gestao e acompanhamento de clientes"
        >
          <AdminPanel
            clientes={clientes}
            aoAbrir={abrirCliente}
            aoConfigurar={abrirConfig}
            notificar={notificar}
          />
        </AdminShell>
        <Toast toast={toast} aoFechar={() => setToast(null)} />
      </>
    );
  }

  if (vista === "config") {
    return (
      <>
        <AdminShell
          titulo="Gestao do cliente"
          subtitulo={cliente.brand.nomeExibicao}
          acaoDireita={
            <button
              onClick={() => setVista("admin")}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-text transition-colors hover:bg-surface-2"
            >
              <ChevronLeft size={15} /> Voltar ao painel
            </button>
          }
        >
          <Configuracoes notificar={notificar} />
        </AdminShell>
        <Toast toast={toast} aoFechar={() => setToast(null)} />
      </>
    );
  }

  return (
    <>
      <ClientShell
        cliente={cliente}
        aba={aba}
        aoTrocarAba={setAba}
        aoVoltar={() => setVista("admin")}
        unidades={unidadesCliente}
        unidadeId={unidadeId}
        periodo={periodo}
        aiMode={aiMode}
        aoMudarUnidade={setUnidadeId}
        aoMudarPeriodo={setPeriodo}
        aoMudarModo={setAiMode}
        aoApresentar={() => setApresentando(true)}
      >
        {aba === "visao-geral" && (
          <Dashboard avaliacoes={avaliacoesFiltradas} unidades={unidadesCliente} />
        )}
        {aba === "conformidade" && <ClienteOculto />}
        {aba === "avaliacoes" && <Avaliacoes avaliacoes={avaliacoesFiltradas} />}
        {aba === "analise-ia" && (
          <AnaliseIA avaliacoes={avaliacoesFiltradas} aiMode={aiMode} notificar={notificar} />
        )}
        {aba === "relatorio" && (
          <RelatorioExecutivo
            avaliacoes={avaliacoesFiltradas}
            unidadeId={unidadeId}
            periodo={periodo}
            aiMode={aiMode}
            notificar={notificar}
          />
        )}
      </ClientShell>

      {apresentando && (
        <ModoApresentacao
          avaliacoes={avaliacoesFiltradas}
          unidades={unidadesCliente}
          periodoRotulo={periodoRotulo}
          aoFechar={() => setApresentando(false)}
        />
      )}

      <Toast toast={toast} aoFechar={() => setToast(null)} />
    </>
  );
}
