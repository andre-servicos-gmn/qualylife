import {
  type Avaliacao,
  type Cliente,
  type Criterio,
  criteriosAtivos,
  type Unidade,
} from "../types";
import {
  mediaPorCriterio,
  nps,
  rankingUnidades,
  scoreAvaliacao,
  scoreRede,
  ticketMedioRede,
} from "../data/metrics";
import {
  incoerenciasDaAvaliacao,
  type Incoerencia,
  problemasRecorrentes,
} from "../data/incoherence";
import { mapaComentario, unidadesDoCliente } from "../data/seed";
import { fmtMoeda, fmtScore } from "../format";
import type {
  AnaliseInput,
  AnaliseResult,
  IncoerenciaIA,
  RelatorioInput,
  RelatorioResult,
} from "./aiService";

const DELAY = 650;
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ===========================================================================
// Conteudo curado de alta qualidade para a Rede Sabore (sustenta a demo).
// ===========================================================================

const ANALISE_AV009: AnaliseResult = {
  resumo:
    "A visita ao Sabore Tatuape em marco mostra uma experiencia consistentemente abaixo do padrao da rede. As notas de criterio ficam em media proxima de 2,8, com os pontos mais fracos em tempo de espera e conhecimento do cardapio. Ainda assim, o avaliador registrou nota 9 de recomendacao. Esse descompasso entre a nota de recomendacao e a experiencia relatada e o sinal mais importante desta visita, porque mostra que o NPS, lido isoladamente, esconderia um problema real de operacao.",
  insights: [
    "O tempo de espera foi o ponto mais critico. O avaliador relata que demorou muito para alguem anotar o pedido e que ninguem voltou para acompanhar a mesa.",
    "A nota de recomendacao 9 nao se sustenta na experiencia descrita. Tratada isoladamente, ela classificaria a visita como promotora e distorceria o NPS da unidade.",
    "O problema aparenta ser de processo, nao pontual. O comentario geral aponta falta de cuidado da organizacao ao atendimento, o que sugere causa operacional.",
    "O ticket medio desta visita ficou em R$ 68, abaixo da media da rede, coerente com uma experiencia que nao estimulou consumo adicional.",
  ],
  incoerencias: [
    {
      categoria: "Recomendacao x experiencia",
      notaDada: 9,
      evidencia:
        "Sai com a impressao de que faltou cuidado em varios pontos, da organizacao ao atendimento.",
      explicacao:
        "A nota de recomendacao 9 coloca a visita como promotora, mas a media das categorias ficou em 2,8 e o relato e negativo do inicio ao fim. Quando lemos a recomendacao sem cruzar com a experiencia, perdemos o problema. Recomendamos tratar esta visita como detratora qualitativa.",
      gravidade: "alta",
    },
  ],
  recomendacoes: [
    "Revisar o fluxo de recepcao e atribuicao de mesas no Tatuape, com meta explicita de tempo ate o primeiro contato.",
    "Tornar o acompanhamento de mesa no meio da refeicao um passo obrigatorio do roteiro de atendimento.",
    "Acompanhar o NPS sempre ao lado do score de experiencia, para que notas de recomendacao altas nao mascarem operacao fragil.",
    "Repetir a visita ao Tatuape em 30 dias para confirmar se as correcoes de processo se refletem na experiencia.",
  ],
  fonte: "mock",
};

