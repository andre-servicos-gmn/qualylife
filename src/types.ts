// ===========================================================================
// Modelo multi-cliente.
//
// Tres niveis de "cliente":
//  - Qualylife: a consultoria dona do sistema (identidade fixa do chrome).
//  - Cliente (empresa avaliada): tem identidade visual, criterios e metas
//    proprios. E aqui que mora a personalizacao profunda.
//  - Unidade: filial de uma empresa avaliada.
//
// Os criterios deixaram de ser um enum fixo e passaram a ser DADO pertencente
// ao cliente. Avaliacao.notas e indexada por criterioId (string).
// ===========================================================================

export interface Criterio {
  id: string;
  nome: string; // ex.: "Conhecimento tecnico do balconista"
  meta: number; // 1..5, meta de nota para este criterio
  ativo: boolean;
}

export type Tema = "claro" | "escuro";

export interface BrandConfig {
  nomeExibicao: string;
  logo: string | null; // dataURL (upload) ou null para fallback textual
  corPrimaria: string; // hex
  corDestaque: string; // hex (accent)
  tema: Tema;
}

export interface Cliente {
  id: string;
  nome: string;
  segmento: string; // ex.: "Restaurantes", "Farmacias", "Moda"
  brand: BrandConfig;
  criterios: Criterio[];
  metaGeral: number; // 1..5
}

export interface Unidade {
  id: string;
  clienteId: string;
  nome: string; // ex.: "Sabore Moema"
  cidade: string;
}

export interface Avaliacao {
  id: string;
  clienteId: string;
  unidadeId: string;
  data: string; // ISO
  avaliadorRef: string; // anonimo, ex.: "CO-0427"
  notas: Record<string, number>; // chave = criterioId, valor 1..5
  recomendacao: number; // 0..10 (base do NPS)
  ticketMedio: number; // R$
  tempoPermanenciaMin: number;
  comentarios: Record<string, string>; // chaves livres, ex.: "atendimento", "geral"
  /** Avaliacao que abre selecionada na aba de Analise IA (por cliente). */
  demoDefault?: boolean;
}

/** So os criterios ativos, na ordem definida pelo cliente. */
export function criteriosAtivos(cliente: Cliente): Criterio[] {
  return cliente.criterios.filter((c) => c.ativo);
}
