# HealthMeta

Site educativo de alimentação, atividade física e hidratação.

## O que o site pode fazer

- **Aprender:** explica seis conceitos de nutrição (proteína, carboidrato, gorduras, fibras, vitaminas e minerais, água), com dicas práticas e exemplos.
- **Frutas:** mostra calorias, fibra, açúcar e micronutrientes de 18 frutas, para a porção em gramas que você escolher. Permite buscar, filtrar por categoria, ordenar e favoritar.
- **Meu prato:** traz 14 receitas com filtros por cozinha, tempo de preparo e restrições (vegetariano, vegano, sem glúten, sem lactose). Também permite favoritar receitas e montar um prato próprio com cinco grupos, somando calorias e macronutrientes. Os pratos montados podem ser salvos no navegador.
- **Bebidas:** compara nove bebidas por porção, calorias, açúcar e cafeína, com benefícios e cuidados.
- **Calculadora de IMC:** calcula o índice a partir de peso e altura, mostra a faixa de referência em uma escala e oferece orientações gerais para cada faixa.
- **Treinos:** sugere exercícios para casa e para academia, ajustados à faixa do último IMC calculado.
- **Boas práticas:** seis textos curtos sobre alimentação, atividade física, treinos, hidratação e sono.
- **Personalização:** após calcular o IMC, pratos e bebidas são reordenados e sinalizados conforme a faixa.
- **Conta local:** permite criar uma conta para guardar o histórico de cálculos de IMC neste navegador, com opção de limpar o histórico ou apagar a conta.
- **Tema:** escolha entre Modo Escuro, Modo Claro ou Padrão do Dispositivo. A escolha fica salva no navegador.
- **Responsivo:** funciona em computador, tablet e celular, com menu recolhível em telas menores.

Os dados ficam no próprio navegador. O site não envia informações para servidores.

## Linguagens e tecnologias

- **HTML5:** estrutura das páginas e de todas as seções, em um único arquivo (`index.html`).
- **CSS3:** layout, tema claro e escuro, responsividade com media queries e variáveis de cor.
- **JavaScript (ES2017 ou superior):** roteamento por hash, cálculos, filtros, montador de prato, conta local e tema. Sem bibliotecas nem frameworks.
- **Web Storage (localStorage):** guarda preferências, favoritos, histórico e pratos salvos.
- **Web Crypto API (SHA-256):** gera o hash da senha da conta local.

Não há etapa de build nem dependências para instalar. Basta abrir o `index.html` no navegador.

## Estrutura

```
healthmeta-v2/
├─ index.html        páginas e seções
├─ css/style.css     estilos, tema e responsividade
├─ js/data.js        conteúdo: frutas, pratos, bebidas, conceitos, faixas de IMC
├─ js/app.js         lógica do site
└─ assets/           logo, favicon e ilustrações
```

## Aviso

Conteúdo educativo. Os valores nutricionais são aproximados e o IMC não substitui uma avaliação de saúde. Para planos alimentares e de exercícios, procure um nutricionista ou um profissional de educação física, e um médico para exames.
