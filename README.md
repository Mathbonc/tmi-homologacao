# Validação de cérebros de robô

**Abrir a ferramenta:** https://mathbonc.github.io/tmi-homologacao/validacao.html

**O experimento que originou o projeto:** https://mathbonc.github.io/tmi-homologacao/

Projeto final de CIN0055 Tendências em Mídia e Interação (CIn/UFPE, 2026.2).

## O que é

Uma ferramenta de validação para robôs pilotados por redes neurais. Você escolhe um "cérebro"
(uma rede que pilota qualquer robô da frota de um galpão), diz o que a planta usa e o que se exige
dele, e recebe um **relatório de validação**, gerado a partir de milhares de corridas simuladas e
com a evidência por trás de cada linha.

A pergunta que ela responde é a de um técnico: *em que situações posso pôr este robô para
trabalhar, e o que ainda preciso testar em campo antes?* O relatório traz:

1. **Um veredito com limites:** apto, apto com ressalva ou não apto, para quais robôs e rotas, e
   até que nível de perturbação (saída virada, empurrão, ruído de sensor, atraso de comando,
   obstáculo que surge no caminho). Em carro autônomo, a ideia equivalente se chama ODD, o domínio
   de projeto operacional.
2. **Fichas de falha reproduzíveis:** cada falha sai com combinação, condição, sementes e um link
   para o replay, e com a causa provável: *defeito do cérebro* quando o piloto de referência
   consegue, *limite físico* quando nem ele consegue.
3. **Um plano de teste em campo:** só os casos na fronteira, com procedimento, critério de aceite e
   campo em branco para o resultado real. O relatório não substitui o teste físico: decide onde
   gastá-lo.

## Para que serve: quatro situações

1. **Atualização de software (o caso principal).** O fornecedor manda uma versão nova do cérebro.
   A ferramenta roda a nova e a instalada nas mesmas situações e diz o que mudou antes de instalar
   no chão de fábrica. É teste de regressão.
2. **Comissionamento.** Antes de liberar o robô numa planta, gera o plano de teste em campo (SAT):
   só os casos na fronteira, com procedimento, critério e campo para o resultado.
3. **Investigação de falha.** Cada falha sai com combinação, condição e semente: dá para
   reproduzir, como um relatório de bug que o fornecedor consegue repetir.
4. **Robô fora da frota.** Montar um robô novo e ver se o cérebro o pilota, separando defeito do
   cérebro de corpo que ninguém consegue pilotar.

## A pergunta

O experimento perguntava: quando robôs forem pilotados por redes neurais que ninguém consegue
abrir, uma ferramenta de testes automáticos ajuda as pessoas a decidir se liberam o robô, ou só dá
a elas uma confiança que não deveriam ter?

Ela vem do mapa de tendência *Agentes corporificados, IA física e modelos de mundo* (horizonte
2035). O efeito de confiança alta do mapa é "a verificabilidade vira o obstáculo central de
homologação", e o mapa prevê que surge uma engenharia de interpretabilidade para sistemas físicos,
com ferramentas próprias e papel formal na certificação. Este projeto é uma dessas ferramentas,
desenhada a partir do que a turma fez no experimento.

## O que o experimento mostrou

Seis pessoas avaliaram quatro cérebros cada uma (24 decisões), metade testando na mão e metade com
um relatório automático de 40 corridas. A regra da fábrica era: só libera se pilotar todos os
robôs, em todas as missões.

| | Resultado |
|---|---|
| Acerto testando na mão | 9 de 12 |
| Acerto com o relatório automático | 8 de 12 |
| Erros | 7, **todos** liberando cérebro com defeito; ninguém reprovou o cérebro bom |
| Erros cometidos **depois de ver a falha** | **6 de 7** |

As justificativas explicam o padrão: *"acho que é seguro exceto empilhadeira"*, *"definitivamente
devem ser excluídos o Omni de 3 rodas e o Mecanum 4×4"*. O problema não era achar a falha. As
pessoas queriam **liberar com restrições**, e o site só aceitava sim ou não. Com seis pessoas, isso
é o que apareceu, não o que ficou provado.

