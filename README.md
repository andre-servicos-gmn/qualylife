# Qualylife — Inteligencia de Cliente Oculto

Prova de conceito (PoC) frontend desenvolvida pela **Nouvaris** para a **Qualylife**,
consultoria de cliente oculto.

A PoC transforma formularios de clientes ocultos em tres entregas (dashboard BI,
analise com IA que detecta incoerencias entre nota e relato, e relatorio executivo) e,
na iteracao 2, ganhou **arquitetura multi-cliente** com personalizacao profunda por
empresa avaliada e um **modo apresentacao** branded.

> Todos os dados sao semeados (mock). Nenhum dado real e usado.

---

## Tres niveis de "cliente"

- **Qualylife**: a consultoria dona do sistema. E a identidade fixa do *chrome*
  administrativo (sidebar, topbar, tela de personalizacao). Marca laranja.
- **Empresa avaliada** (cliente da Qualylife): tem identidade visual, criterios e metas
  proprios. O conteudo do dashboard e o modo apresentacao adotam a identidade dela.
- **Unidade**: filial da empresa avaliada.

Regra de branding: o chrome da Qualylife e fixo; o conteudo adota a identidade da
empresa selecionada. A ferramenta e da Qualylife, mas o relatorio e do cliente.

## Navegacao em dois niveis

- **Painel administrativo** (identidade Qualylife): tela inicial. Mostra a visao da
  carteira (KPIs agregados) e um card por empresa avaliada, ja com a identidade visual
  de cada uma e os indicadores principais. Clicar no card abre o workspace daquele
  cliente; a engrenagem abre a gestao da identidade e dos criterios.
- **Workspace do cliente** (identidade do cliente): sidebar, topbar e conteudo ficam
  inteiramente na ID visual da empresa selecionada (logo, cores, tema claro/escuro). Tem
  as telas de visao geral, avaliacoes, analise IA e relatorio, o botao de apresentacao e
  um caminho de volta ao painel. A marca da Qualylife aparece discreta ("operado por").

---

## Como rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de producao
npm run typecheck  # so verificacao de tipos
```

---

## Stack

Vite + React 18 + TypeScript, Tailwind CSS com tema por CSS variables, recharts,
lucide-react, date-fns (pt-BR). Navegacao por aba (sem react-router). Camada de IA com
duas implementacoes (mock e live) atras de um flag.

---

## Personalizacao por empresa avaliada

Tres empresas semeadas, em verticais diferentes, para provar a personalizacao:

| Empresa | Vertical | Tema | Cor | Criterios | Incoerencias |
| --- | --- | --- | --- | --- | --- |
| Rede Sabore | Restaurantes | claro | vermelho | 8 | 6 |
| Farmacias VidaPlus | Farmacias | claro | verde | 8 | 2 |
| Lezard | Moda | escuro | dourado | 8 | 2 |

O seletor **Empresa avaliada** no topbar troca entre as tres, e tudo (identidade,
criterios, metricas e analise de IA) se reorganiza.

### Criterios sao dado, nao codigo

Os criterios de avaliacao pertencem a cada empresa (`Cliente.criterios`). As notas de
cada avaliacao sao indexadas por `criterioId`. Metricas, graficos, heuristica de
incoerencia e prompts de IA iteram sobre os criterios do cliente, nunca sobre uma lista
fixa.

### Gestao do cliente (identidade e criterios)

Acessada pela engrenagem no card do cliente, no painel administrativo. Edita, por
empresa, com preview ao vivo ao lado:

1. **Identidade visual**: nome de exibicao, upload de logo (preview e remover), cor
   primaria, cor de destaque e tema claro/escuro.
2. **Criterios**: adicionar, renomear, ativar/desativar e definir a meta de cada um.
3. **Metas**: meta geral e revisao das metas por criterio.

As mudancas sao **persistidas em localStorage** (por cliente), entao sobrevivem a um
reload. Em producao isto vai para backend.

As metas aparecem como linha de referencia na evolucao, marcadores no radar e selos
"acima da meta" / "abaixo da meta" nos KPIs e no ranking.

---

## Modo apresentacao

Botao **Modo apresentacao** na visao geral. Abre em tela cheia (Fullscreen API), sem
chrome administrativo, com a identidade da empresa selecionada. Seis telas geradas a
partir dos dados, navegaveis como um deck:

1. Capa, 2. Panorama, 3. Perfil por criterio, 4. Desempenho por unidade,
5. Pontos de atencao (os cartoes de incoerencia), 6. Recomendacoes.

Navegacao por setas do teclado, clique nas laterais e pontos de progresso. `ESC` sai do
fullscreen e volta ao app. Respeita `prefers-reduced-motion`.

---

## Mecanica de tema em runtime

O tema do conteudo e dirigido por CSS variables aplicadas em um wrapper
([`ThemeScope`](src/components/ThemeScope.tsx)), sem tocar no `:root` global. Duas
paletas base (claro e escuro) em [`src/theme.ts`](src/theme.ts); a cor primaria e a de
destaque do cliente sobrescrevem o brand dentro da paleta escolhida. Os graficos recebem
cores concretas resolvidas em JS, e a cor do texto dos botoes se adapta por contraste a
qualquer cor de marca.

Para trocar a cor da Qualylife (chrome), altere `--brand-rgb` no `:root` de
[`src/index.css`](src/index.css). As cores de dados (good/warn/bad) sao semanticas.

---

## Modo de IA: mock e ao vivo

`src/ai/` expoe uma interface unica com dispatcher entre **mock** (padrao, offline, com
saidas pre-geradas de alta qualidade) e **live** (OpenAI: `gpt-4o-mini` na analise,
`gpt-4o` no relatorio). Em qualquer falha do modo ao vivo, o sistema mantem a analise de
exemplo e mostra um aviso discreto. Alterne pelo toggle no topbar ou por `.env`.

```bash
VITE_AI_MODE=mock              # "mock" (padrao) ou "live"
VITE_OPENAI_API_KEY=sk-...     # usada apenas no modo ao vivo
```

> Expor a chave no frontend e aceitavel **somente** para esta PoC controlada. Em
> producao a chamada vai atras de um proxy no backend.

---

## Estrutura

```
src/
  types.ts                 # modelo multi-cliente (Cliente, Criterio, BrandConfig, ...)
  theme.ts                 # paletas, hex->canais, cores resolvidas, contraste
  filters.ts, format.ts
  store/ClienteContext.tsx # cliente selecionado, overrides e persistencia
  data/  seed.ts (3 clientes) · metrics.ts · incoherence.ts
  ai/    aiService.ts · mock.ts · live.ts · prompts.ts
  components/  AdminShell · ClientShell (workspace branded) · ThemeScope · BrandMark ·
               Logo (+ MarcaQualylife) · Heatmap · IncoherenceCard · SeloMeta · ModoApresentacao
  screens/  AdminPanel · Dashboard · ClienteOculto (painel de conformidade Sim/Nao) ·
            Avaliacoes · AnaliseIA · RelatorioExecutivo · Configuracoes
  data/conformidade.ts   # dataset Sim/Nao isolado (modelo Power BI de varejo)
```

---

## Proximos passos (roadmap, fora do escopo)

Backend e banco persistente (hoje localStorage), autenticacao e controle de acesso por
usuario, ingestao real do formulario, proxy de IA, upload de fontes por cliente, edicao
de pesos por criterio, e export do modo apresentacao como PDF/PPTX.
