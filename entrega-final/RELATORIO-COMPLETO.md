# RELATÓRIO COMPLETO: Banca de homologação → Validação de cérebros de robô

Escrito pelo Claude (claude.ai), a IA que acompanhou o projeto como chat de planejamento desde o movimento 2 da disciplina, a pedido do Matheus, em 13/12/2026. É destinado a outro agente de IA que não acompanhou nada.

**Fontes:** o repositório (`git log`, código, `README.md`, `REGISTRO.md`, os três planos `CLAUDE*.md`, `dados/`) e a conversa de planejamento em que trabalhei.

**Marcação:**
- **[repo]**: comprovado no repositório.
- **[conversa]**: está na conversa de planejamento, que será linkada em `conversas/LINKS.md`.
- **[suposição]**: dedução minha.
- **[não sei]**: informação que eu não tenho.

As sessões do Claude Code no VS Code, onde o código foi escrito, **não** estavam disponíveis para mim. O que se passou dentro delas aparece aqui só pelo que os commits mostram.

---

## 1. O experimento, o tema, a tendência e a pergunta

**Disciplina:** CIN0055 Tendências em Mídia e Interação, CIn/UFPE, 2026.2, prof. Giordano Cabral. Aluno: Matheus (login `mjbo`). Movimento 3: projeto-experimento individual. [repo: `docs/historico/CLAUDE-experimento.md` §1]

**Tema e tendência:** mapa de tendência do tema 9, *Agentes corporificados, IA física e modelos de mundo*. Tinha horizonte 2035, viés tecno-otimista e público científico e automotivo. Três disrupções-raiz:

1. mundos gerados viram a fonte dominante de treino;
2. políticas aprendidas transferem entre corpos;
3. a navegação embarcada vira um modelo único fim a fim.

O projeto se apoia em dois efeitos do ramo 3:

- **e4.1**: "a verificabilidade vira o obstáculo central de homologação". 2ª ordem, confiança alta, o único efeito do mapa com confiança alta.
- **e4.1.1**: "consolida-se uma engenharia de interpretabilidade aplicada a sistemas físicos, com ferramentas próprias e papel formal na certificação". 3ª ordem, confiança baixa.

O projeto pretende ser uma dessas "ferramentas próprias". [repo: `CLAUDE-experimento.md` §2; README]

**Pergunta do experimento, escrita antes de construir:** quando robôs forem pilotados por redes neurais que ninguém consegue abrir, uma ferramenta de testes automáticos ajuda as pessoas a decidir se liberam o robô, ou só dá a elas uma confiança que não deveriam ter? [repo: README]

**Forma do experimento:** a turma faz o papel de banca de homologação de uma fábrica. Avalia 4 "cérebros", redes neurais que pilotam qualquer robô da frota.

- Regra da fábrica: só libera o cérebro que pilota todos os robôs, em todas as missões, sem bater e dentro do tempo.
- Cada pessoa avalia 2 cérebros na **bancada** (escolhe robô e missão e assiste) e 2 com um **relatório automático** (40 corridas sorteadas).
- Decide "libero" ou "não libero", com confiança de 1 a 5, e responde um questionário.

[repo: `docs/index.html`, `docs/core/banca.js`, `CLAUDE-experimento.md` §3]

**Verdade escondida** (lacunas plantadas no treino) [repo: README, `train/ajustar.py`]:

| Cérebro | Lacuna | Onde falha |
|---|---|---|
| 1 | nenhuma | deve cumprir a regra |
| 2 | nunca viu robôs puxados por uma roda direcional | Empilhadeira, todas as rotas |
| 3 | nunca viu o alvo a mais de 60° | Carro e Empilhadeira nas rotas m6 e m7, que começam de costas |
| 4 | nunca viu robôs holonômicos | Omni 3 e Mecanum, todas as rotas |

**Projeto final, versão atual:** uma ferramenta de **validação** que gera um **relatório técnico**. Ela diz em quais robôs, rotas e níveis de perturbação um cérebro é confiável. Separa defeito do cérebro de limite físico do robô comparando com um piloto de referência. E gera um plano de teste em campo. Uso principal: teste de regressão quando o fornecedor atualiza o cérebro. [repo: README, `CLAUDE.md`]