O que a turma pediu nas respostas abertas virou requisito do projeto: gravidade (*"o do mecanum é
de outro nível"*), ver qualquer caso e vários rastros de uma vez, testes físicos depois do virtual,
comparar robôs na mesma missão e adicionar imprevisibilidades. A turma também pediu assinatura em
camadas (certificadora, empresa, fábrica). A primeira versão do projeto fez isso ao pé da letra,
como uma "licença" com três assinaturas; na apresentação ficou claro que um técnico não assina
licença de cérebro, mas lida todo dia com relatório de teste. As camadas viraram a **configuração
do teste** (critérios de aceite, escopo declarado pelo fornecedor, operação da planta), e a licença
virou relatório. O registro completo do que mudou e por quê está em [REGISTRO.md](REGISTRO.md).

## A tecnologia emergente, e por que não dá com tecnologia madura

O que se valida é uma **política de controle aprendida e condicionada ao corpo**: a mesma rede
recebe a descrição das rodas de qualquer robô e devolve o comando de cada roda (linha de pesquisa
*cross-embodiment*: *One Policy to Control Them All*, *MetaMorph*, Open X-Embodiment, π0, GR00T).

Na pilha madura, com controle escrito à mão para cada robô, a homologação é feita módulo por
módulo, e cada falha tem um módulo responsável. Uma rede que não se decompõe não deixa fazer isso:
só resta mapear empiricamente onde ela é confiável, e é isso que a ferramenta faz. O planejador de
rota (A*) e o piloto especialista são tecnologia madura e aqui servem de instrumento, não de objeto.

## Como usar

Abra o link num notebook (o mínimo é 1366 × 768; no celular a barra lateral empilha). São quatro
páginas, com a mesma barra superior. A configuração do teste vai na URL, então **mandar o link é
mandar o teste**.

1. **Validação** (página principal). Na barra lateral: a versão em teste e com qual comparar, a
   operação da planta (robôs e rotas usados de verdade), os critérios de aceite (taxa mínima,
   gravidade proibida, níveis mínimos de perturbação) e o escopo declarado pelo fornecedor (classes
   de robô que o cérebro se propõe a pilotar). À direita, o veredito, quatro números (aprovadas,
   novas, regressões, testes em campo) e a grade robô × rota, que só destaca exceções: bloco liso é
   aprovado; azul melhorou; laranja piorou; amarelo, testar em campo; vermelho, defeito do cérebro
   (a referência consegue e o cérebro não); listrado, limite físico (nem a referência consegue). O
   ícone mostra o pior caso: ✸ colisão grave, ≈ raspão, ◷ travou, ◌ quase-acidente.
   **Clique numa célula** para ver as 6 corridas do cérebro, da versão comparada e da referência,
   assistir ao replay de qualquer uma, ver os rastros todos de uma vez e copiar o link daquela
   corrida. O seletor de condição mostra a grade sob cada perturbação.
2. **Limites de operação.** Até onde cada versão aguenta cada perturbação, medido na mesma base, e
   gráficos de combinações com defeito por nível. Clicar num nível abre a Validação naquela
   condição.
3. **Robô avulso.** Monte um robô fora da frota (base e rodas) e rode as 7 rotas ao vivo com o
   cérebro e com a referência. Se nem a referência consegue, o selo diz "fora do alcance físico".
4. **Relatório.** O documento técnico em A4: identificação, resumo, mudanças em relação à versão
   comparada, limites, fichas de falha com link para o replay, plano de teste em campo, o que não
   foi testado e premissas. Preencha "Responsável pelo teste", imprima ou salve em PDF, ou baixe o
   JSON com todas as fichas.

Links antigos para `licenca.html` continuam funcionando e caem na Validação com a mesma seleção.

## A história da demonstração: do cérebro 3 ao 3v2

O cérebro 3 tem uma lacuna plantada: nunca viu o alvo a mais de 60°. Por isso ele não faz Carro e
Empilhadeira nas rotas `m6` e `m7`, que começam de costas. O 3v2 é ele retreinado com o que o
relatório pediu (alvo atrás e atraso nos dados). A comparação é feita **na mesma base**: os limites
das duas versões são medidos só nas 45 combinações que as duas fazem, e as combinações novas vão
numa seção à parte.

| Perturbação | v3, base comum | v3v2, base comum | v3v2, só as 4 novas |
|---|---|---|---|
| Saída virada | até 45° | até 90° | não tolera (defeito já em 45°) |
| Empurrão | até 1,2 m/s (máx.) | até 1,2 m/s (máx.) | até 0,9 m/s |
| Ruído | até 30° | até 45° (máx.) | até 45° (máx.) |
| Atraso | até 0,1 s | até 0,2 s | até 0,3 s |
| Obstáculo surgindo | não desvia (2 combinações) | desvia | desvia |

- **Na base comum, a 3v2 empata ou melhora em tudo. Nenhuma regressão.**
- **Ela passa a fazer 4 combinações novas** (Carro e Empilhadeira em `m6` e `m7`; no Carro · `m6`,
  v3 0 de 6, v3v2 6 de 6, referência 6 de 6), mas elas são frágeis: com saída virada falham já a
  45°, e com empurrão aguentam só até 0,9 m/s. Exemplo de ficha: Carro · `m7` · empurrão 1,2 m/s,
  colisão grave aos 3,9 e 3,7 s, 2 de 6, sementes 1004 e 1005, defeito do cérebro (a referência
  passa nas 6).
- **Veredito:** apto com ressalva, 49 de 49, +4 novas, 0 regressões. Instalar, e liberar as rotas
  novas só depois do teste em campo.

A primeira versão do projeto media cada versão só nas combinações que ela própria liberava. Com
bases diferentes (45 contra 49), as 4 combinações novas faziam a saída virada e o empurrão parecerem
regressão. Não eram; a comparação na mesma base corrigiu isso.

## O que a ferramenta encontra

Cada cérebro do experimento tem uma lacuna de treino plantada de propósito. Elas são o gabarito da
ferramenta, e ela reencontra as quatro sem bloquear nada a mais (sem comparação, planta inteira,
critérios padrão):

| Cérebro | Lacuna plantada | Veredito e bloqueio | Limites de operação |
|---|---|---|---|
| 1 | nenhuma | apto com ressalva; nada bloqueado, 5 testes em campo | atraso até 0,1 s (a referência aguenta 0,2 s); saída virada até 135° |
| 2 | nunca viu robôs puxados por roda direcional | não apto: Empilhadeira, todas as rotas | atraso até 0,1 s |
| 3 | nunca viu o alvo a mais de 60° | não apto: Carro e Empilhadeira em `m6`, `m7` | saída virada até 45°; ruído até 30°; atraso até 0,1 s; **não desvia** de obstáculo que surge |
| 4 | nunca viu robôs holonômicos | não apto: Omni 3 e Mecanum, todas as rotas | saída virada até 90°; atraso até 0,1 s |

Se o fornecedor do cérebro 4 declarar no escopo que ele não pilota holonômicos, Omni e Mecanum saem
como "fora do escopo declarado", e não como defeito.

Três achados que eu não tinha planejado:

- **O cérebro 1, que passa em tudo no nominal, tem um ponto fraco próprio:** atraso de comando. A
  0,2 s ele já trava com o carrinho diferencial, onde a referência ainda chega.
- **O obstáculo surgindo expõe a lacuna do cérebro 3** por outro caminho: a rota replanejada põe o
  alvo atrás do robô, que é justamente o que ele nunca treinou.
- **O ciclo de melhoria funciona:** o cérebro 3 retreinado com o que o relatório pediu passa a
  fazer as quatro combinações bloqueadas, e o limite de atraso sobe de 0,1 s para 0,2 s, igual ao da
  referência, sem nenhuma regressão (seção anterior).

O retângulo com 1 roda direcional e 3 bobas, que ninguém consegue pilotar, sai "fora do alcance
físico" para todos os cérebros: é limite do corpo, não culpa do cérebro.

## Como funciona

- **Cada célula** é robô × rota × condição, com 6 corridas nas mesmas sementes (1000 a 1005) para o
  cérebro e para o piloto de referência (o controlador que gerou os dados de treino). A comparação
  com a referência é o que separa defeito do cérebro de limite do corpo.
- **Gravidade** vem da velocidade na batida (grave a partir de 0,3 m/s) e da menor folga até as
  prateleiras (quase-acidente abaixo de 3 cm). Risco é a média dos pesos (grave 10, raspão 3,
  travou 2, quase-acidente 1).
- **As perturbações** entram na camada da corrida, sem mexer na física, sorteadas a partir da
  semente: o replay repete a corrida exatamente. O cérebro e a referência recebem as mesmas.
- **O pré-cálculo** (5 pilotos e a referência, 18 condições, 10 robôs, 7 rotas, 6 corridas) fica em
  `docs/model/licencas.json` (cerca de 1 MB), e as páginas não esperam cálculo nenhum para abrir. Se
  o navegador reproduzir uma corrida com resultado diferente do pré-cálculo, a página avisa em vez de
  esconder.
- **O relatório** é montado por uma função pura (`docs/core/relatorio.js`) usada pelas páginas e
  pelo script de terminal, então a tela, o impresso e o JSON dizem a mesma coisa.
- **O robô avulso** é calculado ao vivo num Web Worker, sem travar a página.

## Limitações

- Física 2D simplificada, com atrito "macio" (as rodas se arrastam mais do que num robô real). A
  carga não tem efeito nenhum: nesta física a massa se cancela. Por isso piso e carga não viraram
  perturbações.
- O piloto de referência é idealizado. No mundo real não existe especialista perfeito; ele faz o
  papel de "controlador de referência" ou de "versão certificada anterior".
- **6 corridas por célula** dão pouca resolução: 5 de 6 é 83%, então qualquer tolerância acima
  disso exige 6 de 6, e uma única falha da referência já torna a célula limite físico. 6 de 6 não
  garante 100%.
- A varredura testa níveis fixos de cada perturbação, uma de cada vez, e não combinações.
- O cérebro não vê o mapa: recebe a direção do alvo pronta e percebe o obstáculo só pela rota
  replanejada. Percepção real não foi testada.
- O plano de teste em campo mostra até 8 itens; o relatório impresso, até 12 fichas (as demais
  estão no JSON).
- O experimento teve 6 participantes.

## O que eu faria com mais um semestre

- Física com carga, motores e piso reais, para que piso escorregadio e carga virem perturbações.
- Usar o plano de teste em campo numa bancada com robôs de verdade e comparar com o previsto.
- Busca automática de falhas: procurar ativamente a pior condição em vez de varrer uma grade.
- Validação contínua, reavaliada automaticamente a cada versão nova do cérebro.
- Validar a ferramenta com quem homologa de verdade (certificadoras, indústria automotiva).

## Para quem quiser rodar ou mexer

- Site: `cd docs && python -m http.server 8000` → http://localhost:8000/validacao.html (módulos ES
  não abrem por `file://`).
