
### USER 2026-12-13T20:20


<pasted_content id="878c">
# Entrega final do movimento 3

*CIN0055 · Tendências em Mídia e Interação · 2026.2*
**Até domingo, 13/12, 23h59, para todos.** Tudo vai no mesmo repositório do experimento, o do link que está na [página do movimento 3](/experimento/). Você pode pedir ajuda à IA em todas as partes.

---

## O que vai no repositório

```
README.md                o que é, a pergunta sobre o futuro, como usar (já existe)
REGISTRO.md              o que a turma fez, o que você mudou e o que não mudou (já pedido)
PROCESSO.md              como você fez, passo a passo
RELATORIO-COMPLETO.md    o relatório completo do projeto, escrito pela sua IA
HANDOFF.md               o que outra IA precisa para continuar o projeto
conversas/               as conversas com IA que fizeram o projeto
apresentacao/            os slides ou a gravação das suas apresentações
divulgacao/TEXTO.md      o texto para o grande público
divulgacao/capa.png      a imagem principal
divulgacao/imagens/      as imagens ilustrativas, com LEGENDAS.md
```

Quem ainda não tem link na página, ou tem o experimento fora de um repositório (numa pasta de Drive, por exemplo), cria o repositório e põe o link na página até a mesma data.

---

## 1. O repositório

- O código completo e a versão final do experimento.
- O **histórico de commits** do trabalho, não um envio único no fim. Se o projeto nasceu fora do git, diga isso no `PROCESSO.md`.
- Instruções no `README.md` que funcionem numa máquina que não é a sua.
- Nenhuma senha ou chave de API no repositório. Se o projeto precisa de uma, deixe um `.env.example` com o nome da variável e diga onde se obtém.

## 2. `PROCESSO.md`: como você fez

O caminho do começo ao fim, etapa por etapa. Em cada etapa:

1. o que você queria;
2. o que pediu à IA, e a qual ferramenta;
3. o que ela produziu;
4. o que você aceitou, e por quê;
5. o que você recusou ou mudou, e por quê;
6. como conferiu que funcionava (teste, uso, comparação, documentação);
7. onde travou e como saiu.

Cada afirmação aponta para a prova: um commit, um arquivo ou um trecho de conversa da pasta `conversas/`.

Feche com quatro partes:

- **Ferramentas e custo.** Quais ferramentas e modelos você usou, quais foram pagos e quanto custaram, e se a cota acabou em algum momento.
- **O que não foi para a IA.** Dados de quem testou, senhas, dados pessoais, ou o que mais você decidiu não enviar. Se mandou algo que não devia, diga.
- **Desafios.** O que foi mais difícil, e o que você faria diferente.
- **O que você ainda não sabe** sobre o próprio projeto: o que não entendeu, o que não testou, o quanto confia na resposta à pergunta sobre o futuro.

Todo projeto tem ao menos uma resposta da IA que você recusou ou corrigiu. Se não achar nenhuma, procure de novo nas conversas.

## 3. `conversas/`: as conversas com IA

As conversas que fizeram o projeto, do jeito que você conseguir guardar:

- **ChatGPT, Claude, Gemini e similares:** o link de compartilhamento de cada conversa, num `conversas/LINKS.md`, ou a exportação.
- **Claude Code:** os arquivos `.jsonl` da pasta `~/.claude/projects/`, na subpasta com o nome do seu projeto.
- **Codex:** os arquivos de `~/.codex/sessions/`.
- **Cursor, Copilot e outros:** a exportação do chat, ou prints.

Antes de subir, apague senhas, chaves e dados pessoais. Se uma parte do trabalho não tem conversa guardada, diga isso no `PROCESSO.md`.

## 4. `RELATORIO-COMPLETO.md`: o relatório da sua IA

Peça à IA que acompanhou o projeto um relatório completo de tudo o que foi feito e de como foi feito. O melhor é na mesma conversa ou sessão em que você trabalhou. Se não for possível, dê a ela o repositório e a pasta `conversas/`.

