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
}

const Ctx = createContext<ClienteCtx | null>(null);

export function ClienteProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>(() => carregar());
  const [novos, setNovos] = useState<Cliente[]>(() => carregarNovos());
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

  const valor: ClienteCtx = {
    clientes,
    cliente,
    clienteId,
    cores,
    selecionarCliente: setClienteId,
    salvarConfig,
    restaurarPadrao,
    criarCliente,
  };

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCliente(): ClienteCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCliente deve ser usado dentro de ClienteProvider");
  return v;
}
