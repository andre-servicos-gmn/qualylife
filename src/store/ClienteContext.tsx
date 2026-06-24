import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { BrandConfig, Cliente, Criterio } from "../types";
import { clientes as clientesSeed, CLIENTE_PADRAO } from "../data/seed";
import { coresDeMarca, type CoresResolvidas } from "../theme";

// Persistencia em localStorage. Em producao isto vai para backend.
const CHAVE = "qualylife:overrides";
const CHAVE_NOVOS = "qualylife:novos";

function carregarNovos(): Cliente[] {
  try {
    const cru = localStorage.getItem(CHAVE_NOVOS);
    return cru ? (JSON.parse(cru) as Cliente[]) : [];
  } catch {
    return [];
  }
}

function persistirNovos(lista: Cliente[]) {
  try {
    localStorage.setItem(CHAVE_NOVOS, JSON.stringify(lista));
  } catch {
    // Sem localStorage: novos clientes valem apenas nesta sessao.
  }
}

// Correcoes de portugues aplicadas e itens marcados como resolvidos.
// Chave = `${avaliacaoId}:${campo do comentario}`.
const CHAVE_COR = "qualylife:correcoes";
const CHAVE_RES = "qualylife:resolvidas";

function carregarMapa<T>(chave: string): Record<string, T> {
  try {
    const cru = localStorage.getItem(chave);
    return cru ? (JSON.parse(cru) as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function persistirMapa(chave: string, mapa: object) {
  try {
    localStorage.setItem(chave, JSON.stringify(mapa));
  } catch {
    // ignora
  }
}

export interface OverrideCliente {
  brand?: BrandConfig;
  criterios?: Criterio[];
  metaGeral?: number;
}

type Overrides = Record<string, OverrideCliente>;

function carregar(): Overrides {
  try {
    const cru = localStorage.getItem(CHAVE);
    return cru ? (JSON.parse(cru) as Overrides) : {};
  } catch {
    return {};
  }
}

function persistir(ov: Overrides) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(ov));
  } catch {
    // Sem localStorage (modo privado): a config vale apenas nesta sessao.
  }
}

function aplicar(base: Cliente, ov?: OverrideCliente): Cliente {
  if (!ov) return base;
  return {
    ...base,
    brand: ov.brand ?? base.brand,
    criterios: ov.criterios ?? base.criterios,
    metaGeral: ov.metaGeral ?? base.metaGeral,
  };
}

interface ClienteCtx {
  clientes: Cliente[];
  cliente: Cliente;
  clienteId: string;
  cores: CoresResolvidas;
  selecionarCliente: (id: string) => void;
  salvarConfig: (id: string, patch: OverrideCliente) => void;
  restaurarPadrao: (id: string) => void;
  criarCliente: (cliente: Cliente) => void;
  /** Correcoes de comentario aplicadas (chave -> texto corrigido). */
  correcoes: Record<string, string>;
  /** Itens de revisao marcados como resolvidos (chave -> true). */
  resolvidas: Record<string, true>;
  aplicarCorrecao: (chave: string, texto: string) => void;
  alternarResolvida: (chave: string) => void;
}

const Ctx = createContext<ClienteCtx | null>(null);

export function ClienteProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>(() => carregar());
  const [novos, setNovos] = useState<Cliente[]>(() => carregarNovos());
  const [correcoes, setCorrecoes] = useState<Record<string, string>>(() =>
    carregarMapa<string>(CHAVE_COR),
  );
  const [resolvidas, setResolvidas] = useState<Record<string, true>>(() =>
    carregarMapa<true>(CHAVE_RES),
  );
  const [clienteId, setClienteId] = useState<string>(CLIENTE_PADRAO);

  const clientes = useMemo(
    () => [...clientesSeed, ...novos].map((c) => aplicar(c, overrides[c.id])),
    [overrides, novos],
  );

  const cliente = useMemo(
    () => clientes.find((c) => c.id === clienteId) ?? clientes[0],
    [clientes, clienteId],
  );

  const cores = useMemo(() => coresDeMarca(cliente.brand), [cliente.brand]);

  const salvarConfig = useCallback((id: string, patch: OverrideCliente) => {
    setOverrides((atual) => {
      const prox = { ...atual, [id]: { ...atual[id], ...patch } };
      persistir(prox);
      return prox;
    });
  }, []);

  const restaurarPadrao = useCallback((id: string) => {
    setOverrides((atual) => {
      const prox = { ...atual };
      delete prox[id];
      persistir(prox);
      return prox;
    });
  }, []);

  const criarCliente = useCallback((novo: Cliente) => {
    setNovos((atual) => {
      const prox = [...atual, novo];
      persistirNovos(prox);
      return prox;
    });
  }, []);

  const aplicarCorrecao = useCallback((chave: string, texto: string) => {
    setCorrecoes((atual) => {
      const prox = { ...atual, [chave]: texto };
      persistirMapa(CHAVE_COR, prox);
      return prox;
    });
  }, []);

  const alternarResolvida = useCallback((chave: string) => {
    setResolvidas((atual) => {
      const prox = { ...atual };
      if (prox[chave]) delete prox[chave];
      else prox[chave] = true;
      persistirMapa(CHAVE_RES, prox);
      return prox;
    });
  }, []);

  const valor: ClienteCtx = {
    clientes,
    cliente,
    clienteId,
    cores,
    selecionarCliente: setClienteId,
    salvarConfig,
    restaurarPadrao,
    criarCliente,
    correcoes,
    resolvidas,
    aplicarCorrecao,
    alternarResolvida,
  };

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCliente(): ClienteCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCliente deve ser usado dentro de ClienteProvider");
  return v;
}
