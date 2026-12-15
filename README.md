# HealthMeta — site-fitness-v3 (reestruturação de marketing)

Site educativo de saúde e alimentação (*"Sua meta, seu centro, sua força"*), em HTML/CSS/JS puro — sem build, sem dependências de servidor. Basta abrir o `index.html`.

> **Conteúdo informativo.** Não substitui a orientação de médicos, nutricionistas ou profissionais de educação física. Valores nutricionais são aproximados.

## Como usar

```bash
# opção 1: abrir direto no navegador
start index.html        # Windows

# opção 2: servidor local simples (recomendado p/ testar rotas e cache)
python -m http.server 8080
# acesse http://localhost:8080
```

> **Internet necessária** apenas para: fontes (Google Fonts) e fotos de pratos/bebidas (CDN do Pexels). O restante funciona offline.

## Funcionalidades

| Seção | Rota | O que faz |
|---|---|---|
| Início | `#inicio` | Hero, estatísticas, "como funciona", destaques de conceitos/pratos/bebidas, FAQ e CTA |
| Aprender | `#aprender` | 6 conceitos de alimentação (proteína, carboidrato, gorduras, fibras, vitaminas/minerais, água) com "o que é / para que serve / onde encontrar / dica", prato ideal 50·25·25 e seção de referências/fontes |
| Frutas | `#frutas` / `#frutas/<id>` | **18 frutas**: escolha no seletor (busca, categorias, ordenação por kcal/fibra/vitamina C, favoritos ♥) e **calcule a sua porção em gramas** (slider + campo) — kcal, proteína, carboidrato, gordura, fibra, açúcar, água, IG/carga glicêmica, micronutrientes (% VD), safra, benefícios, dica de consumo e atenção; ranking comparativo de kcal/100 g clicável (fotos reais via URL: Pexels/Flickr/Wikimedia no campo `foto` de cada fruta) |
| Meu prato | `#pratos` | 14 pratos com foto real, filtros por cozinha (gosto culinário), tempo, busca, restrições (vegetariano, vegano, sem glúten/lactose) e favoritos; receita completa em modal; **montador de prato em 5 grupos** (base + proteína + vegetais + gordura boa + sabor) com soma de kcal/macros ao vivo e salvamento dos seus pratos |
| Bebidas | `#bebidas` | 9 bebidas com foto, calorias, açúcar e cafeína comparados; tabela comparativa e trocas inteligentes |
| Calculadora | `#calculadora` | IMC com faixas, plano de ação, alimentação e treinos por faixa |
| Boas práticas | `#boas-praticas` / `#tema/<n>` | 6 temas (alimentação, atividade, treinos em casa/academia, hidratação, descanso) |
| Treinos | `#treinos` | Treinos em casa e na academia; para usuários logados, adaptados à faixa do último IMC |
| Entrar / Histórico | `#entrar` / `#historico` | Cadastro/login **locais** (localStorage) e histórico de IMC — protótipo, sem backend |

### Personalização por IMC
Ao calcular o IMC (com ou sem login), a faixa fica salva no navegador e **pratos e bebidas são reordenados e sinalizados** com ★ "Recomendado para sua faixa de IMC", com banner explicativo em cada página:

- **Abaixo do peso** → pratos energéticos/proteicos e bebidas calóricas úteis primeiro
- **Normal** → equilibrados em destaque
- **Sobrepeso/Obesidade** → leves e proteicos primeiro; bebidas de poucas calorias (água aromatizada, hibisco, chás) no topo e refrigerante por último

Regra educativa transparente em `scorePrato()`/`scoreBebida()` (`js/app.js`), baseada em kcal/proteína/gordura — **não é prescrição individual**.

## Paleta de cores (60/30/10)

| Uso | Cor | Onde |
|---|---|---|
| 60% principal | `#F7F6F2` | fundo geral e respiro |
| 30% secundária | `#2B2D7C` | títulos, menu ativo, seções navy, rodapé |
| 10% impacto | `#FC1512` | CTAs principais, destaques ★, detalhes |

Definida em variáveis CSS no `:root` de `css/style.css` (`--bg`, `--navy`, `--red`, com tons derivados `--navy-2`, `--sand`, `--navy-soft`).

## Estrutura

```
site-fitness-v2/
├── index.html          # todas as views (SPA por hash)
├── css/
│   └── style.css       # design system (v5 profissional · v6 skeleton · v7 mobile)
├── js/
│   ├── data.js         # dados: FAIXAS de IMC, CONCEITOS, PRATOS, BEBIDAS, MONTE_GRUPOS, REFERENCIAS, TOPICOS, FRASES
│   └── app.js          # roteamento, IMC, sessão local, filtros, montador, adaptação por IMC, modal, skeleton (`fadeInImg`/`liberarSkel`)
├── assets/
│   ├── logo.png
│   └── topicos/*.svg   # ilustrações das boas práticas (recoloridas na paleta)
└── preview/            # capturas PNG de QA (não fazem parte do site)
```

## Dados e imagens

