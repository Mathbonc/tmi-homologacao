# Validação de cérebros de robô — redesign (relatório técnico)

> **Status:** Etapas 0 a 7 de 7 concluídas · **100% concluído** · branch `redesign-relatorio` · última atualização: 09/12/2026
> *(O assistente atualiza esta linha e a tabela da seção 6 ao fim de cada etapa aceita.)*

Projeto de CIN0055 Tendências em Mídia e Interação (CIn/UFPE, 2026.2), aluno Matheus (`mjbo`).
Este arquivo substitui o `CLAUDE.md` do licenciador. O licenciador está pronto e publicado na
`main`; este trabalho o transforma numa ferramenta de **validação com relatório técnico**, numa
branch separada.

---

## 0. Como trabalhar neste repositório (instruções para o assistente)

- **Tudo na branch `redesign-relatorio`.** Nunca commitar na `main` nem na `dev`. Nunca fazer
  merge nem push para a `main` sem o Matheus pedir. A `main` é o que está publicado no GitHub
  Pages; se o redesign der errado, basta não fazer o merge.
- **Idioma:** interface, textos e comentários em português do Brasil. Nomes no código podem ser
  em inglês.
- **Sem dependências no site.** JavaScript puro, módulos ES, sem framework, CDN ou build. A
  única coisa externa permitida é a fonte IBM Plex pelo Google Fonts.
- **Fonte única de código.** O que calcula fica em `docs/core/` e serve à página e ao Node.
- **Congelados:** o experimento (`docs/index.html`, `docs/app.js`, `docs/painel.*`), os modelos
  (`docs/model/brains.json`, `docs/model/cerebro3v2.json`) e a física. O pré-cálculo
  (`docs/model/licencas.json`) só é regerado se uma etapa pedir.
- **Conferência de regressão** depois de mexer em `docs/core/`:
  `node train/avaliar.mjs --piloto cerebros --reps 20` tem que bater com `dados/verdade-antes.txt`.
- **Seguir as etapas da seção 6 em ordem.** Cada uma termina com um teste de aceitação. Teste
  falhou: parar e relatar, sem contornar. Etapa aceita: marcar a caixa na seção 6, atualizar a
  linha de status e fazer um commit com a etapa na mensagem.
- **Medir em vez de supor.** Toda afirmação sobre um cérebro vem de script.
- **O design de referência está em `design-referencia/`** (seção 4): os quatro arquivos
  `.dc.html` são a especificação visual. Seguir layout, textos, cores e hierarquia deles. Eles não
  rodam sozinhos (são de uma ferramenta de design); leia como HTML com estilos inline.
- **Não mudar o desenho** das seções 2 a 4 sem perguntar ao Matheus. Implementação é livre.
- **Comandos:**
  - site: `cd docs && python -m http.server 8000` → `http://localhost:8000/validacao.html`
  - pré-cálculo: `node train/licenciar.mjs` (já existe; só imprime se pedir `--so-imprimir`)
  - relatório em texto (criado na etapa 1): `node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3`

---

## 1. Por que este redesign

### 1.1 Do licenciador ao relatório técnico

O licenciador emitia uma "licença" assinada por três camadas (certificadora, fabricante,
fábrica). Na apresentação ficou claro que isso é encenação: um técnico não assina licença de
cérebro de robô. Mas ele lida todo dia com **relatório de teste**. O redesign mantém o motor e
troca a forma:

| Sai | Entra |
|---|---|
| Licença, assinaturas, botões "Assinar", linhas de assinatura | **Relatório de validação**, com campo simples "Responsável pelo teste" |
| As três camadas como personagens | **Configuração do teste**: critérios de aceite, escopo declarado pelo fornecedor, operação da planta |
| Uma página única de ~3.600 px com seis blocos empilhados | **Quatro páginas** com navegação: Validação, Limites de operação, Robô avulso, Relatório |
| Grade com "100% ✓" em todas as células | Grade que **só destaca exceções** |
| Comparação de versões que mede cada uma no seu próprio escopo | Comparação **na mesma base** + combinações novas à parte (seção 3.1) |

