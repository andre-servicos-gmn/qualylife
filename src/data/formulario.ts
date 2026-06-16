/**
 * Exportacao do modelo de formulario de cliente oculto.
 *
 * Gera um CSV com as perguntas (criterios) e as opcoes de resposta, para que
 * a Qualylife monte o formulario de coleta (Google Forms, app proprio, etc.).
 */

function slug(s: string): string {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "cliente"
  );
}

function baixar(nomeArquivo: string, conteudo: string, tipo: string) {
  // BOM para o Excel abrir UTF-8 corretamente.
  const blob = new Blob(["﻿" + conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface PerguntaFormulario {
  nome: string;
  meta: number;
}

/**
 * Exporta um CSV (delimitado por ponto e virgula, amigavel ao Excel pt-BR)
 * com as perguntas do formulario e as opcoes de resposta.
 */
export function exportarFormularioCsv(
  nomeCliente: string,
  perguntas: PerguntaFormulario[],
) {
  const cab = "Pergunta;Tipo de resposta;Opcoes de resposta;Meta";
  const linhas = perguntas.map((p) => {
    const meta = p.meta.toFixed(1).replace(".", ",");
    return `${p.nome};Nota;1 - 2 - 3 - 4 - 5;${meta}`;
  });
  const csv = [cab, ...linhas].join("\r\n");
  baixar(`${slug(nomeCliente)}-formulario.csv`, csv, "text/csv;charset=utf-8");
}
