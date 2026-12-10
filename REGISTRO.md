# Registro — Banca de homologação

Experimento aplicado com a turma de CIN0055 em 02 e 03/11/2026. Seis pessoas tomaram 24 decisões: cada uma avaliou dois cérebros de robô na **bancada** (testando à mão) e dois pelo **relatório** (40 corridas sorteadas). Dos quatro cérebros, só o 1 estava bom. Os outros três tinham um ponto cego de treino, cada um diferente. As respostas anonimizadas estão em [`dados/respostas-turma.csv`](dados/respostas-turma.csv).

## 1. O que a turma fez que eu não esperava

**Viram a falha e aprovaram mesmo assim.** Eu esperava que o erro típico fosse *não encontrar* o defeito. Os 7 erros foram todos do mesmo tipo: aprovar um cérebro defeituoso. Em 6 deles a pessoa tinha visto o robô falhar. O problema não estava em encontrar o defeito, e sim em saber o que fazer com ele.

**Aprovaram "com exceção".** Várias justificativas liberavam o cérebro e excluíam um robô: "acho que é seguro exceto empilhadeira"; "definitivamente devem ser excluídos o Omni de 3 rodas e o Mecanum 4×4". Eu tinha desenhado uma decisão binária, libero ou não libero. A turma respondeu com uma terceira opção que a ferramenta não oferecia: liberar com restrições.

**Porcentagem alta virou aprovação.** O cérebro 3 marcava 90–95% de sucesso no relatório e foi aprovado por 4 das 6 pessoas. O cérebro 4, com 70–75%, foi aprovado por 1. Os dois tinham defeitos igualmente reais. O que decidiu foi o número, não onde a falha estava.

**Pesaram a gravidade, não só a contagem.** Apareceram frases como "os erros do omni foram compreensíveis, o do mecanum é de outro nível" e "o quão desastroso / frequência". Para a turma, uma batida e um travamento não valiam a mesma coisa. Meu relatório contava os dois como "falha".

**A bancada deu mais confiança que o relatório, e não errou mais.** A confiança média foi de 4,1 na bancada e 3,3 no relatório. Os acertos foram 9/12 na bancada e 8/12 no relatório. Na bancada o esforço variou muito: de 5 a 64 corridas por cérebro, e uma pessoa cobriu as 49 combinações de robô e missão.

**Já propuseram o processo de certificação.** Eu perguntei só "quem deveria assinar". As respostas foram: fábrica usuária 3, governo 1, certificadora 1, empresa do cérebro 1. Os comentários foram além e desenharam um fluxo:

- "rodar tudo automático mas permitir auditoria humana";
- "se passar em todos no mundo virtual, aí faz uma nova bateria de testes físicos";
- uma certificação em camadas, "certificadora outorgada pelo governo + empresa + fábrica".

## 2. O que mudei por causa disso

| O que vi | O que mudou no projeto |
|---|---|
| Aprovar "com exceção" | O veredito deixou de ser libero/não libero. Agora cada combinação de robô e missão recebe uma classe: **liberado**, **testar fisicamente**, **defeito do cérebro** ou **limite físico**. |
| A porcentagem escondia onde estava a falha | A visão principal é uma grade de robôs × missões que mostra **só as exceções**. Uma taxa alta não esconde mais uma linha inteira vermelha. |
| "O quão desastroso" | Cada falha tem **gravidade**: batida grave (≥ 0,3 m/s), raspão, travou, quase-acidente. |
| Viram a falha e não souberam julgar | Entrou um **piloto de referência** (controlador cinemático) que roda as mesmas corridas. Se a referência também falha, é limite físico do robô, não defeito do cérebro. Também entrou o **replay** de cada corrida, com semente reproduzível. |
| "Nova bateria de testes físicos" | O relatório gera um **plano de teste em campo** só com o que a simulação não garante. |
| Pedidos de cenários mais difíceis | Entraram **imprevisibilidades**: saída virada, empurrão, ruído no sensor, atraso, obstáculo surgindo. O relatório mede até onde cada cérebro aguenta. |
| "Rodar automático com auditoria humana" | A ferramenta deixou de ser uma "licença" e virou um **relatório técnico de validação** para técnicos da indústria. O uso principal é testar regressão quando o fabricante atualiza o cérebro. Tirei as assinaturas: na prática eram encenação. A ferramenta não substitui quem certifica; ela entrega a evidência que essa pessoa precisa auditar. |

O último ponto me ensinou uma coisa de método. Para comparar duas versões de um cérebro, as duas precisam ser medidas **na mesma base**. Na primeira tentativa, cada versão foi medida no próprio escopo, e isso produziu regressões falsas. Medindo nas mesmas combinações, a versão nova não piora em nada do que a antiga já fazia. Já as quatro rotas que ela passou a cobrir são frágeis.

## 3. O que decidi não mudar, e por quê

- **A física da simulação.** Tentei usar atrito do piso, carga e velocidade do motor como perturbações. Não funcionou: nessa física a massa se cancela, e limitar a força do motor quebrou a frota inteira. Preferi ficar com perturbações que de fato mudam o resultado a fingir um realismo que o simulador não tem.
- **Os cérebros continuam congelados.** Seguem os mesmos quatro do experimento, com os mesmos pontos cegos. Se eu os retreinasse, os resultados da turma perderiam a referência.
- **Não abri a rede.** Houve um pedido por "mais conhecimento dos modelos". Mas um técnico de fábrica não vai inspecionar pesos de rede neural. O que ele consegue verificar é o comportamento, então a ferramenta continua avaliando o cérebro como caixa-preta.
- **A ferramenta não decide sozinha.** Ela classifica e aponta o que precisa de teste físico. A decisão final continua sendo de uma pessoa, que foi exatamente o que a turma pediu.
- **Seis corridas por célula.** Mais corridas dariam mais precisão, mas deixariam a validação lenta demais para ser usada na hora. Seis bastam para separar falha sistemática de azar.
- **Obstáculos complexos ficaram de fora.** Tenho o obstáculo que surge no caminho. Não fiz cenários completos com obstáculos, porque mudariam o tipo de tarefa para a qual os cérebros foram treinados.

---

**A pergunta mudou:** comecei perguntando *se* dá para confiar num cérebro de robô genérico; terminei perguntando que evidência um técnico precisa ter na mão para decidir em quais robôs e situações ele pode confiar.