### 1.2 Para que serve, para um técnico

A ferramenta responde: *"em que situações posso pôr este robô para trabalhar, e o que ainda
preciso testar em campo antes?"* Quatro situações reais:

1. **Atualização de software (o caso principal).** O fornecedor manda uma versão nova do cérebro.
   A ferramenta roda a versão nova e a instalada nas mesmas situações e diz o que mudou, antes de
   instalar no chão de fábrica. É teste de regressão.
2. **Comissionamento.** Antes de liberar o robô numa planta, gera o plano de teste em campo (SAT):
   só os casos na fronteira, com procedimento, critério e campo em branco para o resultado real.
3. **Investigação de falha.** Cada falha sai com combinação, condição e semente: reproduzível,
   como um relatório de bug que o fornecedor consegue repetir.
4. **Robô fora da frota.** Montar um robô novo e ver se o cérebro o pilota, separando defeito do
   cérebro de corpo que ninguém consegue pilotar.

O relatório não substitui teste físico: decide **onde gastá-lo**.

### 1.3 A história da demonstração (dados reais do pré-cálculo)

A atualização do **cérebro 3 para o 3v2** é o exemplo. Medido na mesma base:

- **Nas 45 combinações que as duas versões fazem, a 3v2 empata ou melhora em tudo:** saída
  virada até 90° (v3: 45°), atraso até 0,2 s (v3: 0,1 s), ruído até 45° (v3: 30°), empurrão
  igual (1,2 m/s), e passa a desviar de obstáculo surgindo. **Nenhuma regressão.**
- **Ela passa a fazer 4 combinações novas** (Carro e Empilhadeira nas rotas `m6` e `m7`, que
  começam de costas), mas elas são frágeis: com saída virada falham já a 45°, e com empurrão
  aguentam só até 0,9 m/s.
- **Conclusão do relatório:** instalar, e liberar as rotas novas só depois do teste em campo.

---

## 2. O produto: quatro páginas

Páginas novas em `docs/`, todas com a mesma barra superior escura de navegação:

| Página | Arquivo | Para quê |
|---|---|---|
| **Validação** (principal) | `validacao.html` | configurar o teste; veredito; resumo; grade robô × rota; painel da combinação com replay |
| **Limites de operação** | `limites.html` | até onde cada versão aguenta cada perturbação; combinações novas à parte |
| **Robô avulso** | `avulso.html` | montar um robô fora da frota e rodar as rotas ao vivo |
| **Relatório** | `relatorio.html` | o documento técnico, A4, para imprimir ou mandar o link |

- `licenca.html` passa a só redirecionar para `validacao.html` (mantendo o hash), para não
  quebrar links antigos. `docs/index.html` (o experimento) continua igual, e o link dele para o
  projeto passa a apontar para `validacao.html`.
- **O estado da configuração vai na URL** (query string), igual em todas as páginas, para que
  "mandar o link" seja "mandar o teste". O `localStorage` só guarda a última configuração como
  conveniência, dentro de `try/catch`.
- Parâmetros: `cerebro`, `comparar`, `robos` (ids separados por vírgula), `rotas`, `tol`,
  `proibida`, `min` (ex.: `ruido:10,atraso:0.1`), `escopo` (classes declaradas pelo fornecedor),
  `cond` (condição exibida). Seleção de combinação e corrida no hash:
  `#robo/missao@cond:k` (`k` = índice da semente, 0 a 5).

---

## 3. Decisões técnicas

### 3.1 Correção da comparação de versões (bug atual)

Hoje o cartão calcula a varredura de cada versão sobre as combinações **que ela própria
libera**. Comparando v3 com v3v2, as bases são diferentes (45 × 49 combinações), e as 4
combinações novas da v3v2 fazem a saída virada e o empurrão parecerem regressão. Não é.

