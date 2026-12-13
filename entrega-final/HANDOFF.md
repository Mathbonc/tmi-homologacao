# HANDOFF: para outra IA continuar este projeto

Você vai continuar este projeto sem poder falar com o autor (Matheus, CIN0055, CIn/UFPE, 2026.2). Leia este arquivo inteiro antes de mexer em qualquer coisa. Para mais contexto, leia também:

- [`README.md`](README.md): o produto e os resultados;
- [`REGISTRO.md`](REGISTRO.md): o que o experimento com pessoas mudou;
- [`RELATORIO-COMPLETO.md`](RELATORIO-COMPLETO.md): a história inteira;
- [`CLAUDE.md`](CLAUDE.md): o plano mais recente, com as especificações das páginas.

## 1. O que é o projeto e a pergunta

**O que é:** uma ferramenta web de **validação de "cérebros" de robô**. Os cérebros são redes neurais que pilotam qualquer robô de uma frota a partir da descrição das rodas. A ferramenta roda milhares de corridas simuladas num galpão 2D e gera um **relatório técnico**:

- em quais robôs × rotas × perturbações o cérebro é confiável;
- quais falhas são defeito do cérebro e quais são limite físico do robô (comparando com um piloto de referência);
- o que ainda precisa de teste em campo.

O caso principal é o teste de regressão quando o fornecedor atualiza o cérebro (a demonstração usa o cérebro 3 → 3v2).

**A pergunta sobre o futuro:** quando robôs forem pilotados por redes que ninguém consegue abrir, uma ferramenta de testes automáticos ajuda as pessoas a decidir se liberam o robô, ou só dá a elas uma confiança que não deveriam ter? Depois do experimento com a turma, ela virou: *que evidência um técnico precisa ter para decidir em quais robôs e situações confiar?*

**No ar:**
- https://mathbonc.github.io/tmi-homologacao/validacao.html (ferramenta);
- https://mathbonc.github.io/tmi-homologacao/ (experimento original).

## 2. Mapa do repositório

| Caminho | Para que serve |
|---|---|
| `docs/` | **O site**, servido como está pelo GitHub Pages (sem build) |
| `docs/validacao.html` + `validacao.js` | página principal: configuração, veredito, grade de exceções, replay |
| `docs/limites.html` + `limites.js` | limites por perturbação, na mesma base entre versões |
| `docs/avulso.html` + `avulso.js` + `montador-worker.js` | robô fora da frota, calculado ao vivo num Web Worker |
| `docs/relatorio.html` + `relatorio.js` | relatório técnico em A4, impressão e JSON |
| `docs/licenca.html` | só redireciona os links antigos do licenciador |
| `docs/index.html` + `app.js`, `painel.html` + `painel.js`, `sandbox.html`, `config.js`, `style.css` | **o experimento original** (banca, painel do apresentador, coleta) |
| `docs/core/` | **fonte única** de física, peças, galpão, planejador, especialista, cérebro, corrida, classificação e relatório. É importada pelas páginas e pelo Node |
| `docs/core/relatorio.js` | `montarRelatorio`: função pura (pré-cálculo + configuração → relatório). Tela, impresso, JSON e terminal usam só ela |
| `docs/core/licenca.js` | classificação de célula, gravidade, risco, condições, configuração padrão |
| `docs/ui/` | estado na URL (`estado.js`), barra superior (`nav.js`), estilos (`base.css`) |
| `docs/model/brains.json` | os 4 cérebros do experimento: **congelados** |
| `docs/model/cerebro3v2.json` | o cérebro 3 retreinado |
| `docs/model/licencas.json` | pré-cálculo (~1 MB) que as páginas leem |
| `docs/historico/` | planos das versões anteriores (experimento e licenciador) |
| `train/` | scripts: gerar dados, ajustar cérebros (Python), avaliar, pré-calcular, relatório no terminal |
| `dados/` | respostas da turma anonimizadas e a verdade medida antes do teste |
| `design-referencia/` | o design aprovado das 4 páginas (canvas do Claude Design) |
| `extras/coletar-respostas.gs` | Google Apps Script da coleta de respostas do experimento |
| `divulgacao/`, `apresentacao/`, `conversas/` | entrega final da disciplina, não são código |