const ANALISE_UNIDADE_TATUAPE: AnaliseResult = {
  resumo:
    "Considerando as tres visitas ao Sabore Tatuape entre marco e maio, a unidade se mantem como a de menor desempenho da rede, com score medio proximo de 2,9 contra 3,9 da rede. O tempo de espera reaparece em todas as visitas, o que caracteriza um problema cronico de operacao e nao incidentes isolados. Ha um leve sinal de melhora na ultima visita, ainda insuficiente para mudar o quadro.",
  insights: [
    "Lentidao no atendimento e o tema recorrente. Ele aparece nas tres visitas, com relatos de demora para anotar o pedido e pouco acompanhamento de mesa.",
    "A unica nota de recomendacao alta da unidade contrasta com a pior experiencia registrada, o que confirma a fragilidade de ler o NPS isoladamente aqui.",
    "A evolucao e timida. A visita de maio traz nota um pouco melhor em qualidade do produto, mas agilidade e ambiente seguem abaixo do padrao.",
    "O ticket medio do Tatuape e o menor da rede, coerente com experiencias que nao sustentam consumo adicional.",
  ],
  incoerencias: [
    {
      categoria: "Recomendacao x experiencia",
      notaDada: 9,
      evidencia:
        "Sai com a impressao de que faltou cuidado em varios pontos, da organizacao ao atendimento.",
      explicacao:
        "Na visita de marco a recomendacao 9 conviveu com a pior experiencia da unidade. Isoladamente, ela entraria como promotora e mascararia o problema operacional. Recomendamos ler recomendacao e experiencia sempre em conjunto.",
      gravidade: "alta",
    },
  ],
  recomendacoes: [
    "Priorizar o Tatuape no plano de acao da rede. E onde a distancia para o padrao e maior e mais constante.",
    "Atacar primeiro o tempo de espera, com redefinicao do fluxo de recepcao e meta de tempo ate o primeiro contato.",
    "Reforcar o roteiro de acompanhamento de mesa e a conferencia de limpeza antes da abertura.",
    "Programar visitas mensais ate que o score da unidade se aproxime da media da rede.",
  ],
  fonte: "mock",
};

const RELATORIO_TATUAPE: RelatorioResult = {
  sumarioExecutivo:
    "O Sabore Tatuape e, hoje, a unidade que mais distancia a rede do seu padrao de qualidade. Nas tres visitas realizadas entre marco e maio, o score medio ficou proximo de 2,9, contra 3,9 da rede. O tema dominante e a agilidade do atendimento, presente em todas as visitas. Identificamos ainda uma distorcao relevante de leitura: uma visita com experiencia fraca recebeu nota de recomendacao alta, o que, sem o cruzamento qualitativo, inflaria o NPS da unidade. A boa noticia e que ha sinais iniciais de melhora na ultima visita, que devem ser consolidados com disciplina de processo.",
  destaques: [
    "A visita de maio trouxe melhora pontual na qualidade do produto, sinal de que ajustes de cozinha respondem rapido.",
    "A equipe demonstra cordialidade nas interacoes, base sobre a qual o ganho de agilidade pode ser construido.",
    "O ticket medio, embora abaixo da rede, tem espaco claro de crescimento se a experiencia melhorar.",
  ],
  pontosAtencao: [
    "Tempo de espera e o problema cronico da unidade. Aparece nas tres visitas, com demora para anotar o pedido e pouco acompanhamento de mesa.",
    "Distorcao de NPS: na visita de marco, a recomendacao 9 conviveu com a pior experiencia registrada. Lida isoladamente, ela mascararia a operacao fragil.",
    "Ambiente e limpeza oscilam abaixo do padrao, com relato de mesas que precisavam de higienizacao e salao abafado.",
  ],
  planoAcao: [
    { janela: "30 dias", acoes: ["Redefinir o fluxo de recepcao com meta de tempo ate o primeiro contato com o cliente.", "Tornar obrigatorio o acompanhamento de mesa no meio da refeicao.", "Implantar conferencia de limpeza e ambiente antes de cada turno."] },
    { janela: "60 dias", acoes: ["Treinar a equipe no roteiro de atendimento revisado e medir aderencia.", "Acompanhar o NPS sempre ao lado do score de experiencia nos relatorios da unidade."] },
    { janela: "90 dias", acoes: ["Repetir o ciclo de visitas e comparar a evolucao do score com o periodo anterior.", "Consolidar como rotina os pontos que mostrarem melhora sustentada."] },
  ],
  conclusao:
    "O Tatuape concentra a maior oportunidade de ganho da rede. O caminho passa menos por esforco pontual e mais por disciplina de processo na recepcao e no acompanhamento de mesa. Com a rotina proposta e o acompanhamento conjunto de NPS e experiencia, esperamos aproximar a unidade do padrao da rede no proximo ciclo.",
  fonte: "mock",
};

