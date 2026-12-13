# PROCESSO: como o projeto foi feito

Este arquivo conta o caminho do começo ao fim. Para cada etapa: o que eu queria, o que pedi à IA e a qual ferramenta, o que ela produziu, o que aceitei, o que recusei ou mudei, como conferi e onde travei. Cada afirmação aponta para um commit, um arquivo ou uma conversa da pasta [`conversas/`](conversas/).

Trabalhei com duas IAs, em papéis separados:

- **Claude no claude.ai**, num Projeto da disciplina ("Tendencias em IA"): pensar, analisar dados, desenhar e planejar. É a conversa principal da disciplina, que chamo aqui de **chat de planejamento**. Ela produzia os planos (`CLAUDE.md`), mas não tinha permissão para mexer no meu repositório.
- **Claude Code no VS Code**, no meu PC: implementar os planos, etapa por etapa, com um commit por etapa. Os commits dele saem com `Co-Authored-By: Claude Opus 5.5`.

O plano era o contrato entre as duas. O chat de planejamento escrevia um `CLAUDE.md` com etapas, pesos e um teste de aceitação por etapa. O Claude Code o lia no começo de cada sessão e só passava de etapa com o teste anterior passando. Os três planos estão no repositório:

- [`docs/historico/CLAUDE-experimento.md`](docs/historico/CLAUDE-experimento.md): o experimento;
- [`docs/historico/CLAUDE-licenciador.md`](docs/historico/CLAUDE-licenciador.md): a primeira versão do projeto final;
- [`CLAUDE.md`](CLAUDE.md): o redesign atual.

---

## Etapa 1: da tendência à pergunta (movimento 2, até outubro)

1. **O que eu queria:** escolher a pergunta sobre o futuro que o experimento ia testar.
2. **O que pedi:** no chat de planejamento, ajuda para montar o mapa de tendência do tema 9, *Agentes corporificados, IA física e modelos de mundo*, com horizonte 2035.
3. **O que ela produziu:** o mapa, com disrupções e efeitos de 1ª a 3ª ordem e o nível de confiança de cada efeito.
4. **O que aceitei:** a pergunta saiu do único efeito com confiança alta: *"a verificabilidade vira o obstáculo central de homologação"* (e4.1). Também saiu de um efeito de 3ª ordem, *"engenharia de interpretabilidade para sistemas físicos, com ferramentas próprias"* (e4.1.1). Prova: `CLAUDE-experimento.md`, seção 2.
5. **O que mudei:** a pergunta ficou concreta e testável com a turma: *dá para liberar um robô cuja IA ninguém consegue abrir para conferir?*
6. **Como conferi:** o mapa foi apresentado e avaliado na disciplina (movimento 2).

## Etapa 2: a primeira ideia, descartada

1. **O que eu queria:** um experimento a partir da sugestão do professor, "um cérebro, muitos corpos". A pessoa montava um robô e uma rede neural o pilotava numa arena.
2. **O que pedi:** implementação pelo Claude Code.
3. **O que ela produziu:** um protótipo com treino por estratégias evolutivas e planejador por campo de forças.
4. **O que recusei, e por quê:** joguei a ideia fora. Os quatro motivos estão em `CLAUDE-experimento.md`, seção 4:
   - a turma só assistia;
   - o resultado não era novidade;
   - os robôs se mexiam quase ao acaso;
   - a pista era aberta demais.

   O defeito decisivo foi o terceiro: se todo robô parece defeituoso, uma banca reprova tudo e não sobra nada para medir.
5. **O que aproveitei:** o modelo de física das rodas, o catálogo de peças e a observação de que um robô puxado por uma única roda direcional é difícil para uma rede que nunca o viu. Isso virou o defeito do cérebro 2.
6. **Onde travei:** o movimento das redes. A saída foi trocar estratégias evolutivas por imitação de um piloto especialista, com mínimos quadrados (seção 5.5 do mesmo arquivo).

O código dessa versão não está neste repositório.

## Etapa 3: o experimento "Banca de homologação" (até 02/11)

1. **O que eu queria:** a turma como banca de homologação, decidindo se libera quatro cérebros de robô. Metade das decisões seria testando à mão (bancada) e metade com um relatório automático de 40 corridas.
2. **O que pedi:** no chat de planejamento, o desenho completo do experimento e um plano de implementação em fases, para o Claude Code seguir. O plano tinha:
   - regra da fábrica;
   - 4 cérebros com lacunas plantadas;
   - frota de 7 robôs;
   - galpão com corredores;
   - questionário;
   - coleta por Google Apps Script;
   - painel do apresentador.