## 3. Premissas e decisões que não se deve desfazer

1. **Não mexer em `docs/model/brains.json`.** Os 4 cérebros são o objeto do experimento com a turma: retreinar invalida os dados em `dados/` e o gabarito do README. Para um cérebro novo, crie um arquivo à parte, como `cerebro3v2.json`, e registre-o em `docs/core/pilots.js`.
2. **Sem dependências e sem build no site.** JS puro com módulos ES, porque o GitHub Pages serve `docs/` como está. Nada de framework, CDN de bibliotecas ou bundler.
3. **Nunca duplicar lógica.** Física, piloto e classificação ficam só em `docs/core/`, e as páginas só desenham. Se a página e o terminal divergirem, o relatório deixa de ser confiável.
4. **Comparar versões sempre na mesma base.** Os limites de duas versões são medidos só nas combinações que as duas fazem; as combinações novas ficam à parte. Medir cada uma no próprio escopo produziu regressões falsas (`CLAUDE.md` §3.1). A tabela-gabarito está no README, em "A história da demonstração".
5. **Não usar perturbações de física** (atrito do piso, carga, força do motor). Nesta física a massa se cancela, e limitar a força quebrou a frota em condições normais. Isso já foi testado (`docs/historico/CLAUDE-licenciador.md` §3.3). As perturbações ficam na camada da corrida, sorteadas pela semente.
6. **Determinismo por semente.** As sementes são 1000 a 1005, iguais para todos os pilotos. O replay precisa repetir exatamente o pré-cálculo; se não repetir, a página avisa. Não introduza aleatoriedade fora da semente.
7. **A ferramenta não decide e não assina.** Ela classifica e aponta o que testar em campo. As assinaturas foram removidas de propósito, por serem encenação; as antigas "camadas" viraram configuração do teste.
8. **Medir em vez de supor.** Qualquer afirmação sobre desempenho vem de `train/avaliar.mjs`, `train/licenciar.mjs` ou `train/relatorio.mjs`, nunca de impressão visual.
9. **Privacidade da turma.** Só a versão anonimizada (P1 a P6) entra no repositório. Não versione o CSV original nem apelidos.
10. **Português do Brasil** na interface e nos documentos. Variáveis podem estar em inglês.

## 4. Como instalar e rodar do zero

Requisitos:
- **Node.js 18+**, para os scripts em `train/` (ES modules, sem `npm install`);
- **Python 3 com numpy**, só para retreinar;
- um navegador moderno.

```bash
git clone https://github.com/Mathbonc/tmi-homologacao.git
cd tmi-homologacao

# 1. Site (módulos ES não abrem por file://)
cd docs && python3 -m http.server 8000
#    abrir http://localhost:8000/validacao.html  (ferramenta)
#    e   http://localhost:8000/                  (experimento)
cd ..

# 2. Relatório no terminal, a partir do pré-cálculo já versionado
node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3
#    opções: --robos --rotas --tol --proibida --min --escopo --json arquivo --todas-fichas

# 3. Conferir que nada quebrou: tem que repetir dados/verdade-antes.txt
node train/avaliar.mjs --piloto cerebros --reps 20

# 4. Refazer o pré-cálculo (alguns minutos; aceita rodadas parciais)
node train/licenciar.mjs
node train/licenciar.mjs --pilotos cerebro3v2 --condicoes atraso

# 5. Retreinar o 3v2 (não mexer nos 4 do experimento)
pip install numpy
node train/gerar_dados.mjs --atraso 0.3 --saida train/dados-atraso
python3 train/ajustar.py --dados train/dados-atraso --so cerebro3v2 --saida docs/model/cerebro3v2.json
```

Publicação: o GitHub Pages serve `docs/` da branch `main`. Um push na main publica.

## 5. Estado atual