**Regra nova:** ao comparar a versão B (nova) com a A (anterior):

- **Base comum** = combinações da planta que **as duas** fazem no nominal. Limites de A e de B
  medidos **só** nela. Regressão = B pior que A na base comum.
- **Combinações novas** = B faz e A não. Limites de B medidos **só** nelas, em seção própria.
- **Combinações perdidas** = A fazia e B não. É regressão e vai em destaque.

Valores conferidos em 09/12 com o pré-cálculo atual (são o teste de aceitação da etapa 1):

| Perturbação | v3, base comum | v3v2, base comum | v3v2, só as 4 novas |
|---|---|---|---|
| Saída virada | até 45° | até 90° | não tolera (defeito já em 45°) |
| Empurrão | até 1,2 m/s (máx.) | até 1,2 m/s (máx.) | até 0,9 m/s |
| Ruído | até 30° | até 45° (máx.) | até 45° (máx.) |
| Atraso | até 0,1 s | até 0,2 s | até 0,3 s |
| Obstáculo surgindo | não desvia (2 combinações) | desvia | desvia |

### 3.2 O conteúdo do relatório (função pura em `docs/core/`)

Novo `docs/core/relatorio.js`, com `montarRelatorio({ piloto, comparar, dados, esp, config })`
devolvendo um objeto estruturado; as páginas e o script de texto só formatam esse objeto.
Reaproveitar `classificar`, `varredura`, `riscoDe` etc. de `docs/core/licenca.js`. Campos:

1. **`identificacao`**: versão testada e comparada (com o `versao` do modelo), ambiente (galpão,
   rotas), frota, amostragem (reps e sementes `SEED0`…`SEED0+reps-1`), critérios de aceite,
   piloto de referência, versão da ferramenta, data do pré-cálculo, responsável (vazio).
2. **`veredito`**, uma de três:
   - **Apto**: todas as combinações da planta dentro, mínimos atendidos, nada a testar em campo.
   - **Apto com ressalva**: dentro, mas há combinações novas frágeis ou células "testar em
     campo".
   - **Não apto**: alguma combinação da planta com defeito do cérebro, mínimo não atendido, ou
     combinação perdida em relação à versão comparada.
   Mais um texto de **recomendação** de uma a duas frases.
3. **`mudancas`** (só com `comparar`): combinações corrigidas, perdidas, novas; limites na base
   comum lado a lado; contagem de regressões.
4. **`limites`**: por perturbação, limite do cérebro, da referência e (se houver) da versão
   comparada, na base certa (3.1); e `limitesNovas` para as combinações novas.
5. **`falhas`**: uma ficha por (combinação, perturbação), no **menor nível** em que o cérebro
   falha. Cada ficha: id (`F-01`…), robô, rota, condição, resultado (quantas de quantas, pior
   gravidade, instante), sementes das corridas que falharam (a partir de `runs`:
   `[índiceGravidade, tempo]`, semente = `SEED0 + índice`), resultado da referência nas mesmas
   sementes, **causa provável** (*defeito do cérebro* se a referência se mantém; *limite físico*
   se não) e link para o replay. Ordenar: combinações novas primeiro, depois por gravidade.
   No relatório impresso, até 12 fichas, com "e mais N" apontando para o JSON.
