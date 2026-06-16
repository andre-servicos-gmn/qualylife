import {
  type AnaliseInput,
  type AnaliseResult,
  MSG_FALLBACK,
  type RelatorioInput,
  type RelatorioResult,
} from "./aiService";
import { construirAnalise, construirRelatorio } from "./mock";
import {
  SYSTEM_ANALISE,
  SYSTEM_RELATORIO,
  montarUserAnalise,
  montarUserRelatorio,
} from "./prompts";

const ENDPOINT = "https://api.openai.com/v1/chat/completions";
const MODELO_ANALISE = "gpt-4o-mini";
const MODELO_RELATORIO = "gpt-4o";

function chave(): string | undefined {
  return import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
}

/** Remove cercas ```json e espacos, devolvendo so o corpo JSON. */
function limparJson(texto: string): string {
  return texto
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
}

async function chamarOpenAI(
  modelo: string,
  system: string,
  user: string,
): Promise<unknown> {
  const apiKey = chave();
  if (!apiKey) {
    throw new Error("VITE_OPENAI_API_KEY ausente.");
  }

  const resposta = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelo,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!resposta.ok) {
    throw new Error(`OpenAI respondeu ${resposta.status}.`);
  }

  const dados = await resposta.json();
  const conteudo: string = dados?.choices?.[0]?.message?.content ?? "";
  if (!conteudo) {
    throw new Error("Resposta vazia da OpenAI.");
  }
  return JSON.parse(limparJson(conteudo));
}

// Validacoes leves: garantem que o objeto tem a forma esperada antes de usar.
function ehAnalise(obj: any): obj is AnaliseResult {
  return (
    obj &&
    typeof obj.resumo === "string" &&
    Array.isArray(obj.insights) &&
    Array.isArray(obj.incoerencias) &&
    Array.isArray(obj.recomendacoes)
  );
}

function ehRelatorio(obj: any): obj is RelatorioResult {
  return (
    obj &&
    typeof obj.sumarioExecutivo === "string" &&
    Array.isArray(obj.destaques) &&
    Array.isArray(obj.pontosAtencao) &&
    Array.isArray(obj.planoAcao) &&
    typeof obj.conclusao === "string"
  );
}

export async function analisarLive(input: AnaliseInput): Promise<AnaliseResult> {
  try {
    const obj = await chamarOpenAI(
      MODELO_ANALISE,
      SYSTEM_ANALISE,
      montarUserAnalise(input),
    );
    if (!ehAnalise(obj)) throw new Error("Formato inesperado.");
    return { ...obj, fonte: "live" };
  } catch (erro) {
    // Em qualquer falha mantemos o mock e sinalizamos para a UI mostrar o toast.
    console.warn("Falha na analise ao vivo, usando mock:", erro);
    return { ...construirAnalise(input), avisoFallback: MSG_FALLBACK };
  }
}

export async function gerarRelatorioLive(
  input: RelatorioInput,
): Promise<RelatorioResult> {
  try {
    const obj = await chamarOpenAI(
      MODELO_RELATORIO,
      SYSTEM_RELATORIO,
      montarUserRelatorio(input),
    );
    if (!ehRelatorio(obj)) throw new Error("Formato inesperado.");
    return { ...obj, fonte: "live" };
  } catch (erro) {
    console.warn("Falha no relatorio ao vivo, usando mock:", erro);
    return { ...construirRelatorio(input), avisoFallback: MSG_FALLBACK };
  }
}