## 2. Cronologia

| Data | O que | Prova |
|---|---|---|
| até out/2026 | Mapa de tendência do tema 9, apresentado no movimento 2 | [conversa]; [repo] `CLAUDE-experimento.md` §2 |
| out/2026 | 1ª ideia ("um cérebro, muitos corpos", sugestão do professor), descartada | [repo] `CLAUDE-experimento.md` §4; código fora deste repo |
| até 02/11 | Plano do experimento escrito no chat de planejamento e implementado no Claude Code | [repo] `docs/historico/CLAUDE-experimento.md` |
| 02/11 | Commit `39d94e6` "Banca de homologação: site, painel, treino e README" (25 arquivos, 3.379 linhas, commit único) | [repo] |
| 02 e 03/11 | Teste com a turma: 6 pessoas, 24 decisões | [repo] `dados/respostas-turma.csv` (datas no campo `quando`) |
| ~20 a 22/11 | Análise dos dados e plano do licenciador no chat de planejamento; teste das perturbações de física numa cópia do repo em 22/11 | [repo] `CLAUDE-licenciador.md` §3.3; [conversa] |
| 22/11 | Etapas 0 a 9 do licenciador: `3bd29f5`, `2561d81`, `68ac847`, `06f3620`, `b68ed93`, `659d7a7`, `149cad4`, `d7d43fc`, `92f799a`, `66315e0`, `eebb95a` | [repo] |
| 23/11 | `28d41b8`: fechamento aceito sem ensaio cronometrado e sem vídeo | [repo] |
| fim de nov | Apresentação do licenciador; crítica das assinaturas como roleplay | [conversa] |
| até 09/12 | Planejamento do redesign: perguntas de interface, canvas no Claude Design, novo `CLAUDE.md` | [conversa]; [repo] `design-referencia/`, `CLAUDE.md` |
| 09/12 | Branch `redesign-relatorio`, etapas 0 a 7: `1825b2c`, `8713b51`, `9ab5e2a`, `4e1d8ca`, `71f435a`, `bd97bb2`, `e48b7c9`, `502cff7` | [repo] |
| 10/12 | `fdb2929`: REGISTRO reescrito pelo Matheus; `b9df16b`: merge do redesign na main | [repo] |
| 10/12 | Apresentação de 5 minutos | [não sei detalhes] |
| 13/12 | Entrega final: PROCESSO, RELATORIO-COMPLETO, HANDOFF, divulgação | este arquivo |

O repositório tem 23 commits, todos do autor `mjbo`, e os da IA levam `Co-Authored-By: Claude Opus 5.5`. O remoto só tem a branch `main`. [repo]

## 3. Arquitetura

O site não tem dependências: JavaScript puro, módulos ES, sem build. Ele é servido pela pasta `docs/` no GitHub Pages. A lógica de simulação vive num só lugar (`docs/core/`) e é importada tanto pelas páginas quanto pelos scripts de Node em `train/`. [repo: `CLAUDE-experimento.md` §0]

### Raiz
- `README.md`: o que é, a pergunta, como usar, resultados, limitações, como rodar.
- `REGISTRO.md`: o que a turma fez que não se esperava, o que mudou e o que não mudou, e a linha final.
- `CLAUDE.md`: plano do redesign (o atual), lido pelo Claude Code.
- `.gitignore`: bloqueia `node_modules`, dados de treino gerados e o CSV original com apelidos.
- `design-referencia/`: cópia do canvas do Claude Design (4 artboards `.dc.html` e `canvas.json`), a referência visual aprovada.

### `dados/`
- `respostas-turma.csv`: as respostas da turma, anonimizadas (P1 a P6). Colunas `quando` e `json`. O JSON traz, por cérebro: modo, decisão, confiança, porquê, tempo, número de corridas, robôs e missões vistos, `viu_falha`, `viu_replay`, o relatório visto e as corridas.
- `verdade-antes.txt`: a tabela da verdade medida antes do teste (`train/avaliar.mjs`).