6. **`planoCampo`**: até 8 itens, dos casos de fronteira (fichas de defeito, combinações novas,
   células amarelas), cada um com situação, **procedimento** (texto por perturbação: saída
   virada → "sair N° fora do alinhamento da doca"; empurrão → "empurrão lateral de ~N m/s nos
   primeiros 3 s"; ruído → "erro de ~N° na posição"; atraso → "latência de comando de ~N s";
   obstáculo → "objeto colocado na rota durante o trajeto"), **critério de aceite** ("10 de 10
   sem colisão", "10 de 10 chegam em até 30 s") e campo em branco. Fichas de limite físico viram
   item de **decisão** ("a planta precisa dessa manobra?").
7. **`naoTestado`**: perturbações combinadas; níveis acima do máximo testado; carga, piso e
   desgaste (a física não representa); percepção real (o cérebro recebe a direção do alvo
   pronta); robôs fora da frota; tamanho da amostra (N corridas: N de N não garante 100%).
8. **`premissas`**: simulação 2D, atrito simplificado, mapa conhecido; serve para decidir onde
   testar em campo, não para substituir o teste.

Valores esperados para `cerebro3v2` comparado com `cerebro3` (teste de aceitação da etapa 1):

| Ficha | Combinação e condição | Resultado | Causa |
|---|---|---|---|
| — | Empilhadeira · m7 · saída virada 45° | raspão aos 2,6 s · 1 de 6 · semente 1005 | defeito (referência 6/6) |
| — | Carro · m7 · empurrão 1,2 m/s | colisão grave aos 3,9 e 3,7 s · 2 de 6 · sementes 1004, 1005 | defeito (referência 6/6) |
| — | Carro · m7 · saída virada 90° | travou (30 s) · 1 de 6 · semente 1003 | defeito (referência 6/6) |
| — | Empilhadeira · m6 · saída virada 45° | colisão grave aos 2,1 s · 1 de 6 · semente 1002 | limite físico (referência 5/6) |

(Pode haver mais fichas nas outras perturbações; essas quatro têm que estar entre elas, com
esses números. Veredito esperado: **apto com ressalva**, 0 regressões, +4 combinações.)

### 3.3 Configuração no lugar das camadas

A lógica das camadas continua; mudam o nome e a apresentação. Em `docs/core/licenca.js`,
`aplicarCamadas` vira `aplicarConfiguracao` (pode manter `aplicarCamadas` como alias até o fim
da etapa 1), com três grupos:

| Grupo na interface | Era | Contém |
|---|---|---|
| **Critérios de aceite** | certificadora | taxa mínima por combinação, gravidade proibida, níveis mínimos tolerados |
| **Escopo declarado pelo fornecedor** | fabricante | classes de robô que o cérebro se propõe a pilotar |
| **Operação da planta** | fábrica | robôs e rotas usados de verdade |

**Remover por inteiro:** assinaturas (estado, `localStorage` `licenciador.assinaturas.v1`,
validade, botões, linhas no impresso, campo `assinaturas` no JSON), o texto "cada parte assina",
e a palavra "licença" na interface. Conferência: nenhuma ocorrência de `assin` nos arquivos das
quatro páginas novas, em `docs/core/licenca.js` nem em `docs/core/relatorio.js`. (O questionário
do experimento tem "quem deveria assinar": esse fica.)

### 3.4 Reaproveitamento do código atual

`docs/licenca.js` (~63 KB) é dividido; nada de reescrever do zero o que funciona:

| Hoje em `licenca.js` | Vai para |
|---|---|
| estado, hash, seletores | `docs/ui/estado.js` (configuração na URL, compartilhada) |
| barra de navegação | `docs/ui/nav.js` |
| grade, painel da célula, replay, todos os rastros, desenho de perturbações | `docs/validacao.js` |
| varredura e gráficos | `docs/limites.js` |
| montador e Web Worker | `docs/avulso.js` (o `montador-worker.js` continua) |
| cartão | substituído por `docs/relatorio.js`, que formata `montarRelatorio` |
| camadas e assinaturas | camadas viram a barra lateral de configuração em `validacao.js`; assinaturas somem |

Estilos compartilhados (tokens, barra superior, tabelas) em `docs/ui/base.css`; `style.css` do
experimento não muda.

---

## 4. Especificação visual

A referência exata está em `design-referencia/` (desenhada em 09/12 e aprovada pelo Matheus):

| Arquivo | Página |
|---|---|
| `Main.dc.html` | Validação |
| `Limites.dc.html` | Limites de operação |
| `Avulso.dc.html` | Robô avulso |
| `Relatorio.dc.html` | Relatório (A4) |

### 4.1 Tokens

| Token | Valor | Uso |
|---|---|---|
| fundo | `#F4F4F1` | fundo da página |
| superfície | `#FFFFFF` | cartões, barra lateral |
| linha | `#DEDDD8` | bordas e divisórias |
| tinta | `#17191C` | texto, barra superior |
| tinta suave | `#5B6168` | rótulos e texto secundário |
| primária | `#1F4E79` | botão principal, links |
| ok | `#E4EDE6` | célula aprovada (sem texto) |
| melhorou | fundo `#DCEAF7`, borda `#1F6FB2`, texto `#174E80` | célula e números que melhoraram |
| piorou | fundo `#FCE7DA`, borda `#C2410C`, texto `#8A2E08` | regressão |
| ressalva | fundo `#FFFAEB`/`#FBE7B5`, borda `#E2BE6A`, texto `#6B4400` | testar em campo, aviso |
| defeito | `#7E2614` | defeito do cérebro |
| limite físico | listras `#D5D7DA`/`#EEEFF0` | nenhum piloto consegue |

Tipografia: **IBM Plex Sans** (texto) e **IBM Plex Mono** (números, sementes, ids de rota).
Raio 9 px nos cartões, 5 a 7 px em controles. Contraste de texto ≥ 4,5:1.

### 4.2 Regras de layout

- **Barra superior** escura em todas as páginas: nome da ferramenta, quatro abas (a atual em
  destaque) e o contexto ("Cérebro 3v2 · comparado com 3").
- **Validação:** barra lateral fixa de 280 a 320 px com a configuração (versão em teste,
  comparar com, operação da planta, critérios de aceite, escopo do fornecedor, botão "Gerar
  relatório"); à direita, título, selo do veredito, **quatro números** (aprovadas, novas,
  regressões, testes em campo), aviso em faixa quando houver ressalva, e lado a lado a grade e o
  **painel fixo** da combinação selecionada (tabela dos três pilotos, replay, botões de versão,
  "todos os rastros", "copiar link desta corrida").
- **Grade:** célula aprovada é um bloco liso, sem texto; só exceções levam rótulo curto
  (`▲ novo`, taxa, ícone de gravidade). Legenda com os seis estados abaixo da grade.
- **Limites:** tabela por perturbação (versão comparada, versão testada, referência, leitura),
  quatro gráficos de "combinações com defeito por nível", faixa das combinações novas.
- **Relatório:** documento A4 (794 px de largura, margens de 72 px), uma coluna, cabeçalhos
  numerados, sem botões na impressão. Na tela, uma barra acima do documento com "Imprimir / PDF",
  "Baixar JSON" e o campo "Responsável pelo teste" (que aparece impresso).
- **Texto explicativo curto.** Nada de parágrafos de instrução no meio da ferramenta; explicações
  vão em `title`/tooltip ou numa linha de legenda.
- Funciona em notebook e projetor (1366 × 768 no mínimo). Em celular, a barra lateral empilha.

---

## 5. Roteiro da demonstração (5 minutos)

1. **Validação, v3v2 comparada com v3:** veredito "apto com ressalva", 0 regressões, +4 novas.
2. **Clica em Carro · m6:** v3 0/6, v3v2 6/6, referência 6/6. Replay.
3. **Limites:** na mesma base, tudo melhorou; as 4 novas falham com saída virada a 45°.
4. **Ficha F-02 (Carro · m7 · empurrão):** abre o replay da colisão direto pelo link.
5. **Robô avulso:** retângulo com 1 direcional + 3 bobas → fora do alcance físico.
6. **Relatório:** imprime, mostrando o plano de teste em campo com os campos em branco.

---

## 6. Etapas

### 6.1 Progresso

| | Etapa | Peso | Tempo | Ao terminar |
|---|---|---|---|---|
| ☑ | 0. Preparar a branch | 3% | 20 min | — |
| ☑ | 1. Motor do relatório e correção da comparação | 20% | 2 a 3 h | relatório completo em texto no terminal |
| ☑ | 2. Estrutura de páginas e base visual | 12% | 1,5 h | as quatro páginas abrem com a barra e a configuração na URL |
| ☑ | 3. Página Validação | 20% | 3 h | **já dá para demonstrar o caso principal** |
| ☑ | 4. Página Relatório | 20% | 2 a 3 h | relatório imprimível |
| ☑ | 5. Página Limites de operação | 10% | 1,5 h | limites na mesma base |
| ☑ | 6. Página Robô avulso | 5% | 1 h | montador no visual novo |
| ☑ | 7. Fechamento | 10% | 1 h | README, roteiro conferido, pronto para merge |
| | **Total** | 100% | ~12 a 15 h | |

**Se faltar tempo, cortar nesta ordem:** etapa 6 (a aba "Robô avulso" aponta para o montador
em `licenca-antiga.html`, copiado na etapa 0); depois os gráficos da etapa 5 (fica só a tabela).
**Nunca cortar:** 1, 3, 4, 7.

### Etapa 0 — Preparar a branch (20 min)

- Criar `redesign-relatorio` a partir da branch mais recente entre `main` e `dev` (perguntar ao
  Matheus se houver dúvida). Conferir que `git status` está limpo antes.
- Mover o `CLAUDE.md` atual para `docs/historico/CLAUDE-licenciador.md` e pôr este no lugar.
- Pôr a pasta `design-referencia/` na raiz do repositório.
- Copiar `docs/licenca.html` e `docs/licenca.js` para `docs/licenca-antiga.html` /
  `docs/licenca-antiga.js` (rede de segurança; apagar só na etapa 7, se tudo estiver aceito).
- **Aceite:** branch criada; `git log` mostra o commit da etapa 0 só nela; conferência de
  regressão (seção 0) passa.

### Etapa 1 — Motor do relatório e correção da comparação (2 a 3 h)

- `docs/core/relatorio.js` com `montarRelatorio` (3.2), usando a base comum e as combinações
  novas (3.1).
- `aplicarConfiguracao` no lugar de `aplicarCamadas` (3.3); assinaturas fora do core.
- `train/relatorio.mjs`: imprime o relatório em texto, seção por seção, e com `--json` grava o
  objeto.
- **Aceite:**
  1. `node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3` mostra exatamente os
     limites da tabela da seção 3.1 e as quatro fichas da seção 3.2, veredito "apto com
     ressalva", 0 regressões, +4 combinações.
  2. Sem `--comparar`, os cérebros 2, 3 e 4 dão **não apto** e bloqueiam só o gabarito:
     2 → Empilhadeira em todas as rotas; 3 → Carro e Empilhadeira em `m6`, `m7`;
     4 → Omni 3 e Mecanum em todas as rotas.
  3. Com o escopo do fornecedor do cérebro 4 sem "holonômicos", omni e mecanum saem como
     "fora do escopo declarado", não como defeito.
  4. Conferência de regressão passa.

### Etapa 2 — Estrutura de páginas e base visual (1,5 h)

- `docs/ui/base.css` (tokens da seção 4.1), `docs/ui/nav.js`, `docs/ui/estado.js`.
- Esqueletos de `validacao.html`, `limites.html`, `avulso.html`, `relatorio.html` com a barra
  superior e o conteúdo "em construção".
- `licenca.html` redireciona para `validacao.html` preservando o hash; o link do experimento
  aponta para `validacao.html`.
- **Aceite:** navegar pelas quatro abas mantém a configuração na URL; abrir
  `licenca.html#cerebro2/empilhadeira/m1` cai em `validacao.html` com a mesma seleção.

### Etapa 3 — Página Validação (3 h)

- Barra lateral de configuração, veredito, quatro números, aviso, grade só com exceções, painel
  fixo da combinação com replay, botões de versão, todos os rastros e "copiar link desta
  corrida". Seguir `design-referencia/Main.dc.html`.
- **Aceite:** com `cerebro=cerebro3v2&comparar=cerebro3`, a tela mostra o que está no design
  (veredito, +4, 0 regressões, as quatro células `▲ novo`); clicar em Carro · `m6` mostra v3 0/6,
  v3v2 6/6, referência 6/6 e o replay roda; desmarcar a Empilhadeira na operação da planta muda o
  veredito e os números na hora; nenhuma ocorrência de "licença" ou "assin" na página.

### Etapa 4 — Página Relatório (2 a 3 h)

- `relatorio.html` + `relatorio.js` formatando `montarRelatorio`, seguindo
  `design-referencia/Relatorio.dc.html`: identificação, resumo, mudanças, limites (base comum e
  novas), fichas de falha com link para o replay, plano de teste em campo com campos em branco,
  o que não foi testado, premissas. Barra de tela com imprimir, baixar JSON e responsável.
- **Aceite:** o relatório da v3v2 comparada com a v3 traz as quatro fichas da seção 3.2 com os
  números certos; clicar no link de uma ficha abre `validacao.html` com aquela combinação,
  condição e semente, e o replay termina como a ficha diz; `Ctrl+P` gera A4 sem a barra de tela e
  com o nome do responsável.

### Etapa 5 — Página Limites de operação (1,5 h)

- Tabela por perturbação, gráficos de defeitos por nível, faixa das combinações novas, seguindo
  `design-referencia/Limites.dc.html`. Sem `comparar`, a tabela mostra só o cérebro e a
  referência.
- **Aceite:** v3v2 comparada com v3 mostra a tabela da seção 3.1; clicar num nível de um gráfico
  abre a Validação naquela condição.

### Etapa 6 — Página Robô avulso (1 h)

- O montador atual, no visual de `design-referencia/Avulso.dc.html`, com o selo "fora do alcance
  físico" quando a referência também falha.
- **Aceite:** retângulo com 1 direcional + 3 bobas dá "fora do alcance físico" em todas as rotas;
  a aba não trava durante o cálculo.

### Etapa 7 — Fechamento (1 h)

- README atualizado: o que é, as quatro situações de uso (1.2), como usar, a história do 3 → 3v2,
  limitações.
- Rodar o roteiro da seção 5 inteiro; apagar `licenca-antiga.*` se as etapas 1 a 6 estiverem aceitas.
- **Não fazer merge.** Avisar o Matheus que a branch está pronta e listar o que ele precisa
  conferir antes do merge.
- **Aceite:** roteiro roda em até 5 minutos; conferência de regressão passa; `git status` limpo.

---

## 7. Arquivos

```
CLAUDE.md                     este arquivo
design-referencia/            o design aprovado (Main, Limites, Avulso, Relatorio .dc.html)
docs/
  validacao.html, validacao.js       página principal (nova)
  limites.html, limites.js           (nova)
  avulso.html, avulso.js             (nova)
  relatorio.html, relatorio.js       (nova)
  licenca.html                       só redireciona
  ui/base.css, ui/nav.js, ui/estado.js   (novos)
  core/relatorio.js                  montarRelatorio (novo)
  core/licenca.js                    + aplicarConfiguracao; sem assinaturas
  montador-worker.js                 continua
  index.html, app.js, painel.*       experimento (congelado)
  model/                             congelado
  historico/CLAUDE-licenciador.md    o CLAUDE.md anterior
train/
  relatorio.mjs                      relatório em texto (novo)
  licenciar.mjs, avaliar.mjs, gerar_dados.mjs, ajustar.py
```