**Não há limite de tamanho:** quanto mais detalhe, melhor. O relatório serve de base para o assistente do professor ler o seu projeto.

Leia o relatório antes de entregar. No fim dele, acrescente uma seção sua, **"O que corrigi neste relatório"**: o que a IA errou, exagerou ou inventou, e como ficou.

Prompt para colar:

```
Escreva o arquivo RELATORIO-COMPLETO.md na raiz deste repositório: um relatório completo do projeto, para ser lido por outro agente de IA que não acompanhou nada. Não há limite de tamanho; prefira detalhe a resumo. Use o repositório inteiro, o histórico de commits (git log), o README.md, o REGISTRO.md e as conversas da pasta conversas/.

Cubra, nesta ordem:
1. O que é o experimento, o tema e a tendência de futuro que ele explora, e a pergunta sobre o futuro que tenta responder.
2. A cronologia do começo ao fim, com datas e commits.
3. A arquitetura: cada pasta e cada arquivo, e para que serve.
4. As tecnologias, modelos e serviços usados, por que cada um, e as alternativas consideradas e descartadas, com o motivo.
5. Como foi feito, etapa por etapa: o que foi pedido à IA, o que ela produziu, o que foi aceito, o que foi recusado ou corrigido, e por quê.
6. Os problemas, erros e becos sem saída, e como se resolveram (ou não).
7. Como foi testado: o teste com a turma, o que se observou, o que mudou depois e o que não mudou.
8. Os resultados e o que se aprendeu sobre a pergunta e sobre a tendência.
9. As limitações, os riscos (privacidade, segurança, viés) e o que não funciona.
10. Os custos: dinheiro, cotas, tempo.
11. O que ficou por fazer.

Separe o que está comprovado no repositório ou nas conversas do que é suposição. Quando não souber, escreva que não sabe. Não invente nada.
```

## 5. `HANDOFF.md`: para outra IA continuar

Escrito para uma IA que vai continuar o projeto sem falar com você. Precisa dizer:

- o que é o projeto e a pergunta sobre o futuro;
- o que é cada parte e para que serve;
- as premissas e as decisões que não se deve desfazer, com o motivo de cada uma;
- como instalar e rodar do zero;
- o estado atual: o que funciona, o que está pela metade, o que está quebrado;
- os próximos passos, em ordem;
- as armadilhas que você já conhece;
- de que contas e chaves o projeto depende (sem as chaves).

Se quiser, crie também um `AGENTS.md` que aponte para o `HANDOFF.md`. Várias ferramentas leem esse arquivo sozinhas ao abrir o repositório.

**Teste o handoff antes de entregar.** Abra uma conversa nova com uma IA, sem nenhum contexto, dê a ela só o repositório e peça: *"Leia o HANDOFF.md, rode o projeto e proponha o próximo passo."* No fim do `HANDOFF.md`, numa seção **"Teste do handoff"**, conte o que aconteceu: qual IA, onde ela se perdeu e o que você corrigiu no texto por causa disso.

Prompt para colar:

```
Escreva o arquivo HANDOFF.md na raiz deste repositório, para que outra IA, sem nenhum contexto e sem poder falar comigo, continue este projeto. Inclua: o que é o projeto e a pergunta sobre o futuro que ele investiga; o que é cada pasta e arquivo e para que serve; as premissas e as decisões que não se deve desfazer, com o motivo; como instalar e rodar do zero, passo a passo; o estado atual (o que funciona, o que está pela metade, o que está quebrado); os próximos passos em ordem; as armadilhas conhecidas; de que contas e chaves o projeto depende, sem escrever nenhuma chave. Baseie-se só no que está no repositório e nas conversas da pasta conversas/; o que não souber, marque como "a confirmar".
```

## 6. `apresentacao/`: as suas apresentações