const RELATORIO_REDE: RelatorioResult = {
  sumarioExecutivo:
    "A Rede Sabore apresenta um quadro saudavel e em evolucao no periodo de marco a maio de 2026, com score medio de 3,9 e tendencia de melhora mes a mes. Moema e Pinheiros puxam o desempenho para cima, enquanto o Tatuape concentra a maior oportunidade de ganho. Mais relevante que as medias, porem, sao seis incoerencias que identificamos entre notas declaradas e relatos dos avaliadores. Elas mostram que, em pontos especificos, o numero sozinho contaria uma historia diferente da experiencia real. Esse e exatamente o tipo de leitura que sustenta uma devolutiva de valor ao cliente.",
  destaques: [
    "Tendencia de melhora consistente: o score medio da rede sobe de marco a maio.",
    "Moema e Pinheiros operam acima da media, com forca em atendimento e qualidade do produto.",
    "A cordialidade da equipe aparece como ponto forte transversal, citada positivamente em varias unidades.",
  ],
  pontosAtencao: [
    "Tatuape e a unidade de menor desempenho, com tempo de espera como problema cronico.",
    "Incoerencia em Moema: limpeza recebeu nota 5, mas o relato descreve o banheiro com papel no chao e a pia molhada e suja.",
    "Incoerencia em Pinheiros: atendimento recebeu nota 5, mas o avaliador esperou quase 15 minutos para ser notado.",
    "Incoerencia em Santo Andre: qualidade do produto recebeu nota 5, mas o prato veio frio.",
    "Distorcao de NPS no Tatuape: recomendacao 9 sobre uma experiencia fraca, que inflaria o indicador se lida isoladamente.",
    "Conformidade da marca em Centro: nota 5 convive com o relato de atendentes sem cracha e sem o avental do padrao.",
  ],
  planoAcao: [
    { janela: "30 dias", acoes: ["Abrir frente especifica para o Tatuape, comecando pelo tempo de espera.", "Revisar rotinas de limpeza de banheiro e conferencia de uniforme nas unidades sinalizadas.", "Alinhar a equipe sobre a importancia de notas coerentes com a experiencia observada."] },
    { janela: "60 dias", acoes: ["Padronizar o roteiro de atendimento com meta de tempo ate o primeiro contato.", "Incluir o cruzamento de NPS com score de experiencia no acompanhamento mensal."] },
    { janela: "90 dias", acoes: ["Reavaliar todas as unidades e medir a reducao das incoerencias.", "Eleger Moema como referencia interna e replicar suas praticas de atendimento."] },
  ],
  conclusao:
    "A rede esta no caminho certo e a tendencia e positiva. O diferencial desta leitura nao esta nas medias, e sim na capacidade de cruzar nota e relato para encontrar onde o indicador esconde um problema. Com o plano proposto, esperamos reduzir as incoerencias e elevar o Tatuape ao padrao da rede no proximo ciclo.",
  fonte: "mock",
};

// ===========================================================================
// Construtores genericos (fallback de qualidade para qualquer cliente).
// ===========================================================================

function mapearIncoerencias(inc: Incoerencia[]): IncoerenciaIA[] {
  return inc.map((i) => {
    if (i.regra === "nps") {
      return {
        categoria: "Recomendacao x experiencia",
        notaDada: i.notaDada,
        evidencia: i.evidencia,
        explicacao:
          "A nota de recomendacao classifica a visita como promotora, mas a media dos criterios indica uma experiencia fraca. Lida isoladamente, a recomendacao mascararia o problema. Recomendamos tratar o caso como detrator qualitativo.",
        gravidade: "alta",
      };
    }
    return {
      categoria: i.categoriaRotulo,
      notaDada: i.notaDada,
      evidencia: i.evidencia,
      explicacao: `O criterio ${i.categoriaRotulo.toLowerCase()} recebeu nota ${i.notaDada}, mas o comentario do avaliador aponta o contrario. A nota alta, sozinha, esconderia esse ponto na devolutiva.`,
      gravidade: i.notaDada >= 5 ? "alta" : "media",
    };
  });
}

function extremos(av: Avaliacao, criterios: Criterio[]) {
  const cats = criterios.map((c) => ({ rotulo: c.nome, nota: av.notas[c.id] ?? 0 }));
  const ordenado = [...cats].sort((a, b) => a.nota - b.nota);
  return { pior: ordenado[0], melhor: ordenado[ordenado.length - 1] };
}

