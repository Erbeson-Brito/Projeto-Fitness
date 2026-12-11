# HealthMeta — site-fitness-v2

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
│   └── style.css       # design system completo (v5: polimento profissional)
├── js/
│   ├── data.js         # dados: FAIXAS de IMC, CONCEITOS, PRATOS, BEBIDAS, MONTE_GRUPOS, REFERENCIAS, TOPICOS, FRASES
│   └── app.js          # roteamento por hash, IMC, sessão local, filtros, montador, adaptação por IMC, modal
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
| Cores, fontes, espaçamentos | `css/style.css` (`:root` e bloco "v5 · polimento profissional" no fim) |
| Comportamentos/filtros/regras de IMC | `js/app.js` (`scorePrato`, `scoreBebida`, `aplicarFiltros`, `montarBebidas`) |

## Observações

- Compatível com desktop e mobile (menu hambúrguer ≤1080 px).
- Faz parte do pacote `site-fitness-v2.zip`, ao lado do zip original `site-fitness.zip`.