**Funciona** (merge `b9df16b`, 10/12/2026):
- as quatro páginas;
- a configuração na URL (mandar o link é mandar o teste);
- o replay e os rastros;
- o relatório A4 e o JSON;
- o relatório no terminal;
- o robô avulso ao vivo;
- o experimento original (banca e painel);
- o redirecionamento de `licenca.html`.

A ferramenta reencontra as 4 lacunas plantadas.

**Pela metade, ou limitado:**
- 6 corridas por célula (pouca resolução);
- perturbações testadas uma de cada vez;
- o plano de teste em campo mostra até 8 itens e o impresso até 12 fichas;
- o vídeo de reserva da demonstração nunca foi feito.

**Quebrado ou arriscado:**
- **Coleta de respostas:** `docs/config.js` aponta para um Google Apps Script público, e o `doGet` dele devolve todas as respostas originais, **com os apelidos**. Deve ser desativado na conta do autor (**a confirmar** se já foi). Sem acesso à conta, a saída é deixar `RESULTS_ENDPOINT = ''`: o site passa a guardar as respostas só no navegador e oferece o download.
- O painel do apresentador mostra "Não consegui ler a planilha" quando a URL não responde. Ele aceita arquivos baixados.
- **A confirmar:** se `docs/sandbox.html` ainda funciona com o código atual.

## 6. Próximos passos, em ordem

1. Desativar ou esvaziar a coleta (item acima) e confirmar que o painel continua abrindo com arquivos locais.
2. Mostrar a incerteza: um intervalo de confiança por célula, ou mais corridas onde a referência e o cérebro empatam perto da tolerância.
3. Combinações de perturbações (por exemplo, atraso + empurrão) no pré-cálculo e na página Limites.
4. Busca automática da pior condição em vez de grade fixa.
5. Física com massa e motor que importem, para carga e piso virarem perturbações. Exige revisar a premissa 5: só faça com o especialista ainda chegando em 100% no nominal.
6. Validar com usuários da indústria (técnicos, certificadoras) e comparar o plano de teste em campo com robôs reais.

## 7. Armadilhas conhecidas

- **`file://` não funciona** (módulos ES): sempre sirva `docs/` por HTTP.
- **Bases diferentes na comparação** geram regressões falsas (premissa 4).
- **`licencas.json` desatualizado:** se você mudar física, piloto ou perturbação e não refizer o pré-cálculo, a página vai avisar divergência no replay.
- **A lacuna do cérebro 3 é 60°**, não 90° como diz o plano antigo em `docs/historico/CLAUDE-experimento.md`. Vale o README.
- **Os pesos `A, b, B, c` do cérebro** são aleatórios e fixos, gerados com semente e salvos com o modelo. Só `W` e `V` são aprendidos. Gerar de novo sem a mesma semente muda o cérebro.
- **5 de 6 = 83%:** com tolerância acima disso, qualquer falha reprova; e uma única falha da referência torna a célula "limite físico".
- **Fontes:** as páginas usam IBM Plex do Google Fonts; sem internet caem numa fonte do sistema, e isso não é bug.
- **`CLAUDE.md` é um plano já executado**, não uma lista de pendências. As tabelas de progresso estão todas marcadas.

## 8. Contas e chaves

- **GitHub:** repositório `Mathbonc/tmi-homologacao` e GitHub Pages, na conta do autor.
- **Google:** a planilha e a implantação do Apps Script que recebe as respostas, na conta do autor. A URL `/exec` está em `docs/config.js`. Não é uma chave secreta, mas dá acesso às respostas (ver seção 5).
- **Nenhuma chave de API.** O projeto não chama serviços pagos. Não há `.env`.

## 9. Teste do handoff

*(Seção do Matheus. Abrir uma conversa nova com uma IA, sem contexto nenhum, dar só o repositório e pedir: "Leia o HANDOFF.md, rode o projeto e proponha o próximo passo." Depois registrar aqui:)*

- **IA e ferramenta usadas:** 
- **O que ela conseguiu rodar:** 
- **Onde se perdeu:** 
- **O que corrigi neste arquivo por causa disso:** 