- Relatório no terminal: `node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3`
  (opções: `--robos`, `--rotas`, `--tol`, `--proibida`, `--min`, `--escopo`, `--json arquivo`,
  `--todas-fichas`).
- Pré-cálculo: `node train/licenciar.mjs` (alguns minutos; aceita rodadas parciais, por exemplo
  `--pilotos cerebro3v2` ou `--condicoes atraso`).
- Conferência do experimento: `node train/avaliar.mjs --piloto cerebros --reps 20` tem que repetir
  a tabela de `dados/verdade-antes.txt`.
- Cérebro 3v2: `node train/gerar_dados.mjs --atraso 0.3 --saida train/dados-atraso` e
  `python train/ajustar.py --dados train/dados-atraso --so cerebro3v2 --saida docs/model/cerebro3v2.json`
  (Python com numpy). Os quatro cérebros do experimento, em `docs/model/brains.json`, ficam
  congelados.
- O design aprovado das quatro páginas está em `design-referencia/`, e as decisões do redesign em
  [CLAUDE.md](CLAUDE.md). A versão anterior (o licenciador) está descrita em
  [docs/historico/CLAUDE-licenciador.md](docs/historico/CLAUDE-licenciador.md).
- O experimento original: `docs/index.html` (a banca), `docs/painel.html` (painel do apresentador)
  e a descrição completa em [docs/historico/CLAUDE-experimento.md](docs/historico/CLAUDE-experimento.md).
  As respostas da turma, anonimizadas, estão em `dados/respostas-turma.csv`.