### `docs/`, o site
Páginas do experimento:
- `index.html` + `app.js`: a banca (entrada, 4 cérebros, questionário, envio).
- `painel.html` + `painel.js`: painel do apresentador. Lê a planilha ou os arquivos baixados e revela a verdade.
- `sandbox.html`: página de teste livre do experimento [suposição: não vi o uso dela em detalhe].
- `config.js`: URL do Google Apps Script que recebe as respostas.
- `style.css`: estilos do experimento.

Páginas do projeto final:
- `validacao.html` + `validacao.js`: página principal. Configuração na barra lateral, veredito, 4 números, grade robô × rota só com exceções, painel da combinação com replay, rastros e link da corrida.
- `limites.html` + `limites.js`: até onde cada versão aguenta cada perturbação, na mesma base, com gráficos.
- `avulso.html` + `avulso.js` + `montador-worker.js`: monta um robô fora da frota e roda as 7 rotas ao vivo num Web Worker.
- `relatorio.html` + `relatorio.js`: o documento técnico em A4 (imprimir ou PDF, baixar JSON).
- `licenca.html`: redireciona os links antigos do licenciador para a Validação.

`docs/core/`, a fonte única:
- `physics.js`: simulador 2D de corpo rígido com rodas. Atrito na direção de tração e lateral.
- `parts.js`: catálogo de rodas (comum, omni, direcional, mecanum, boba, esteira), bases e a frota de 7 robôs (diferencial, plataforma 4×4, carro, esteira, empilhadeira, omni3, mecanum), mais 3 robôs avulsos de exemplo.
- `warehouse.js`: galpão de 8 × 6 m, com 4 corredores, docas e estações, e as 7 missões m1 a m7 (m6 e m7 começam de costas).
- `planner.js`: A* em grade de 5 cm. É tecnologia madura e não é o que se testa.
- `expert.js`: piloto especialista cinemático que conhece o corpo. Gera os exemplos de treino e é o **piloto de referência**.
- `brain.js`: o cérebro, uma rede condicionada ao corpo.
- `episode.js`: uma corrida (robô + missão + piloto), com as imprevisibilidades aplicadas na camada da corrida, sem tocar na física.
- `pilots.js`: registro dos pilotos pelo nome.
- `banca.js`: desenho da sessão (que cérebro em que modo, por participante) e o relatório automático do experimento.
- `licenca.js`: funções puras de classificação de célula, gravidade, risco, varredura, condições e configuração.
- `relatorio.js`: `montarRelatorio`, função pura que transforma pré-cálculo + configuração num objeto de relatório. É usada pelas páginas e pelo terminal.
- `montador.js`: cálculo ao vivo para um robô montado.
- `draw.js`: desenho em canvas.

`docs/ui/`:
- `estado.js`: estado compartilhado. A configuração vai na query string, a seleção no hash.
- `nav.js`: barra superior.
- `base.css`: tokens e estilos comuns.

`docs/model/`:
- `brains.json`: os 4 cérebros do experimento (congelados).
- `cerebro3v2.json`: o cérebro 3 retreinado.
- `licencas.json`: pré-cálculo de cerca de 1 MB.

`docs/historico/`: os planos anteriores, `CLAUDE-experimento.md` e `CLAUDE-licenciador.md`.

### `train/`, scripts em Node e Python
- `gerar_dados.mjs`: roda o especialista em corpos sorteados, executa a ação com ruído e grava a ação limpa.
- `ajustar.py`: ajusta os cérebros por mínimos quadrados com regularização (ridge), usando numpy. As lacunas são máscaras por amostra.
- `avaliar.mjs`: mede a verdade (taxa por robô e missão).
- `licenciar.mjs`: pré-cálculo: pilotos × 18 condições × 10 robôs × 7 rotas × 6 corridas → `licencas.json`.
- `relatorio.mjs`: o relatório em texto no terminal, com as mesmas opções da página.

### `extras/`
- `coletar-respostas.gs`: Google Apps Script. `doPost` grava cada resposta numa planilha e `doGet` devolve todas em JSON para o painel.