function analiseGeradaAvaliacao(
  av: Avaliacao,
  unidade: Unidade,
  cliente: Cliente,
): AnaliseResult {
  const crits = criteriosAtivos(cliente);
  const score = scoreAvaliacao(av, crits);
  const inc = incoerenciasDaAvaliacao(av, crits, mapaComentario[cliente.id] ?? {});
  const { pior, melhor } = extremos(av, crits);

  const insights = [
    `O ponto mais forte da visita foi ${melhor.rotulo.toLowerCase()}, com nota ${melhor.nota}.`,
    `O ponto que mais puxa o resultado para baixo e ${pior.rotulo.toLowerCase()}, com nota ${pior.nota}.`,
    `O ticket medio registrado foi ${fmtMoeda(av.ticketMedio)} e a permanencia foi de ${av.tempoPermanenciaMin} minutos.`,
  ];
  if (inc.length > 0) {
    insights.push("Ha pelo menos uma incoerencia entre nota declarada e relato, detalhada no bloco de incoerencias.");
  }

  const recomendacoes =
    inc.length > 0
      ? [
          `Tratar diretamente o ponto sinalizado em ${inc[0].categoriaRotulo.toLowerCase()}, comparando a nota com o relato do avaliador.`,
          `Reforcar o padrao operacional de ${pior.rotulo.toLowerCase()}, criterio mais fraco da visita.`,
          "Repetir a visita no proximo ciclo para confirmar a correcao.",
        ]
      : [
          `Sustentar o bom desempenho em ${melhor.rotulo.toLowerCase()} como referencia para os demais criterios.`,
          `Dar atencao a ${pior.rotulo.toLowerCase()}, ponto mais fraco mesmo numa visita coerente.`,
          "Manter o ritmo de visitas para acompanhar a evolucao.",
        ];

  return {
    resumo: `A visita ${av.avaliadorRef} ao ${unidade.nome} fechou com score de experiencia ${fmtScore(score)} em 5. ${
      inc.length > 0
        ? "Identificamos sinais de incoerencia entre o que foi pontuado e o que foi descrito, o que merece leitura atenta na devolutiva."
        : "A visita se mostrou coerente entre notas e comentarios, sem contradicoes relevantes."
    } O destaque positivo foi ${melhor.rotulo.toLowerCase()} e o ponto de atencao foi ${pior.rotulo.toLowerCase()}.`,
    insights,
    incoerencias: mapearIncoerencias(inc),
    recomendacoes,
    fonte: "mock",
  };
}

function analiseGeradaUnidade(
  unidade: Unidade,
  avs: Avaliacao[],
  cliente: Cliente,
): AnaliseResult {
  const crits = criteriosAtivos(cliente);
  const score = scoreRede(avs, crits);
  const medias = mediaPorCriterio(avs, crits);
  const inc = avs.flatMap((a) => incoerenciasDaAvaliacao(a, crits, mapaComentario[cliente.id] ?? {}));
  const cats = crits.map((c) => ({ rotulo: c.nome, nota: medias[c.id] }));
  const pior = [...cats].sort((a, b) => a.nota - b.nota)[0];
  const melhor = [...cats].sort((a, b) => b.nota - a.nota)[0];

  return {
    resumo: `Nas ${avs.length} visitas ao ${unidade.nome} no recorte selecionado, o score medio de experiencia foi ${fmtScore(score)} em 5, com NPS de ${nps(avs)}. ${
      inc.length > 0
        ? `Encontramos ${inc.length} incoerencia${inc.length > 1 ? "s" : ""} entre nota e relato, o ponto que mais agrega valor a devolutiva.`
        : "As visitas se mostraram coerentes entre notas e comentarios."
    }`,
    insights: [
      `Criterio mais forte: ${melhor.rotulo.toLowerCase()}, com media ${fmtScore(melhor.nota)}.`,
      `Criterio mais fraco: ${pior.rotulo.toLowerCase()}, com media ${fmtScore(pior.nota)}.`,
      `Ticket medio do recorte: ${fmtMoeda(ticketMedioRede(avs))}.`,
    ],
    incoerencias: mapearIncoerencias(inc),
    recomendacoes: [
      `Concentrar o esforco de melhoria em ${pior.rotulo.toLowerCase()}.`,
      `Preservar ${melhor.rotulo.toLowerCase()} como ponto de excelencia da unidade.`,
      "Acompanhar NPS e score de experiencia em conjunto para evitar leituras distorcidas.",
    ],
    fonte: "mock",
  };
}

