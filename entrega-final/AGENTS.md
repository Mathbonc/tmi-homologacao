# AGENTS.md

Antes de qualquer coisa, leia [HANDOFF.md](HANDOFF.md): o que é o projeto, como rodar, as decisões que não se deve desfazer e as armadilhas. O plano de implementação mais recente está em [CLAUDE.md](CLAUDE.md).

Regras curtas:
- não altere `docs/model/brains.json`;
- não adicione build nem dependências ao site em `docs/`;
- a lógica fica só em `docs/core/`;
- compare versões sempre na mesma base;
- meça com `train/*.mjs` antes de afirmar qualquer coisa sobre desempenho;
- escreva em português do Brasil.