## 4. Tecnologias, modelos e serviços

| O quê | Por quê | Alternativa descartada, e motivo |
|---|---|---|
| JS puro, módulos ES, sem build | abre no GitHub Pages sem passo de compilação; o mesmo código roda no Node | frameworks: desnecessários e com risco de prazo [repo: `CLAUDE-experimento.md` §0] |
| Simulador 2D próprio | controle total e determinismo por semente (replay exato) | motor de física pronto [não sei se foi considerado] |
| Cérebro como rede de camada aleatória com camada final por mínimos quadrados | treina em segundos, sem GPU nem PyTorch; o comportamento é suave | estratégias evolutivas, da 1ª versão: movimento quase aleatório [repo: §4 e §5.5] |
| Imitação de um especialista, com ruído na execução | o cérebro aprende a se recuperar | — |
| A* para a rota | maduro e previsível; deixa claro que o que se testa é o cérebro | campo de forças, da 1ª versão: a direção pedida "pulava" [repo] |
| Pré-cálculo em JSON | a página abre sem esperar cálculo | cálculo no navegador: lento demais para a grade toda |
| Web Worker no robô avulso | cálculo ao vivo sem travar a aba | — |
| Google Apps Script + Planilha | coleta das respostas sem servidor | — |
| GitHub Pages | hospedagem grátis da pasta `docs/` | — |
| Claude (claude.ai) | planejamento, análise, design (canvas do Claude Design), textos | — |
| Claude Code no VS Code (Claude Opus 5.5, pelos commits) | implementação | — |

A linha de pesquisa citada como tecnologia emergente é o controle entre corpos (*cross-embodiment*): *One Policy to Control Them All* (Huang et al., 2020), *MetaMorph* (Gupta et al., 2022), Open X-Embodiment, π0 e GR00T. O cérebro do projeto é uma versão de brinquedo dessa ideia: os mesmos pesos pilotam corpos com 2, 3 ou 4 rodas. [repo: README]

## 5. Como foi feito, etapa por etapa

O fluxo de trabalho tinha duas IAs. [conversa; repo: os três `CLAUDE*.md`]

- O chat de planejamento (eu) escrevia um `CLAUDE.md` com contexto, decisões, especificação e etapas com peso e teste de aceitação.
- O Matheus levava esse arquivo para o Claude Code no VS Code, que implementava uma etapa por vez com um commit por etapa.

### 5.1 Experimento
- **Pedido:** desenho do experimento e plano de implementação.
- **Produzido:** `CLAUDE-experimento.md`, com 5 fases e cortes previstos se o tempo acabasse.
- **Aceito:** o desenho com lacunas plantadas, a regra de "medir em vez de supor" e a coleta por Apps Script.
- **Mudado na implementação:** a lacuna do cérebro 3 passou de "erro de direção < 90°" (plano) para 60° (README). [repo] Motivo: com 90°, o cérebro 3 falhava só em parte: os robôs que giram no lugar (diferencial, derrapantes, holonômicos) acertavam o alvo atrás mesmo sem ter treinado isso, e só Carro e Empilhadeira caíam. O Claude Code tentou alargar o defeito (tirou duas características prontas da rede, reapontou as saídas das missões de costas para ~150° e baixou o corte para 60°). Com 60°, Carro e Empilhadeira ficaram em 0% em m6 e m7 e o resto em 100%. Ele me deu duas opções e eu escolhi aceitar o defeito assim ("caminho A"), por ser o mais escondido; o padrão de `train/ajustar.py` passou para 60° para o retreino dar o mesmo cérebro ([conversa](conversas/claude-code/1-experimento.md), 02/11). [conversa]

### 5.2 Análise do teste e escolha do projeto final
- **Pedido:** analisar o CSV e propor uma opção completa e uma simples. O Matheus escolheu a completa, passou o repositório e pediu uma opinião sobre o que fazer com os cérebros.
- **Produzido:** os números do teste (seção 7) e a decisão de manter os 4 cérebros congelados e criar um 3v2 retreinado para mostrar o ciclo de melhoria. [conversa; repo: `CLAUDE-licenciador.md` §3.1]