- Os slides da apresentação final (30 minutos) e da de 10/12 (5 minutos), em PDF.
- Se você apresentou sem slides, a gravação da demonstração ou uma sequência de prints do que mostrou.
- Vídeo grande não cabe no GitHub: suba no YouTube (não listado) ou no Drive e ponha o link em `apresentacao/LINKS.md`, com acesso liberado para quem tem o link.

## 7. `divulgacao/`: para o grande público

O professor vai divulgar os experimentos: na galeria pública da disciplina e nas redes. Quem lê não é da área.

**`divulgacao/TEXTO.md`**, com:

- um título;
- uma frase de chamada, de até 200 caracteres;
- um texto de 150 a 300 palavras: o que é o experimento, por que é interessante, que pergunta investiga, que tendência de futuro explora, o que se descobriu, e como experimentar (com o link);
- a assinatura: o seu nome como quer que apareça, ou "sem nome". Sem essa linha, sai sem nome.

Sem jargão técnico. Toda afirmação tem de ser verdadeira: o texto não promete o que o experimento não faz. Se a IA escreveu o texto, confira cada frase contra o projeto.

**`divulgacao/capa.png`**: a imagem principal, horizontal, com pelo menos 1600 pixels de largura.

**`divulgacao/imagens/`**: muitas imagens ilustrativas, **ao menos 10**. Por exemplo: telas do experimento funcionando, pessoas usando, esquemas de como funciona, antes e depois de uma mudança, imagens geradas por IA. Inclua um `LEGENDAS.md` com uma linha por imagem: o que ela mostra e de onde vem (print, foto ou gerada por IA, e com qual ferramenta).

Pessoas só aparecem se autorizaram. Use só imagens que você pode publicar.

Prompt para colar:

```
Com base neste repositório (README.md, REGISTRO.md e RELATORIO-COMPLETO.md), escreva divulgacao/TEXTO.md para o grande público, que não é da área: um título; uma frase de chamada de até 200 caracteres; um texto de 150 a 300 palavras que diga o que é o experimento, por que é interessante, que pergunta sobre o futuro ele investiga, que tendência explora, o que se descobriu e como experimentar (com o link). Sem jargão. Não afirme nada que o repositório não comprove e não prometa o que o experimento não faz.
```

---

## IA pode ser usada em tudo

Usar IA em qualquer parte desta entrega é permitido. O que se avalia é se os arquivos batem com o código, com o histórico de commits e com o que você mostrou nas apresentações. Registrar com honestidade o que a IA fez não tira ponto. Nenhum detector de texto gerado por IA é usado.

## Lista para conferir antes de 13/12, 23h59

- O link do repositório está na página do movimento 3 e abre para quem não é você.
- Versão final do experimento e `README.md` com instruções que funcionam em outra máquina.
- `REGISTRO.md`.
- `PROCESSO.md`, com ao menos uma recusa, as ferramentas e o custo, e o que não foi para a IA.
- `conversas/`, sem senhas nem dados pessoais.
- `RELATORIO-COMPLETO.md`, com a seção "O que corrigi neste relatório".
- `HANDOFF.md`, com a seção "Teste do handoff".
- `apresentacao/`, com os slides ou a gravação.
- `divulgacao/TEXTO.md`, `divulgacao/capa.png` e ao menos 10 imagens em `divulgacao/imagens/`, com `LEGENDAS.md`.
- Nenhuma senha ou chave em nenhum arquivo.
</pasted_content id="878c">


### CLAUDE 2026-12-13T20:20
Vou começar olhando o que já existe na pasta do experimento.
  [tool Bash: List the experiment folder contents]
  [tool Bash: Show git state, history, remotes and project notes]
  [tool Bash: Read README, REGISTRO and list subfolders]
  [tool Bash: List Claude Code session folders]
  [tool Bash: Inspect session subfolders, memory and tool versions]
  [tool PowerShell: Look for node, python and a browser on this machine]
  [tool PowerShell: Search install folders for node, python or browsers]
  [tool PowerShell: Check for a Chrome or Edge executable]
  [tool Bash: Summarize each session: cwd, dates, models]
  [tool Bash: See how node and python were invoked in past sessions]
  [tool Bash: Check the conda node and python used before]