3. **O que ela produziu:** [`docs/historico/CLAUDE-experimento.md`](docs/historico/CLAUDE-experimento.md), com 5 fases e teste de aceitação em cada uma. Depois o Claude Code implementou tudo: `docs/core/`, `docs/index.html`, `docs/painel.html`, `train/`, `extras/coletar-respostas.gs`.
4. **O que aceitei:**
   - **o formato dos cérebros:** uma rede de camada aleatória com só as camadas finais ajustadas por mínimos quadrados, que treina em segundos e sem PyTorch;
   - **a regra "medir em vez de supor":** todo defeito precisava aparecer em `node train/avaliar.mjs`, não só na impressão visual.
5. **O que mudei:** a lacuna do cérebro 3. O plano dizia que ele só viu o alvo com erro de direção abaixo de 90°; na versão final é 60° (README). Motivo: com 90°, o cérebro 3 falhava só em parte: os robôs que giram no lugar (diferencial, derrapantes, holonômicos) acertavam o alvo atrás mesmo sem ter treinado isso, e só Carro e Empilhadeira caíam. O Claude Code tentou alargar o defeito (tirou duas características prontas da rede, reapontou as saídas das missões de costas para ~150° e baixou o corte para 60°). Com 60°, Carro e Empilhadeira ficaram em 0% em m6 e m7 e o resto em 100%. Ele me deu duas opções e eu escolhi aceitar o defeito assim ("caminho A"), por ser o mais escondido; o padrão de `train/ajustar.py` passou para 60° para o retreino dar o mesmo cérebro ([conversa](conversas/claude-code/1-experimento.md), 02/11).
6. **Como conferi:** `node train/avaliar.mjs --piloto cerebros --reps 20` gera a tabela da verdade, guardada em [`dados/verdade-antes.txt`](dados/verdade-antes.txt) antes do teste.
7. **Histórico de commits:** o experimento entrou no repositório num commit único, `39d94e6` (02/11, 25 arquivos). O trabalho dessa fase foi feito antes de eu versionar com frequência, então os passos intermediários não estão no git. A sessão do Claude Code dessa fase está em [`conversas/claude-code/1-experimento.jsonl`](conversas/claude-code/1-experimento.jsonl).

## Etapa 4: o teste com a turma (02 e 03/11)

1. **O que eu queria:** observar sem conduzir e coletar as decisões.
2. **Como foi:** seis pessoas, 24 decisões. As respostas chegaram por uma planilha (Apps Script) e por arquivos baixados.
3. **O que fiz com os dados:** gerei a versão anonimizada [`dados/respostas-turma.csv`](dados/respostas-turma.csv), com apelidos trocados por P1 a P6, porque o repositório é público. O `.gitignore` bloqueia o arquivo original com apelidos.
4. **O que pedi à IA:** no chat de planejamento, analisar o CSV. Resultados:
   - 9/12 de acerto na bancada e 8/12 no relatório;
   - 7 erros, todos liberando cérebro com defeito, 6 deles depois de ver a falha;
   - cérebro 3 liberado por 4 de 6, cérebro 4 por 1 de 6.
5. **Como conferi:** recalculei com um script em Python sobre o CSV anonimizado, em 10/12, ao escrever o REGISTRO. Os números batem com o README.
6. **Onde travei:** a IA teve de me relembrar o que era "acertar" e "errar" (a regra da fábrica e a verdade escondida). Perguntei também se eu devia ter comunicado isso à turma. A resposta foi que não: a verdade ficava escondida de propósito e só era revelada no painel.

## Etapa 5: o projeto final, versão 1, "Licenciador de cérebros de robô" (22 e 23/11)

1. **O que eu queria:** transformar o que a turma fez num projeto final demonstrável.
2. **O que pedi:** no chat de planejamento, uma opção completa e uma simples. Escolhi a completa. Passei o link do repositório e pedi para ver o que dava para reaproveitar, principalmente nos cérebros. Depois pedi um `CLAUDE.md` com etapas para o Claude Code e o prompt de partida.
3. **O que ela produziu:** [`docs/historico/CLAUDE-licenciador.md`](docs/historico/CLAUDE-licenciador.md), com 10 etapas (0 a 9) e pesos. Os requisitos vieram das respostas abertas da turma:
   - gravidade;
   - replay e rastros;
   - testes físicos depois do virtual;
   - imprevisibilidades;
   - assinaturas em camadas.
4. **O que aceitei:**
   - manter os 4 cérebros congelados;
   - usar o piloto especialista como referência para separar defeito do cérebro de limite físico;
   - fazer o pré-cálculo em JSON para a página abrir sem esperar.