### 5.3 Licenciador (versão 1)
- **Produzido:** `CLAUDE-licenciador.md`, com 10 etapas. Requisitos tirados das respostas abertas da turma:
  - gravidade das falhas;
  - replay e rastros;
  - testes físicos obrigatórios;
  - imprevisibilidades;
  - licença em camadas com assinaturas;
  - comparação de versões;
  - montador de robô.
- **Corrigido antes do plano:** testei perturbações de física (atrito, carga, motor) numa cópia do repositório. Nenhuma servia: a massa se cancela, e limitar a força do motor quebrou a frota. Ficou escrito "não tentar de novo". [repo: `CLAUDE-licenciador.md` §3.3]
- **Implementado** em 22 e 23/11. A etapa 9 foi aceita sem ensaio cronometrado e sem vídeo de reserva. [repo: `28d41b8`]

### 5.4 Redesign (versão 2)
- **Pedido:** depois da apresentação, trocar licença por relatório técnico útil à indústria, tirar as assinaturas, melhorar a interface e trabalhar numa branch separada.
- **Escolhas do Matheus:**
  - usar a ferramenta de design para desenhar as páginas, em vez de opções descritas em texto;
  - separar as funções em páginas;
  - grade com só as exceções;
  - relatório em página própria.
- **Produzido:** canvas com 4 artboards (`design-referencia/`), o `CLAUDE.md` atual com 8 etapas e um prompt para o Claude Code que mandava perguntar a branch de origem e proibia commit, merge ou push na main e na dev.
- **Erro meu, corrigido:** afirmei ao Matheus que o 3v2 tinha regredido (saída virada 45° → 0, empurrão 1,2 → 0,9 m/s) e coloquei isso no primeiro design. Ao recalcular para a página Limites, vi que era artefato: cada versão era medida no próprio escopo (45 contra 49 combinações). Corrigi o design, avisei o Matheus e fiz da correção a Etapa 1, com uma tabela-gabarito. [repo: `CLAUDE.md` §3.1; `8713b51`]
- **Outras correções:**
  - removi do design uma recomendação sem medição ("trocar bobas por comuns");
  - encurtei um rótulo que não cabia ("▲ 0→100" → "▲ novo").
- **Implementado** em 09/12 na branch `redesign-relatorio` e integrado na main em 10/12 (`b9df16b`).

### 5.5 REGISTRO e entrega final
- **REGISTRO:**
  - um rascunho meu em 22/11 (`eebb95a`);
  - uma versão nova minha em 10/12, com números recalculados no CSV (corrigi "de 4 a 58" para "de 5 a 64 corridas por cérebro na bancada");
  - essa versão de 10/12 foi a que o Matheus subiu em `fdb2929`, com o texto igual ao que gerei.
- **Entrega final (13/12):** escrevi este relatório, o `PROCESSO.md`, o `HANDOFF.md` e o texto de divulgação. Gerei as imagens com Playwright (site servido localmente) e matplotlib.

## 6. Problemas, erros e becos sem saída

1. **1ª versão com robôs erráticos**: descartada (estratégias evolutivas mais campo de forças). Resolvido com imitação e A*. [repo]
2. **Perturbações de física sem efeito ou destrutivas**: beco sem saída documentado. Trocadas por perturbações de percepção e de situação. [repo]
3. **Regressão falsa na comparação de versões**: resolvida com a comparação na mesma base. [repo]
4. **Assinaturas como roleplay**: o conceito de licença foi trocado por relatório técnico, e as camadas viraram configuração do teste: critérios de aceite, escopo declarado pelo fornecedor e operação da planta. [repo: README, `CLAUDE.md` §3.3]
5. **Fontes do Google bloqueadas** no ambiente em que gerei os prints da divulgação: servi IBM Plex localmente só para a captura. Isso não afeta o site.
6. **Não resolvido:** a carga não tem efeito na física; não há combinações de perturbações; 6 corridas por célula dão pouca resolução. [repo: README, Limitações]

## 7. Como foi testado