- **Fotos de pratos e bebidas:** URLs remotas do **Pexels** (`images.pexels.com`, licença livre) — nenhum arquivo de foto dentro do projeto. Editar/adicionar fotos = trocar o campo `foto` em `js/data.js`.
- **Referências** (seção "Aprender"): Guia Alimentar para a População Brasileira (Ministério da Saúde), fórmula do PF da Rita Lobo/Panelinha, Prato Saudável de Harvard, bowls Sweetgreen/DIG/Boali e orientação do CFN sobre hidratação. Pratos inspirados são sinalizados com ★ — são inspirações, não endossos.
- **Persistência:** tudo em `localStorage` com prefixo `healthmeta_` (sessão, usuários, histórico, favoritos, meus pratos, último IMC). Sem banco de dados: limpar os dados do navegador apaga tudo.

## Edição rápida

| Quero mudar… | Arquivo |
|---|---|
| Textos das seções | `index.html` |
| Pratos, bebidas, conceitos, ingredientes | `js/data.js` (`PRATOS`, `BEBIDAS`, `CONCEITOS`, `MONTE_GRUPOS`) |
| Cores, fontes, espaçamentos | `css/style.css` (`:root` e blocos "v5 profissional", "v6 skeleton", "v7 mobile" no fim) |
| Comportamentos/filtros/regras de IMC | `js/app.js` (`scorePrato`, `scoreBebida`, `aplicarFiltros`, `montarBebidas`) |

### Skeleton loading
Grades renderizadas via JS (pratos, bebidas, conceitos, referências, destaques, detalhe do conceito e montador) começam como **skeleton cards** com shimmer na paleta (areia/navy-soft) e são substituídas pelo conteúdo real, que marca `aria-busy="false"` ao concluir. As fotos remotas entram com **fade-in** quando carregam (`fadeInImg()`). Sem atraso artificial; `prefers-reduced-motion` desliga a animação.

### Mobile (v7)
- Menu hambúrguer ≤1080 px; header compacto em telas pequenas (nome do usuário com truncamento).
- ≤640 px: CTAs empilhados em largura total, legenda do prato ideal em lista, chips de conceitos em fileira rolável, opções do montador em largura total, paddings reduzidos.
- ≤480 px: títulos menores, tabelas com largura mínima e **rolagem horizontal interna** (bebidas 660 px, histórico 560 px) — sem vazamento horizontal da página (validado em 390 px).
- Não há faixa de anúncio no topo: a página começa direto no cabeçalho.

## Histórico de versões

- **v2** — base: paleta 60/30/10 (`#F7F6F2`/`#2B2D7C`/`#FC1512`), página Aprender (conceitos), Meu Prato (filtros + montador), marketing na home. IMC/treinos/login mantidos do site original.
- **v3** — seção Bebidas (9, com comparativo de açúcar/cafeína), fotos reais em pratos e bebidas, seção de referências (Guia Alimentar/MS, Rita Lobo/Panelinha, Harvard, Sweetgreen, DIG, Boali, CFN) e selos ★ de inspiração.
- **v4** — personalização por IMC: pratos/bebidas reordenados e sinalizados conforme a faixa após o cálculo.
- **v5** — polimento profissional de design (header, hero, títulos, tabelas, diálogos) **mantendo a paleta**; fotos migradas para **URLs remotas do Pexels** (sem arquivos baixados no projeto).
- **v5.1** — removida a faixa de anúncio azul do topo (HTML + CSS dela).
- **v6** — skeleton loading nas grades/itens renderizados + fade-in das fotos.
- **v7** — revisão mobile: centralização, CTAs, montador, tabelas roláveis e respiro em ≤640/≤480 px.
- **v8 (Frutas)** — redesign profissional enxuto (tipografia menor — base 15 px, títulos até 2,5 rem —, header de 58 px, sombras e raios mais sutis, verde `#2F7D4F` como acento de frutas/natureza) + seção **Frutas** completa: 18 frutas com calculadora de porção em gramas ao vivo, IG/carga glicêmica, micronutrientes (% VD), safra brasileira, ranking de calorias/100 g, favoritos e destaque na home com deep-links `#frutas/<id>`.

## Observações

- Compatível com desktop, tablet e mobile (menu hambúrguer ≤1080 px; validado em 390 px sem overflow horizontal).
- Faz parte do pacote `site-fitness-v2.zip`, ao lado do zip original `site-fitness.zip`.

## v9 — reestruturação de marketing

- Hero: headline de proposta de valor sem palavra destacada; o prato 50·25·25 vira o elemento central (foto recortada no prato, proporções rotuladas).
- Tipografia: Bricolage Grotesque (títulos) + Figtree (texto). Saem Sora e Inter.
- Números e passos: linha de estatísticas sem repetição; "Como funciona" como lista numerada (a sequência é real).
- Removidos: eyebrows em caixa-alta, palavra destacada em vermelho nos títulos, setas "→" nos botões, separadores "·" de template.
- Movimento: uma única entrada do prato, desligada com `prefers-reduced-motion`.