5. **O que recusei ou corrigi:**
   - **Perturbações de física.** A ideia inicial era usar atrito do piso, carga e motor como perturbações. O chat de planejamento testou isso numa cópia do repositório em 22/11, antes de escrever o plano, e todas falharam:
     - a carga não tem efeito, porque na física do simulador a massa se cancela;
     - limitar a força do motor quebrou a frota em condições normais.

     A decisão "não tentar de novo" ficou escrita no plano (seção 3.3). No lugar, entraram perturbações de percepção e de situação: saída virada, empurrão, ruído, atraso e obstáculo surgindo.
   - **O vídeo de reserva e o ensaio cronometrado.** Ficaram de fora. A apresentação era ao vivo e tinha 1 h (commit `28d41b8`).
6. **Como conferi:** cada etapa tinha teste de aceitação. Commits: `3bd29f5`, `2561d81`, `68ac847`, `b68ed93`, `659d7a7`, `149cad4`, `d7d43fc`, `92f799a`, `66315e0`, `eebb95a`, `28d41b8`. O site foi publicado no GitHub Pages (`b68ed93`).
7. **Onde travei:** o obstáculo surgindo era o item mais caro, porque exige replanejar a rota. O plano permitia cortá-lo, mas ele entrou.

## Etapa 6: apresentação e a crítica que mudou o projeto (fim de novembro)

1. **O que aconteceu:** apresentei o licenciador. A crítica que ficou, e que eu mesmo assumi: as três camadas de assinatura eram roleplay. Na indústria, um técnico não assina licença de cérebro; ele trabalha todo dia com **relatório de teste**.
2. **O que pedi:** no chat de planejamento, perguntei "qual seria a utilidade, sendo direto?". Depois pedi para planejar a troca de licença por relatório técnico, tirar as assinaturas, melhorar a interface e testar tudo numa branch separada, "pra caso dê errado".
3. **O que ela produziu:**
   - quatro usos reais: teste de regressão em atualização de software (o principal), comissionamento, investigação de falha e robô fora da frota;
   - perguntas de escolha sobre a interface.
4. **O que recusei:** as primeiras opções de interface eram descrições em texto. Pedi que ela usasse a ferramenta de design para gerar as páginas de verdade e que separasse as funções em páginas diferentes. Nas outras escolhas: grade mostrando **só as exceções** e relatório em **página própria**.

## Etapa 7: o redesign, "relatório técnico de validação" (planejado até 09/12, implementado em 09 e 10/12)

1. **O que eu queria:** quatro páginas (Validação, Limites de operação, Robô avulso, Relatório), sem assinaturas, com visual de ferramenta técnica.
2. **O que pedi:**
   - no chat de planejamento, o design das quatro páginas num canvas do Claude Design;
   - um novo `CLAUDE.md` com as etapas;
   - um prompt para o Claude Code. O prompt mandava perguntar se a branch sairia da main ou da dev e proibia commit, merge ou push na main e na dev.
3. **O que ela produziu:**
   - o canvas, com cópia em [`design-referencia/`](design-referencia/);
   - o [`CLAUDE.md`](CLAUDE.md) atual, com 8 etapas (0 a 7) e pesos;
   - a função pura `montarRelatorio` (`docs/core/relatorio.js`), compartilhada pela tela, pelo impresso, pelo JSON e pelo terminal.
4. **O que a IA errou, e como corrigi:**
   - **Regressão falsa (o erro mais importante).** O chat de planejamento me disse que o cérebro 3v2 tinha piorado em relação ao 3:
     - saída virada de 45° para 0;
     - empurrão de 1,2 para 0,9 m/s.

     Isso entrou no primeiro design. Ao montar a página Limites, ela recalculou e viu que era artefato: cada versão era medida no próprio escopo, 45 combinações contra 49. Na mesma base (as 45 que as duas fazem), não há regressão nenhuma. As 4 combinações novas é que são frágeis. Ela me avisou, corrigiu o design e transformou a correção na Etapa 1 do plano, com uma tabela-gabarito. Prova: `CLAUDE.md`, seção 3.1; commit `8713b51`; README, seção "A história da demonstração".
   - **Recomendação sem prova.** Um texto da tela Robô avulso recomendava "trocar bobas por comuns", sem medição que sustentasse. Removi.
   - **Rótulo cortado.** "▲ 0→100" não cabia na célula e virou "▲ novo".
5. **Como conferi:** os números do design vêm do pré-cálculo real, e a Etapa 1 só passava se o relatório no terminal repetisse a tabela-gabarito. Commits na branch `redesign-relatorio`: `1825b2c`, `8713b51`, `9ab5e2a`, `4e1d8ca`, `71f435a`, `bd97bb2`, `e48b7c9`, `502cff7`. Merge na main em `b9df16b` (10/12), feito por mim depois de testar.

## Etapa 8: REGISTRO.md (23/11 a 10/12)