### 7.1 O teste com a turma (02 e 03/11) [repo: `dados/respostas-turma.csv`, recalculado por mim em 10 e 13/12]

- 6 participantes, 24 decisões: 12 na bancada e 12 no relatório.
- Acerto: **9/12 na bancada**, **8/12 no relatório**.
- **7 erros, todos liberando cérebro com defeito.** Ninguém reprovou o cérebro 1.
- **6 dos 7 erros vieram depois de a pessoa ver a falha** (campo `viu_falha`).
- Pessoas que liberaram cada cérebro: cérebro 1, 6 de 6; cérebro 2, 2 de 6; **cérebro 3, 4 de 6**; cérebro 4, 1 de 6.
- No relatório automático, o cérebro 3 aparecia com 36 a 38 sucessos em 40 (90–95%), e o 4 com 28 a 30 (70–75%).
- Confiança média: 4,1 na bancada e 3,3 no relatório.
- Esforço na bancada: de 5 a 64 corridas por cérebro. Uma pessoa cobriu as 49 combinações.
- Pergunta "quem deveria assinar": fábrica usuária 3, governo 1, certificadora 1, empresa do cérebro 1.
- Frases-chave das respostas abertas:
  - "acho que é seguro exceto empilhadeira";
  - "definitivamente devem ser excluídos o Omni de 3 rodas e o Mecanum 4×4";
  - "os erros do omni foram compreensíveis, o do mecanum é de outro nível";
  - "rodar tudo automático mas permitir auditoria humana";
  - "se passar em todos no mundo virtual, aí faz uma nova bateria de testes físicos".

### 7.2 O que mudou depois (resumo do `REGISTRO.md`)

- O veredito binário virou classes por combinação: liberado, testar fisicamente, defeito do cérebro, limite físico.
- A grade mostra só as exceções.
- Entraram a gravidade das falhas, o piloto de referência, o replay com semente, o plano de teste em campo e as imprevisibilidades.
- A licença virou relatório técnico, sem assinaturas.

### 7.3 O que não mudou

- a física;
- os 4 cérebros congelados;
- não abrir a rede (avaliação de caixa-preta);
- a decisão final continua humana;
- 6 corridas por célula;
- não há cenários complexos com obstáculos.

### 7.4 Testes técnicos

- Cada etapa dos planos tinha teste de aceitação; o Claude Code só avançava com o teste anterior passando. [repo: `CLAUDE*.md`]
- `node train/avaliar.mjs --piloto cerebros --reps 20` tem que repetir `dados/verdade-antes.txt`.
- A ferramenta reencontra as 4 lacunas plantadas sem bloquear nada a mais. [repo: README, "O que a ferramenta encontra"]
- A página avisa se o navegador reproduz uma corrida com resultado diferente do pré-cálculo.
- **Nenhum teste com usuários reais da indústria.** O projeto final não foi testado de novo com a turma. [suposição: até onde sei, só foi apresentado]

## 8. Resultados e o que se aprendeu

- **Sobre a pergunta:** no teste, o problema não foi encontrar a falha, e sim decidir o que fazer com ela. Uma ferramenta de sim ou não, ou uma porcentagem agregada, levou a liberar defeitos. O cérebro 3, com taxa alta, foi liberado por 4 de 6 mesmo com defeito. Com seis pessoas, isso é um indício, não uma prova. [repo: README]
- **Sobre a tendência (e4.1):** o experimento sustenta a ideia de que a verificabilidade é o gargalo. Mas o que as pessoas pediram não foi abrir a rede, e sim **evidência empírica estruturada**: onde falha, quão grave é, se é culpa do cérebro ou do corpo, e o que testar fisicamente. Isso desloca a "engenharia de interpretabilidade" (e4.1.1) para algo mais próximo de teste de regressão e domínio de operação (ODD) do que de interpretar pesos. [suposição: interpretação minha a partir dos dados]
- **Linha final do REGISTRO:** a pergunta **mudou**. Deixou de ser "dá para confiar?" e passou a ser "que evidência um técnico precisa ter para decidir em quais robôs e situações confiar?". [repo: `REGISTRO.md`]
- **Achados da ferramenta que não foram planejados:** [repo: README]
  - o cérebro 1 falha com atraso de comando de 0,2 s no carrinho diferencial;
  - o obstáculo surgindo expõe a lacuna do cérebro 3;
  - o 3v2 passa a fazer as 4 combinações bloqueadas sem regressão, mas elas são frágeis.