function relatorioGerado(input: RelatorioInput): RelatorioResult {
  const { avaliacoes: avs, unidade, periodoRotulo, cliente } = input;
  const crits = criteriosAtivos(cliente);
  const score = scoreRede(avs, crits);
  const ranking = rankingUnidades(avs, unidadesDoCliente(cliente.id), crits);
  const problemas = problemasRecorrentes(avs);
  const inc = avs.flatMap((a) => incoerenciasDaAvaliacao(a, crits, mapaComentario[cliente.id] ?? {}));
  const alvo = unidade ? unidade.nome : cliente.nome;
  const piorUnidade = ranking[ranking.length - 1];
  const melhorUnidade = ranking[0];

  return {
    sumarioExecutivo: `Este relatorio cobre ${alvo} no recorte ${periodoRotulo.toLowerCase()}, com base em ${avs.length} visitas de cliente oculto. O score medio de experiencia foi ${fmtScore(score)} em 5, com NPS de ${nps(avs)}. ${
      inc.length > 0
        ? `Mais relevante que as medias, identificamos ${inc.length} incoerencia${inc.length > 1 ? "s" : ""} entre notas declaradas e relatos dos avaliadores, que detalhamos nos pontos de atencao.`
        : "As visitas analisadas se mostraram coerentes entre notas e comentarios."
    }`,
    destaques: [
      melhorUnidade
        ? `${melhorUnidade.unidade.nome} lidera o recorte, com score ${fmtScore(melhorUnidade.score)}.`
        : "Desempenho equilibrado entre as unidades do recorte.",
      "A cordialidade da equipe aparece como ponto forte recorrente nos comentarios positivos.",
      `Ticket medio do recorte em ${fmtMoeda(ticketMedioRede(avs))}, com espaco de crescimento conforme a experiencia evolui.`,
    ],
    pontosAtencao: [
      piorUnidade
        ? `${piorUnidade.unidade.nome} e a unidade de menor desempenho no recorte, com score ${fmtScore(piorUnidade.score)}.`
        : "Sem unidade claramente destoante no recorte.",
      ...problemas.slice(0, 2).map((p) => `${p.tema} aparece em ${p.ocorrencias} visita${p.ocorrencias > 1 ? "s" : ""}.`),
      ...(inc.length > 0
        ? [`Foram detectadas ${inc.length} incoerencia${inc.length > 1 ? "s" : ""} entre nota e relato, que recomendamos tratar caso a caso.`]
        : []),
    ],
    planoAcao: [
      { janela: "30 dias", acoes: [piorUnidade ? `Abrir frente de melhoria para ${piorUnidade.unidade.nome}.` : "Reforcar o padrao operacional nos criterios mais fracos.", "Revisar as rotinas ligadas aos problemas recorrentes do recorte."] },
      { janela: "60 dias", acoes: ["Padronizar o roteiro de atendimento e medir aderencia.", "Acompanhar NPS e score de experiencia em conjunto."] },
      { janela: "90 dias", acoes: ["Reavaliar o recorte e medir a reducao das incoerencias.", "Consolidar como rotina as praticas que mostrarem melhora sustentada."] },
    ],
    conclusao: `${alvo} apresenta um quadro de ${score >= 3.8 ? "desempenho saudavel" : "desempenho que pede atencao"} no recorte analisado. O diferencial desta leitura esta em cruzar nota e relato para encontrar onde o indicador esconde um problema. Com o plano proposto, esperamos elevar a consistencia da operacao no proximo ciclo.`,
    fonte: "mock",
  };
}

// ===========================================================================
// API publica do mock
// ===========================================================================

export function construirAnalise(input: AnaliseInput): AnaliseResult {
  if (input.tipo === "avaliacao") {
    if (input.avaliacao.id === "AV-009") return ANALISE_AV009;
    return analiseGeradaAvaliacao(input.avaliacao, input.unidade, input.cliente);
  }
  if (input.unidade.id === "u-tatuape") return ANALISE_UNIDADE_TATUAPE;
  return analiseGeradaUnidade(input.unidade, input.avaliacoes, input.cliente);
}

export function construirRelatorio(input: RelatorioInput): RelatorioResult {
  if (input.unidade?.id === "u-tatuape") return RELATORIO_TATUAPE;
  if (input.unidade === null && input.cliente.id === "cli-sabore") return RELATORIO_REDE;
  return relatorioGerado(input);
}

export async function analisarMock(input: AnaliseInput): Promise<AnaliseResult> {
  await esperar(DELAY);
  return construirAnalise(input);
}

export async function gerarRelatorioMock(
  input: RelatorioInput,
): Promise<RelatorioResult> {
  await esperar(DELAY * 1.3);
  return construirRelatorio(input);
}