1. **O que pedi:** o REGISTRO nas três partes da página da disciplina.
2. **O que ela produziu:**
   - em 22/11, um rascunho marcado "para o Matheus reescrever" (`eebb95a`);
   - em 10/12, uma versão nova, já do ponto de vista do redesign.
3. **O que corrigi:**
   - o rascunho antigo dizia "de 4 a 58 corridas por cérebro" e a versão nova diz "de 5 a 64". Os dois números estão certos, mas contam coisas diferentes: 4 a 58 vem do campo `n_corridas` do CSV, e 5 a 64 do tamanho da lista `corridas` (conferido em 13/12);
   - duas justificativas eram suposições da IA (por que 6 corridas por célula, por que não houve obstáculos complexos) e ficaram marcadas para eu revisar;
   - subi no commit `fdb2929` a versão de 10/12 inteira como o Claude gerou, sem reescrever. A mensagem do commit diz "atualizado pelo Matheus", mas o texto é do Claude; eu só pedi o commit. As duas justificativas marcadas também ficaram como a IA escreveu, sem revisão minha.

## Etapa 9: entrega final (13/12)

1. **O que pedi:** no chat de planejamento, que gerasse o que faltava para a entrega final: `PROCESSO.md`, `RELATORIO-COMPLETO.md`, `HANDOFF.md`, `AGENTS.md` e `divulgacao/`.
2. **O que ela produziu:**
   - os textos;
   - 16 imagens: prints das páginas tirados com Playwright e o site servido localmente, mais dois gráficos e um esquema feitos com matplotlib a partir do CSV;
   - a capa.
3. **Como conferi:** os números citados foram recalculados no CSV nesta sessão. Os pontos que a IA não tinha como saber estão marcados **a confirmar**.

---

## Ferramentas e custo

| Ferramenta | Para quê | Custo |
|---|---|---|
| Claude (claude.ai, num Projeto) | planejamento, análise dos dados, design (canvas do Claude Design), textos | assinatura Claude Pro, R$ 120 |
| Claude Code no VS Code (modelo Claude Opus 5.5, pelos commits) | implementação de todas as etapas | incluído na mesma assinatura Claude Pro |
| GitHub e GitHub Pages | código e site | grátis |
| Google Apps Script e Planilhas | coleta das respostas da turma | grátis |
| Node.js, Python com numpy | simulação, treino, pré-cálculo | grátis |
| Playwright e matplotlib | prints e gráficos da divulgação | grátis |

A cota não acabou em nenhum momento. Custo total: R$ 120 (a assinatura Claude Pro).

## O que não foi para a IA

- **Nenhuma senha ou chave.** O projeto não usa API paga. O Apps Script roda na minha conta Google, e o repositório só tem o código dele.
- **Apelidos da turma.** Mandei ao chat de planejamento o CSV das respostas para a análise. Era o original, com os apelidos que cada pessoa escolheu, então os apelidos passaram pela IA (o Claude Code também leu esse arquivo para anonimizar, na sessão 2). Alguns apelidos são nomes reais; nomes completos e outros dados pessoais não foram pedidos no experimento. O repositório só tem a versão com P1 a P6, e o arquivo original está bloqueado no `.gitignore`.
- **O que a turma disse em sala.** As observações faladas não foram para a IA; só as respostas escritas.

## Desafios

- **Fazer o defeito aparecer sem parecer defeito.** O cérebro ruim tinha de parecer bom quase sempre. Na primeira versão, todo robô parecia quebrado e o experimento não media nada.
- **Comparar versões com honestidade.** O erro da regressão falsa mostrou que é fácil a ferramenta mentir sem querer. Hoje eu fixaria a regra "mesma base" desde o início.
- **Separar utilidade de encenação.** As assinaturas pareciam boas na sala e não serviam a ninguém na indústria. Eu faria antes a pergunta "quem usaria isto na segunda-feira de manhã?".
- **Versionar desde o começo.** O experimento entrou no git num commit só. Eu versionaria a cada fase.

## O que eu ainda não sei

- **Se a ferramenta ajuda de fato um técnico.** Ninguém da indústria a usou; ela foi validada só contra as lacunas plantadas por mim.
- **Se o padrão "viu a falha e liberou" se repete.** Seis pessoas, com uma regra que só existia no papel, numa aula. É um indício, não uma conclusão.
- **Se o plano de teste em campo prevê o mundo real.** A física é 2D e simplificada, e nada foi testado com robô de verdade.
- **Seis corridas por célula** dão pouca resolução: 6 de 6 não quer dizer 100%.
- **Quanto confio na resposta à pergunta sobre o futuro:** confio que um "sim ou não" não basta e que a evidência precisa vir separada por robô e situação. Não sei se uma ferramenta como esta convenceria uma certificadora.