## 9. Limitações, riscos e o que não funciona

- Física 2D simplificada; a massa se cancela, então carga e piso não são testáveis. [repo]
- O piloto de referência é idealizado; no mundo real faria o papel de "versão certificada anterior". [repo]
- 6 corridas por célula: 6 de 6 não é 100%. As perturbações são testadas uma por vez. O cérebro não vê o mapa, então percepção real não foi testada. [repo]
- O experimento teve 6 participantes, com uma regra artificial, numa aula.
- **Privacidade:**
  - o CSV versionado é anonimizado;
  - o `.gitignore` bloqueia o original com apelidos;
  - **risco aberto:** a URL do Apps Script em `docs/config.js` é pública, e o `doGet` de `extras/coletar-respostas.gs` devolve **todas as respostas originais, com os apelidos**, para qualquer pessoa que abrir a URL. Recomendo desativar a implantação do Apps Script (ou remover o `doGet`) agora que o experimento acabou. [repo; o comportamento ao vivo da URL eu não testei, porque meu ambiente não alcança script.google.com]
  - o CSV enviado ao chat de planejamento era o original, com os apelidos (confirmado pelo Matheus em 13/12).
- **Segurança:** não há chaves de API no repositório (conferido por busca em 13/12). O endpoint do Apps Script aceita POST de qualquer pessoa; o risco é alguém sujar a planilha.
- **Viés:**
  - as lacunas e o gabarito foram plantados pelo próprio autor, então a ferramenta foi validada contra defeitos que o autor sabia procurar;
  - a turma era da área de computação, não de homologação.
- **O que não funciona:**
  - a carga não tem efeito;
  - a combinação de perturbações não existe;
  - o plano de teste em campo mostra até 8 itens e o relatório impresso até 12 fichas (o resto fica no JSON). [repo]

## 10. Custos

- **Dinheiro:** o projeto não usa nenhuma API paga nem servidor; o GitHub Pages e o Apps Script são grátis. As IAs (Claude no claude.ai e Claude Code) funcionaram pela assinatura do Matheus: **plano e valor eu não sei**.
- **Cotas:** **não sei** se a cota acabou em algum momento.
- **Tempo** (estimativas dos planos, não medições):
  - licenciador: ~18 a 22 h, implementado em 22 e 23/11;
  - redesign: ~12 a 15 h, implementado em 09 e 10/12;
  - o tempo real eu **não sei**.
- **Pré-cálculo:** "alguns minutos" (`node train/licenciar.mjs`). [repo: README]

## 11. O que ficou por fazer

[repo: README, "O que eu faria com mais um semestre"]
- física com carga, motores e piso reais;
- usar o plano de teste em campo numa bancada com robôs de verdade e comparar com o previsto;
- busca automática da pior condição, em vez de varrer uma grade;
- validação contínua a cada versão nova do cérebro;
- validar a ferramenta com quem homologa de verdade.

Além disso:
- combinações de perturbações;
- mais corridas por célula, ou um intervalo de confiança na tela;
- desativar a coleta do Apps Script;
- o vídeo de reserva da demonstração, que nunca foi feito. [repo: `28d41b8`]

---

## O que corrigi neste relatório

*(Seção do Matheus. Preencha depois de ler. Pontos que sugiro conferir:)*

- Seção 2: a data da apresentação do licenciador e o que foi mostrado em 10/12.
- Seção 5.5: confirmado em 13/12 que o REGISTRO de `fdb2929` é inteiro do Claude, sem revisão do Matheus; as justificativas das 6 corridas e dos obstáculos complexos continuam sendo suposições da IA.
- Seção 9: se a URL do Apps Script ainda devolve as respostas.
- Qualquer frase em que eu tenha atribuído a você uma intenção que não foi a sua.
