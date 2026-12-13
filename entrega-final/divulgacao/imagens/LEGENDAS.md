# Legendas das imagens

Todas as telas são prints do próprio projeto, capturados em 13/12/2026 com Playwright (Chrome headless) a partir da pasta `docs/` servida localmente, na mesma versão publicada em https://mathbonc.github.io/tmi-homologacao/. Os gráficos e o esquema foram gerados com Python (matplotlib) a partir de `dados/respostas-turma.csv`. A capa foi montada com Python (Pillow) sobre o print 05. Nenhuma imagem mostra pessoas nem foi gerada por modelo de imagem.

| Arquivo | O que mostra | Origem |
|---|---|---|
| `../capa.png` | Capa: a pergunta do projeto e a tela de uma ficha de falha | montagem (Pillow) sobre print |
| `01-experimento-entrada.png` | Entrada do experimento: a regra da fábrica e o papel de quem participa (banca de homologação) | print |
| `02-experimento-bancada.png` | Modo bancada: a pessoa escolhe robô e missão. Aqui o cérebro 3 bate a empilhadeira numa rota que começa de costas | print |
| `03-experimento-relatorio-automatico.png` | Modo relatório: o mesmo cérebro 3 aparece com 98% de sucesso em 40 corridas sorteadas, escondendo o defeito | print |
| `04-validacao-atualizacao.png` | A ferramenta final: o cérebro 3v2 comparado com o 3. Veredito "apto com ressalva", 0 regressões, 4 combinações novas | print |
| `05-ficha-de-falha-e-replay.png` | Ficha de falha: Carro, rota m7, empurrão de 1,2 m/s. O cérebro 3v2 bate (semente 1004, 3,9 s) e a referência chega nas 6 corridas | print |
| `06-rastros-cerebro3.png` | Todos os rastros do cérebro 3 com o carro: as rotas de costas terminam em colisão | print |
| `07-cerebro2-empilhadeira.png` | Cérebro 2: não apto, falha na empilhadeira em todas as rotas, que é o ponto cego do treino dele | print |
| `08-cerebro4-holonomicos.png` | Cérebro 4: não apto, falha no Omni de 3 rodas e no Mecanum, os robôs que ele nunca viu | print |
| `09-cerebro1-atraso.png` | Cérebro 1, o "bom": com atraso de comando de 0,2 s ele trava no carrinho diferencial, onde a referência ainda chega | print |
| `10-limites-de-operacao.png` | Limites de operação: até onde cada versão aguenta cada perturbação, medido na mesma base | print |
| `11-robo-avulso.png` | Robô avulso: um retângulo com 1 roda direcional e 3 rodas soltas que nem a referência pilota, "fora do alcance físico" | print |
| `12-relatorio-tecnico.png` | O relatório técnico em formato A4, pronto para imprimir ou salvar em PDF | print |
| `13-relatorio-tecnico-completo.png` | O mesmo relatório, página inteira: resumo, mudanças, limites, fichas de falha e plano de teste em campo | print (página inteira) |
| `14-quem-liberou.png` | Quantas das 6 pessoas liberaram cada cérebro; o cérebro 3, com 90–95% no relatório, foi liberado por 4 | gráfico (matplotlib) com os dados da turma |
| `15-decisoes-erradas.png` | Acertos por modo (9/12 na bancada, 8/12 no relatório); os 7 erros foram todos liberar cérebro com defeito | gráfico (matplotlib) com os dados da turma |
| `16-como-funciona.png` | Esquema: como o piloto de referência separa defeito do cérebro de limite físico do robô | esquema (matplotlib) |
