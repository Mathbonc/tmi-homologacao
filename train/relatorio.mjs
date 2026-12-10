// Relatório de validação em texto (CLAUDE.md 3.2), a partir do pré-cálculo docs/model/licencas.json.
//
//   node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3
//   node train/relatorio.mjs --cerebro cerebro4 --escopo diferencial,carro,puxado
//   node train/relatorio.mjs --cerebro cerebro2 --robos diferencial,plataforma,carro,esteira,omni3,mecanum
//   node train/relatorio.mjs --cerebro cerebro3v2 --comparar cerebro3 --json saida.json
//
// Configuração (mesmos nomes dos parâmetros da URL): --robos, --rotas, --tol, --proibida,
// --min ruido:10,atraso:0.1 (ou --min nenhum), --escopo (classes: diferencial, carro, puxado, holonomico).
import fs from 'node:fs';
import { montarRelatorio, nomePiloto, versaoCurta, textoResultadoFicha, textoCausaFicha, textoCombCond, fmtDataHora } from '../docs/core/relatorio.js';
import { configPadrao, roboById } from '../docs/core/licenca.js';
import { TODOS_CEREBROS, versaoModelo } from '../docs/core/pilots.js';

const args = {};
const av = process.argv.slice(2);
for (let i = 0; i < av.length; i++) {
  if (!av[i].startsWith('--')) continue;
  const k = av[i].slice(2), v = av[i + 1] && !av[i + 1].startsWith('--') ? av[++i] : true;
  args[k] = v;
}
const lista = v => String(v).split(',').map(s => s.trim()).filter(Boolean);

const piloto = args.cerebro;
if (!piloto || !TODOS_CEREBROS.includes(piloto)) {
  console.error(`use --cerebro com um de: ${TODOS_CEREBROS.join(', ')}`);
  process.exit(1);
}
const comparar = args.comparar && args.comparar !== true ? args.comparar : null;
if (comparar && !TODOS_CEREBROS.includes(comparar)) { console.error(`--comparar desconhecido: ${comparar}`); process.exit(1); }

const config = configPadrao();
if (args.robos) config.robos = lista(args.robos);
if (args.rotas) config.rotas = lista(args.rotas);
if (args.tol) config.tol = +args.tol;
if (args.proibida) config.proibida = args.proibida;
if (args.escopo) config.escopo = lista(args.escopo);
if (args.min) config.minimos = args.min === 'nenhum' ? {} : Object.fromEntries(lista(args.min).map(s => { const [e, n] = s.split(':'); return [e, +n]; }));

const dados = JSON.parse(fs.readFileSync(new URL('../docs/model/licencas.json', import.meta.url), 'utf8'));
const versoes = {};
for (const p of [piloto, comparar].filter(Boolean)) versoes[p] = await versaoModelo(p);
const R = montarRelatorio({ piloto, comparar, dados, config, meta: { versoes } });

if (args.json) {
  const saida = args.json === true ? `relatorio-${piloto}${comparar ? '-' + comparar : ''}.json` : args.json;
  fs.writeFileSync(saida, JSON.stringify(R, null, 2));
  console.log(`Gravado ${saida}`);
}

// ------------------------------------------------------------------ texto
const L = [];
const h = t => { L.push(''); L.push(t); L.push('-'.repeat(t.length)); };
const nomeR = r => roboById(r).nome;
const I = R.identificacao;
L.push('='.repeat(96));
L.push(comparar ? `RELATÓRIO DE VALIDAÇÃO · ${nomePiloto(piloto)} comparado com ${nomePiloto(comparar)}` : `RELATÓRIO DE VALIDAÇÃO · ${nomePiloto(piloto)}`);
L.push('='.repeat(96));

h('Identificação');
L.push(`  Versão testada       ${I.testada.nome} · ${I.testada.arquivo} · modelo de ${fmtDataHora(I.testada.versaoModelo)}`);
if (I.comparada) L.push(`  Comparada com        ${I.comparada.nome} · ${I.comparada.arquivo} · modelo de ${fmtDataHora(I.comparada.versaoModelo)}`);
L.push(`  Ambiente             ${I.ambiente}`);
L.push(`  Frota                ${I.frota}`);
L.push(`  Amostragem           ${I.amostragem.texto}`);
L.push(`  Critérios de aceite  ${I.criterios}`);
L.push(`  Escopo declarado     ${I.escopo.join('; ')}`);
L.push(`  Piloto de referência ${I.referencia}`);
L.push(`  Ferramenta           v${I.ferramenta} · pré-cálculo de ${fmtDataHora(I.preCalculo)}`);
L.push(`  Responsável          ${I.responsavel || '(em branco)'}`);

