# HealthMeta

Site educativo de saúde e alimentação — *"Sua meta, seu centro, sua força"*.
Feito em **HTML/CSS/JS puro**: sem build, sem framework e sem dependência de servidor. Basta abrir o `index.html`.

> **Conteúdo informativo.** Não substitui a orientação de médicos, nutricionistas ou profissionais de educação física. Valores nutricionais são aproximados.

---

## Como usar

```bash
# opção 1: abrir direto no navegador
start index.html        # Windows

# opção 2: servidor local simples (recomendado para testar rotas e cache)
python -m http.server 8080
# acesse http://localhost:8080
```

> **Internet necessária** apenas para fontes (Google Fonts) e fotos de pratos/bebidas/frutas (CDN do Pexels, Flickr, Wikimedia e StockSnap). O restante funciona offline.

---

## Funcionalidades

| Seção | Rota | O que faz |
|---|---|---|
| Início | `#inicio` | Hero, destaques, "como funciona", núúmeros e CTA |
| Aprender | `#aprender` | 6 conceitos de alimentação (proteína, carboidrato, gorduras, fibras, vitaminas/minerais, água) com explicação, prato ideal 50/25/25 e referências |
| Frutas | `#frutas` / `#frutas/<id>` | 18 frutas com busca, categorias, ordenação, favoritos e **calculadora de porção em gramas** (kcal, macros, micronutrientes, safra) |
| Meu prato | `#pratos` | 14 pratos com filtros por cozinha, tempo, restrições e favoritos; receita em modal e **montador de prato em 5 grupos** com soma de kcal/macros ao vivo |
| Bebidas | `#bebidas` | 9 bebidas com calorias, açúcar e cafeína comparados em cards e tabela |
| Calculadora | `#calculadora` | IMC com faixas e plano de ação |
| Boas práticas | `#boas-praticas` / `#tema/<n>` | 6 temas: alimentação, atividade, treinos, hidratação e descanso |
| Treinos | `#treinos` | Treinos em casa e na academia, adaptados à faixa do último IMC |
| Entrar / Histórico | `#entrar` / `#historico` | Cadastro/login **locais** (localStorage) e histórico de IMC |

### Personalização por IMC

Ao calcular o IMC (com ou sem login), a faixa fica salva no navegador e **pratos e bebidas são reordenados e sinalizados** como "Recomendado para sua faixa de IMC":

- **Abaixo do peso** → pratos energéticos/proteicos e bebidas calóricas úteis primeiro
- **Normal** → equilibrados em destaque
- **Sobrepeso/Obesidade** → leves e proteicos primeiro; bebidas de poucas calorias no topo

Regra educativa transparente em `scorePrato()`/`scoreBebida()` (`js/app.js`). **Não é prescrição individual.**

---

## Estrutura

```
site-fitness/
├─ index.html          # todas as views (SPA por hash)
├─ css/
│  └─ style.css        # design system (tokens + componentes + responsivo)
├─ js/
│  ├─ data.js          # dados: FAIXAS, CONCEITOS, PRATOS, BEBIDAS, MONTE_GRUPOS, REFERENCIAS, TOPICOS, FRUTAS
│  └─ app.js           # roteamento, IMC, sessão local, filtros, montador, tabela de bebidas, modal, skeleton
└─ assets/
   ├─ logo.png
   └─ topicos/*.svg     # ilustrações das boas práticas
```

---

## Design system

Paleta 60/30/10:

| Uso | Cor | Onde |
|---|---|---|
| 60% principal | `#FAFAF7` | fundo geral e respiro |
| 30% secundária | `#232A6B` (navy) | títulos, menu ativo, seções navy, rodapé |
| 10% impacto | `#E0312D` | CTAs principais, destaques, detalhes |
| Acentos | `#2F7D4F` (verde) / `#C77F1A` (âmbar) | frutas/natureza e alertas |

Tokens no `:root` de `css/style.css`: superfícies (`--surface-0/1/2`), raios (`--radius-sm`, `--radius`, `--radius-pill`), sombras (`--shadow-1/2`), ritmo (`--space-section`, `--container`), bordas (`--line`, `--line-strong`) e cores semânticas.

**Tipografia:** Bricolage Grotesque (títulos) + Figtree (texto).
**Acessibilidade:** foco visível sólido, contraste AA, alvos de toque confortáveis e `prefers-reduced-motion` respeitado.

---

## O que foi melhorado nesta versão

- **Consistência:** um único `:root` semântico, aliases legados removidos, raios e sombras consolidados, CSS morto excluído.
- **Legibilidade:** piso tipográfico de 12px, borda de campos com contraste ≥ 3:1, anel de foco sólido.
- **Estados:** `:disabled`, `aria-pressed` em chips/abas, `role="alert"` em mensagens, inicialização protegida por `try/catch` com erro visível e `<noscript>`.
- **Fluxo:** âncoras internas (ex.: `#montador-titulo`) não voltam mais para a home; o CTA do hero leva ao montador.
- **Credibilidade:** tabela de bebidas gerada a partir dos dados (9 itens), favorito de fruta funcional, crédito de fotos correto, meta/Open Graph completos.
- **Layout:** alternância de superfícies entre seções, card de destaque, cabeçalho estável e rodapé em 4 colunas.

---

## Dados e imagens

- **Fotos:** URLs remotas (Pexels, Flickr, Wikimedia Commons, StockSnap) — nenhum arquivo de foto no projeto. Editar/adicionar = trocar o campo `foto` em `js/data.js`.
- **Referências:** Guia Alimentar para a População Brasileira (Ministério da Saúde), Harvard Healthy Eating Plate, Rita Lobo/Panelinha, Sweetgreen/DIG/Boali e orientação do CFN sobre hidratação. Pratos inspirados são sinalizados — são inspirações, não endossos.
- **Persistência:** tudo em `localStorage` com prefixo `healthmeta_` (sessão, usuários, histórico, favoritos, meus pratos, último IMC). Sem banco de dados: limpar os dados do navegador apaga tudo.

---

## Edição rápida

| Quero mudar… | Arquivo |
|---|---|
| Textos das seções | `index.html` |
| Pratos, bebidas, conceitos, ingredientes, frutas | `js/data.js` |
| Cores, fontes, espaçamentos | `css/style.css` (`:root` e blocos por seção) |
| Comportamentos/filtros/regras de IMC | `js/app.js` |

---

## Compatibilidade

- Desktop, tablet e mobile (menu hambúrguer abaixo de 1080px; validado em 390px sem overflow horizontal).
- Sem dependências de build. Funciona abrindo o arquivo ou servindo por HTTP.