### CLAUDE 2026-12-13T20:21
Achei o Node e o Python que as sessões anteriores usavam (no ambiente conda). Agora vou extrair as conversas em texto legível para reconstruir o processo.
  [tool Bash: Extract readable text from the three past sessions]
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/f20b9d45-d528-45d6-8862-9201682b2c7e.txt]
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/f20b9d45-d528-45d6-8862-9201682b2c7e.txt]
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/87783e0c-ae4a-49fc-84ba-29534a7ed913.txt]
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/87783e0c-ae4a-49fc-84ba-29534a7ed913.txt]
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/87783e0c-ae4a-49fc-84ba-29534a7ed913.txt]

### CLAUDE 2026-12-13T20:22
Li as duas primeiras sessões (experimento e licenciador). Agora leio a terceira (redesign do relatório) e confiro dados sensíveis no repositório.
  [tool Read: C:/Users/USUARIO/AppData/Local/Temp/claude/s/741283384324/scratchpad/d91d11e6-70a9-413f-aefb-4f4f0bba7c30.txt]
  [tool Bash: Read provenance of the spec documents and design files]

### CLAUDE 2026-12-13T20:22
Li as três sessões. Agora confiro dados sensíveis: a URL do Apps Script, os apelidos originais da turma (o CSV bruto foi lido numa sessão) e e-mails.
  [tool Bash: Check the endpoint URL and original nicknames in the raw CSV]
  [tool Bash: Read the Apps Script and count sensitive strings in sessions]
  [tool Bash: Inspect design file origin and REGISTRO history]
  [tool Bash: Recompute class statistics from the anonymized CSV]
  [tool Bash: Look for other run-count fields in the class data]

### CLAUDE 2026-12-13T20:23
Os dados conferem (9/12 contra 8/12; confiança 4,1 contra 3,3). Agora preparo as capturas de tela: vou ver se os scripts de navegador headless da sessão anterior ainda existem.
  [tool Bash: List the previous session's test scripts]
  [tool Bash: Read the previous CDP driver and demo test script]

### CLAUDE 2026-12-13T20:23
Vou reaproveitar o servidor estático e o driver do Chrome headless. Também extraio a versão antiga (o licenciador, commit `28d41b8`) para ter imagens de antes e depois.
  [tool Bash: Copy test helpers and extract the old licenciador site]
  [tool Bash: Serve the current site locally on port 8765]
  [tool Bash: Serve the old licenciador site locally on port 8766]
  [tool Bash: List element ids on each page]
  [tool Bash: Check when the experiment page sends data]

### USER 2026-12-13T20:24
[Request interrupted by user]

### USER 2026-12-13T20:50
<ide_opened_file>The user opened the file d:\Documentos\Universidade\14 Periodo (ultimo)\TMI\Experimento\banca-homologacao-robos\entrega-final\conversas\LINKS.md in the IDE. This may or may not be related to the current task.</ide_opened_file>

### USER 2026-12-13T20:50
no arquivo @banca-homologacao-robos/entrega-final/conversas/LINKS.md , eu preciso das conversas que usei dentro desse projeto. consegue dale?

### CLAUDE 2026-12-13T20:50
Vou copiar as 4 sessões do Claude Code para `entrega-final/conversas/claude-code/`, limpando antes os apelidos da turma, o seu e-mail, a URL do Apps Script e o seu usuário do Windows.
  [tool Bash: Copy sessions with personal data removed and check]

### CLAUDE 2026-12-13T20:51
Algumas sobraram. Vejo onde estão.
  [tool Bash: Show where leftover strings remain]
  [tool Bash: Redact JSON keys too and recheck]