h('Veredito');
L.push(`  ${R.veredito.titulo.toUpperCase()}  [selo: ${R.veredito.selo}]`);
for (const m of R.veredito.motivos) L.push(`  - não apto: ${m}`);
for (const m of R.veredito.ressalvas) L.push(`  - ressalva: ${m}`);
L.push(`  Recomendação: ${R.veredito.recomendacao}`);
const N = R.numeros;
L.push(`  Números: ${N.aprovadas}/${N.total} aprovadas · ${N.novas ? '+' + N.novas : 0} novas · ${N.regressoes ?? '—'} regressões · ${N.testesCampo} testes em campo`);

h('1. Resumo');
for (const p of R.resumo) L.push(`  ${p}`);
if (R.foraEscopo.length) for (const i of R.foraEscopo) L.push(`  - fora do ${i.origem === 'fornecedor' ? 'escopo declarado' : 'teste (planta)'}: ${nomeR(i.robo)} · ${i.motivo}`);
if (R.bloqueado.length) {
  L.push('  Bloqueado (defeito do cérebro):');
  for (const b of R.bloqueado) L.push(`    - ${nomeR(b.robo)} · ${b.missao}${b.origem === 'minimo' ? ` (mínimo de ${b.eixo} não atendido em ${b.nivel})` : ''}`);
}

if (R.mudancas) {
  const M = R.mudancas, vA = versaoCurta(comparar), vB = versaoCurta(piloto);
  h(`2. O que mudou em relação ao ${nomePiloto(comparar).toLowerCase()}`);
  L.push(`  Combinações aprovadas (nominal): ${vA} ${M.aprovadasA}/${M.total} · ${vB} ${M.aprovadasB}/${M.total}`);
  L.push(`  Novas (${M.novas.length}): ${M.novas.map(c => `${c.robo}/${c.missao}`).join(' ') || 'nenhuma'}` + (M.corrigidas.length ? ` · das quais corrigidas (defeito na ${vA}): ${M.corrigidas.length}` : ''));
  L.push(`  Perdidas (${M.perdidas.length}): ${M.perdidas.map(c => `${c.robo}/${c.missao}`).join(' ') || 'nenhuma'}`);
  L.push(`  Limites na base comum (${M.baseComum} combinações que as duas fazem):`);
  L.push(`    ${'perturbação'.padEnd(20)}${vA.padEnd(34)}${vB.padEnd(34)}mudança`);
  for (const l of M.limites) L.push(`    ${l.nome.padEnd(20)}${l.a.padEnd(34)}${l.b.padEnd(34)}${l.mudanca}`);
  L.push(`  Regressões: ${M.nRegressoes}` + (M.regressoesCelula.length ? ` · por combinação: ${M.regressoesCelula.map(x => `${x.robo}/${x.missao} ${x.eixo} ${x.nivelA ?? '—'}→${x.nivelB}`).join('; ')}` : '') +
    (M.regressoesLimite.length ? ` · limites: ${M.regressoesLimite.join(', ')}` : ''));
}

h(`3. Limites de operação${R.base.tipo === 'comum' ? ` (base comum: ${R.base.n} combinações)` : ` (${R.base.n} combinações aprovadas)`}`);
L.push(`    ${'perturbação'.padEnd(20)}${(comparar ? versaoCurta(comparar) : '').padEnd(comparar ? 34 : 0)}${versaoCurta(piloto).padEnd(34)}referência`);
for (const l of R.limites) L.push(`    ${l.nome.padEnd(20)}${comparar ? l.comparada.texto.padEnd(34) : ''}${l.testada.texto.padEnd(34)}${l.referencia.texto}`);
if (R.limitesNovas.length) {
  L.push(`  Só as ${R.numeros.novas} combinações novas:`);
  for (const l of R.limitesNovas) L.push(`    ${l.nome.padEnd(20)}${l.testada.texto.padEnd(34)}${l.fragil ? 'mais frágil que a base' : ''}`);
}

h(`4. Falhas registradas (${R.falhas.length})`);
const MAXF = args['todas-fichas'] ? Infinity : 30;
for (const f of R.falhas.slice(0, MAXF))
  L.push(`  ${f.id}${f.nova ? ' ▲' : '  '} ${textoCombCond(f).padEnd(42)} ${textoResultadoFicha(f).padEnd(52)} ${textoCausaFicha(f)} · #${f.hash}`);
if (R.falhas.length > MAXF) L.push(`  … e mais ${R.falhas.length - MAXF} (use --todas-fichas ou --json)`);

h(`5. Plano de teste em campo (${R.planoCampo.length}${R.planoCampoTotal > R.planoCampo.length ? ` de ${R.planoCampoTotal}` : ''})`);
for (const p of R.planoCampo) L.push(`  ${p.n}. ${p.situacao}${p.ficha ? ` (${p.ficha})` : ''}\n       critério: ${p.criterio} · resultado em campo: [    ] ${p.campo}`);

h('6. O que não foi testado');
for (const t of R.naoTestado) L.push(`  - ${t}`);
h('7. Premissas e limitações');
L.push(`  ${R.premissas}`);
console.log(L.join('\n'));
