// Página Validação (CLAUDE.md 4.2, design-referencia/Main.dc.html): configuração do teste na barra
// lateral; veredito, quatro números e aviso; grade robô × rota que só destaca exceções; painel fixo
// da combinação com replay, rastros e link da corrida. O cálculo vem de core/; aqui só se desenha.
import { MISSIONS, WAREHOUSE, missionById } from './core/warehouse.js';
import { Run, PASSO_OBSTACULO, PASSO_EMPURRAO } from './core/episode.js';
import { DT } from './core/physics.js';
import { drawWarehouse, drawPath, drawTrail, drawRobotAt, drawTarget, viewFor, C } from './core/draw.js';
import { loadPilot, TODOS_CEREBROS } from './core/pilots.js';
import { FLEET } from './core/parts.js';
import {
  roboById, corpoDe, condById, CONDICOES, EIXOS, idCondicao, GRAVIDADES, GRAV_TEXTO, CLASSES_ROBO, PROIBIDAS,
  piorGravidade, seMantem
} from './core/licenca.js';
import { montarRelatorio, estadosDaGrade, nomePiloto, versaoCurta, nomeCurtoRobo, NOME_PERT, ICONE_GRAV } from './core/relatorio.js';
import { iniciarEstado, definir, aoMudar, linkPara, VERSAO_ANTERIOR } from './ui/estado.js';
import { montarNav } from './ui/nav.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmtNum = x => String(x).replace('.', ',');
const fmtT = s => s.toFixed(1).replace('.', ',') + ' s';
const juntar = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];
const ROTAS = MISSIONS.map(m => m.id), FROTA = FLEET.map(f => f.id);

// Paleta do galpão no visual novo (só nesta página; o experimento continua com a dele).
Object.assign(C, { floor: '#E7E5DF', floorZone: '#DEDCD5', rack: '#3A4A5C', rackEdge: '#2C3846', route: '#1F6FB2',
                   trail: '#174E80', goal: '#2E7D4F', body: '#E08A2E', bodyEdge: '#8A5A12' });
const COR_PERT = '#C2410C';
const COR_G = { ok: '#2E7D4F', quase: '#B8860B', travou: '#8A6D1A', raspao: '#C2410C', grave: '#7E2614' };
const TEXTO_G = { ok: 'chegou', quase: 'chegou (quase-acidente)', travou: 'travou (tempo esgotado)', raspao: 'bateu (raspão)', grave: 'colisão grave' };

const estado = iniciarEstado();
montarNav('validacao');
let L = null;        // pré-cálculo (licencas.json)
let R = null;        // relatório da configuração atual
let G = null;        // estados da grade na condição exibida
const UI = { piloto: 'testada', chavePainel: '' };

// ---------------------------------------------------------------- nomes
const rotuloVersao = (p, papel) => nomePiloto(p) +
  (papel === 'testada' && VERSAO_ANTERIOR[p] ? ' (atualização)' : '') +
  (papel === 'comparada' && VERSAO_ANTERIOR[estado.cerebro] === p ? ' (instalado hoje)' : '');
const idPiloto = papel => papel === 'testada' ? estado.cerebro : papel === 'comparada' ? estado.comparar : 'especialista';
const curtoRota = m => m.nome.replace(/Doca (\d) → Estação (\w).*/, 'D$1→$2') + (m.costas ? ' ↺' : '');
const nomeRotaLongo = m => m.nome.replace(' (de costas)', ', de costas');
const rotuloCond = id => condById(id).rotulo;
const celula = (p, r, m, cond = estado.cond) => L.pilotos[p]?.[cond]?.[r]?.[m];

// ---------------------------------------------------------------- início
async function iniciar() {
  try {
    const resp = await fetch('model/licencas.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    L = await resp.json();
  } catch (e) {
    $('carregando').textContent = `Não consegui ler model/licencas.json (${e.message}). Abra a página pelo servidor local (cd docs && python -m http.server 8000).`;
    return;
  }
  $('carregando').hidden = true;
  for (const el of document.querySelectorAll('.cabecalho, .numeros, .lado')) el.hidden = false;
  montarLateral();
  montarSeletorCond();
  if (!estado.sel.robo) selecionarPadrao();
  render();
  // link de uma corrida (com semente): já reproduz
  if (estado.sel.robo && estado.sel.k != null) replay();
}

// hash mudado por fora (link colado, voltar do navegador): se traz a corrida, já reproduz
aoMudar((e, origem) => {
  if (!L) return;
  if (origem === 'hash') player.parar();
  render();
  if (origem === 'hash' && estado.sel.robo && estado.sel.k != null) replay();
});

// ---------------------------------------------------------------- barra lateral
function opcoes(sel, itens, valor) {
  sel.innerHTML = itens.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
  sel.value = valor;
}

function montarLateral() {
  $('sel-cerebro').onchange = ev => {
    const p = ev.target.value;
    UI.piloto = 'testada';
    definir({ cerebro: p, comparar: VERSAO_ANTERIOR[p] && L.pilotos[VERSAO_ANTERIOR[p]] ? VERSAO_ANTERIOR[p] : null });
  };
  $('sel-comparar').onchange = ev => { if (UI.piloto === 'comparada') UI.piloto = 'testada'; definir({ comparar: ev.target.value || null }); };

  $('robos').innerHTML = FROTA.map(r => `<label><input type="checkbox" value="${r}"> ${esc(nomeCurtoRobo(r))}</label>`).join('');
  $('robos').onchange = () => definir({ config: { robos: [...$('robos').querySelectorAll('input:checked')].map(i => i.value) } });
  $('rotas').innerHTML = MISSIONS.map(m => `<button class="rota" data-m="${m.id}" title="${esc(m.nome)}">${m.id}</button>`).join('');
  $('rotas').onclick = ev => {
    const b = ev.target.closest('.rota'); if (!b) return;
    const atuais = new Set(estado.config.rotas);
    atuais.has(b.dataset.m) ? atuais.delete(b.dataset.m) : atuais.add(b.dataset.m);
    definir({ config: { rotas: ROTAS.filter(m => atuais.has(m)) } });
  };

  opcoes($('sel-tol'), [[0.9, '90%'], [0.8, '80%'], [0.65, '65%'], [0.5, '50%']], estado.config.tol);
  $('sel-tol').onchange = ev => definir({ config: { tol: +ev.target.value } });
  opcoes($('sel-proibida'), Object.entries(PROIBIDAS).map(([k, t]) => [k, k === 'colisao' ? 'qualquer colisão' : k === 'quase' ? 'colisão ou quase-acidente' : t]), estado.config.proibida);
  $('sel-proibida').onchange = ev => definir({ config: { proibida: ev.target.value } });
  for (const eixo of ['ruido', 'atraso']) {
    const e = EIXOS.find(x => x.id === eixo);
    const sel = $(`sel-min-${eixo}`);
    opcoes(sel, [['', 'nenhum'], ...e.niveis.map(n => [n, e.fmt(n)])], estado.config.minimos[eixo] ?? '');
    sel.onchange = () => {
      const minimos = { ...estado.config.minimos };
      if (sel.value) minimos[eixo] = +sel.value; else delete minimos[eixo];
      definir({ config: { minimos } });
    };
  }
  const NOME_ESCOPO = { diferencial: 'Tração diferencial', carro: 'Direção com eixo fixo (carro)', puxado: 'Puxados por roda direcional', holonomico: 'Holonômicos (omni, mecanum)' };
  $('escopo').innerHTML = Object.keys(CLASSES_ROBO).map(k => `<label title="${esc(CLASSES_ROBO[k])}"><input type="checkbox" value="${k}"> ${NOME_ESCOPO[k]}</label>`).join('');
  $('escopo').onchange = () => definir({ config: { escopo: [...$('escopo').querySelectorAll('input:checked')].map(i => i.value) } });
}

function atualizarLateral() {
  const cs = TODOS_CEREBROS.filter(p => L.pilotos[p]);
  opcoes($('sel-cerebro'), cs.map(p => [p, rotuloVersao(p, 'testada')]), estado.cerebro);
  opcoes($('sel-comparar'), [['', 'Nenhuma (validar só esta versão)'], ...cs.filter(p => p !== estado.cerebro).map(p => [p, rotuloVersao(p, 'comparada')])], estado.comparar || '');
  const c = estado.config;
  for (const i of $('robos').querySelectorAll('input')) i.checked = c.robos.includes(i.value);
  $('cont-robos').textContent = `Robôs da frota · ${c.robos.length} de ${FROTA.length}`;
  for (const b of $('rotas').querySelectorAll('.rota')) b.setAttribute('aria-pressed', c.rotas.includes(b.dataset.m));
  $('cont-rotas').textContent = `Rotas usadas · ${c.rotas.length} de ${ROTAS.length}`;
  $('sel-tol').value = c.tol; $('sel-proibida').value = c.proibida;
  $('sel-min-ruido').value = c.minimos.ruido ?? ''; $('sel-min-atraso').value = c.minimos.atraso ?? '';
  for (const i of $('escopo').querySelectorAll('input')) i.checked = c.escopo.includes(i.value);
  $('gerar').href = linkPara('relatorio.html');
}

// ---------------------------------------------------------------- condição
const temCond = id => [estado.cerebro, estado.comparar, 'especialista'].filter(Boolean).every(p => FROTA.every(r => L.pilotos[p]?.[id]?.[r]));
function montarSeletorCond() {
  $('sel-cond').onchange = ev => { player.parar(); definir({ cond: ev.target.value, sel: estado.sel.robo ? { cond: ev.target.value, k: null } : null }); };
}
function atualizarSeletorCond() {
  const sel = $('sel-cond');
  let h = '<option value="nominal">Nominal</option>';
  for (const e of EIXOS) {
    const ids = e.niveis.map(n => idCondicao(e, n)).filter(temCond);
    if (!ids.length) continue;
    if (e.binario) { h += `<option value="${ids[0]}">${esc(e.nome)}</option>`; continue; }
    h += `<optgroup label="${esc(e.nome)}">` + ids.map(id => `<option value="${id}">${esc(rotuloCond(id))}</option>`).join('') + '</optgroup>';
  }
  sel.innerHTML = h;
  if (!temCond(estado.cond)) estado.cond = 'nominal';
  sel.value = estado.cond;
}

// ---------------------------------------------------------------- render geral
function render() {
  atualizarLateral();
  atualizarSeletorCond();
  R = montarRelatorio({ piloto: estado.cerebro, comparar: estado.comparar, dados: L, config: estado.config });
  G = estadosDaGrade({ dados: L, rel: R, cond: estado.cond });
  renderCabecalho();
  renderGrade();
  renderPainel();
}

function renderCabecalho() {
  const vA = estado.comparar ? versaoCurta(estado.comparar) : null;
  $('tipo').textContent = estado.comparar ? 'Atualização de software · comparação de versões' : 'Validação de uma versão';
  $('titulo').textContent = estado.comparar ? `${nomePiloto(estado.cerebro)} comparado com o ${nomePiloto(estado.comparar).toLowerCase()}` : nomePiloto(estado.cerebro);
  const v = R.veredito;
  $('selo').textContent = v.selo;
  $('selo').className = 'selo ' + v.codigo;
  $('selo').title = [...v.motivos, ...v.ressalvas].join('\n') || 'Todas as combinações da planta dentro, mínimos atendidos, nada a testar em campo.';

  const N = R.numeros;
  $('n-aprovadas').textContent = `${N.aprovadas}/${N.total}`;
  if (estado.comparar) {
    $('n-novas').textContent = N.novas ? `+${N.novas}` : '0';
    $('n-novas').className = 'v' + (N.novas ? ' melhor' : '');
    $('r-novas').textContent = 'combinações novas' + (N.novas ? ` (${descNovas(R.mudancas.novas)})` : '');
    $('n-regressoes').textContent = N.regressoes;
    $('n-regressoes').className = 'v' + (N.regressoes ? ' pior' : '');
    $('r-regressoes').textContent = `regressões no que a ${vA} já fazia`;
    $('n-regressoes').parentElement.title = N.regressoes ? regressoesTexto() : 'Nenhuma combinação perdida, nenhum limite pior na base comum.';
  } else {
    $('n-novas').textContent = '—'; $('n-novas').className = 'v';
    $('r-novas').textContent = 'combinações novas (sem versão comparada)';
    $('n-regressoes').textContent = '—'; $('n-regressoes').className = 'v';
    $('r-regressoes').textContent = 'regressões (sem versão comparada)';
    $('n-regressoes').parentElement.title = '';
  }
  $('n-campo').textContent = N.testesCampo;
  $('n-campo').parentElement.title = R.planoCampo.map(p => `${p.n}. ${p.situacao}`).join('\n');

  // aviso em faixa
  const av = $('aviso');
  const lim = `<a href="${esc(linkPara('limites.html'))}">Ver em Limites de operação →</a>`;
  if (v.codigo === 'nao') {
    av.className = 'aviso nao'; av.hidden = false;
    av.innerHTML = `<b>Não apto:</b><span>${esc(juntar(v.motivos))}.</span><a href="${esc(linkPara('relatorio.html'))}">Ver no relatório →</a>`;
  } else if (v.codigo === 'ressalva') {
    av.className = 'aviso ressalva'; av.hidden = false;
    const frageis = R.limitesNovas.filter(l => l.fragil);
    if (frageis.length) {
      const partes = frageis.map(l => l.testada.limite === 0
        ? `com ${NOME_PERT[l.eixo] === 'saída virada' ? 'a saída virada' : NOME_PERT[l.eixo]}, falham já a <b class="mono">${esc(EIXOS.find(e => e.id === l.eixo).fmt(EIXOS.find(e => e.id === l.eixo).niveis[0]))}</b>`
        : `com ${NOME_PERT[l.eixo]}, aguentam só até <b class="mono">${esc(EIXOS.find(e => e.id === l.eixo).fmt(l.testada.limite))}</b>`);
      av.innerHTML = `<b>Antes de usar as rotas novas:</b><span>As ${R.numeros.novas} combinações que a ${esc(versaoCurta(estado.cerebro))} passou a fazer são frágeis: ${partes.join('; ')}. Testar em campo primeiro.</span>${lim}`;
    } else {
      av.innerHTML = `<b>Antes de liberar:</b><span>${esc(v.ressalvas.join('; '))}. ${esc(v.recomendacao)}</span><a href="${esc(linkPara('relatorio.html'))}">Ver o plano de teste →</a>`;
    }
  } else av.hidden = true;
}

// "carro e empilhadeira de costas" / "carro em m2, m3"
function descNovas(novas) {
  const robos = [...new Set(novas.map(c => c.robo))].map(r => nomeCurtoRobo(r).toLowerCase());
  const rotas = [...new Set(novas.map(c => c.missao))];
  return juntar(robos) + (rotas.every(m => missionById(m).costas) ? ' de costas' : ` em ${rotas.join(', ')}`);
}
function regressoesTexto() {
  const M = R.mudancas;
  return [...M.perdidas.map(c => `perdida: ${nomeCurtoRobo(c.robo)} ${c.missao}`),
    ...M.regressoesLimite.map(e => `limite pior: ${NOME_PERT[e]}`),
    ...M.regressoesCelula.map(x => `${nomeCurtoRobo(x.robo)} ${x.missao}: ${NOME_PERT[x.eixo]} falha em ${x.nivelB}`)].join('\n');
}

// ---------------------------------------------------------------- grade
const NOME_ESTADO = { ok: 'aprovado', melhorou: 'melhorou', piorou: 'piorou', ressalva: 'testar em campo', defeito: 'defeito do cérebro', limite: 'limite físico (nenhum piloto consegue)', fora: 'fora do teste' };

function renderGrade() {
  const tab = $('grade');
  if (!G) { tab.innerHTML = '<tbody><tr><td>Sem pré-cálculo desta condição.</td></tr></tbody>'; return; }
  const vA = estado.comparar ? versaoCurta(estado.comparar) : null;
  const foraR = Object.fromEntries(R.foraEscopo.map(i => [i.robo, i]));
  let h = '<thead><tr><th scope="col" class="robo" style="text-align:left">Robô</th>' +
    MISSIONS.map(m => `<th scope="col" class="col" title="${esc(m.nome)}"><span class="mono">${m.id}</span><small>${esc(curtoRota(m))}</small></th>`).join('') + '</tr></thead><tbody>';
  for (const r of FROTA) {
    const fr = foraR[r];
    h += `<tr${fr ? ' class="fora"' : ''}><th scope="row"${fr ? ` title="${esc(fr.motivo)}"` : ''}>${esc(roboById(r).nome)}</th>`;
    for (const m of ROTAS) {
      const c = G[r][m];
      const sel = estado.sel.robo === r && estado.sel.missao === m;
      const tip = `${roboById(r).nome} · ${missionById(m).nome}\n${NOME_ESTADO[c.estado]}` +
        (c.estado === 'melhorou' || c.estado === 'piorou' ? ` desde a ${vA}` : '') +
        (c.minimo ? ' (não aguenta o nível mínimo exigido)' : '') +
        (c.estado === 'fora' ? (fr ? `: ${fr.motivo}` : ': rota não usada na planta') : '') +
        `\n${nomePiloto(estado.cerebro)}: ${c.b.ok}/${c.b.n} chegaram` + (c.a ? `\n${nomePiloto(estado.comparar)}: ${c.a.ok}/${c.a.n}` : '') +
        `\nReferência: ${c.e.ok}/${c.e.n}` + (c.gravidade !== 'ok' ? `\nPior caso: ${GRAV_TEXTO[c.gravidade]}` : '');
      h += `<td><button class="cel ${c.estado}${sel ? ' sel' : ''}" data-r="${r}" data-m="${m}" title="${esc(tip)}" aria-label="${esc(tip.split('\n').slice(0, 2).join(': '))}">${esc(c.rotulo)}</button></td>`;
    }
    h += '</tr>';
  }
  tab.innerHTML = h + '</tbody>';
  tab.onclick = ev => {
    const b = ev.target.closest('.cel'); if (!b) return;
    selecionar(b.dataset.r, b.dataset.m);
  };
  const itens = [['ok', 'aprovado', 'background:var(--ok)']];
  if (vA) itens.push(['melhorou', `melhorou desde a ${vA}`, 'background:var(--melhor-fundo);border:1.5px solid var(--melhor-borda)'],
                     ['piorou', `piorou desde a ${vA}`, 'background:var(--pior-fundo);border:1.5px solid var(--pior-borda)']);
  itens.push(['ressalva', 'testar em campo', 'background:var(--ressalva-forte)'], ['defeito', 'defeito do cérebro', 'background:var(--defeito)'],
             ['limite', 'limite físico (nenhum piloto consegue)', 'background:var(--limite)']);
  $('legenda').innerHTML = itens.map(([, t, s]) => `<span><i class="lg" style="${s}"></i>${esc(t)}</span>`).join('') +
    `<span title="Pior caso nas corridas do cérebro">${Object.entries(ICONE_GRAV).map(([g, i]) => `${i} ${GRAV_TEXTO[g]}`).join(' · ')}</span>`;
  $('rodape-grade').textContent = (estado.cond !== 'nominal' ? `Condição: ${rotuloCond(estado.cond)} (todos os pilotos recebem a mesma perturbação). ` : '') +
    `${L.reps} corridas por combinação, sementes ${L.seed0}–${L.seed0 + L.reps - 1}.`;
}

function kPadrao(r, m, papel = 'testada') {
  const cel = celula(idPiloto(papel), r, m);
  if (!cel) return 0;
  const i = cel.runs.findIndex(([gi]) => !['ok', 'quase'].includes(GRAVIDADES[gi]));
  return i >= 0 ? i : 0;
}
function selecionar(r, m) {
  player.parar();
  UI.piloto = 'testada';
  definir({ sel: { robo: r, missao: m, cond: estado.cond, k: kPadrao(r, m) } });
}
// sem seleção no link: a primeira exceção da grade nominal (ex.: Carro · m6 numa atualização)
function selecionarPadrao() {
  const rel = montarRelatorio({ piloto: estado.cerebro, comparar: estado.comparar, dados: L, config: estado.config });
  const g = estadosDaGrade({ dados: L, rel, cond: estado.cond });
  if (!g) return;
  for (const est of ['melhorou', 'piorou', 'defeito', 'ressalva'])
    for (const r of FROTA) for (const m of ROTAS) if (g[r][m].estado === est) { estado.sel = { robo: r, missao: m, cond: estado.cond, k: null }; history.replaceState(null, '', linkPara('validacao.html', estado.sel)); return; }
}

// ---------------------------------------------------------------- painel da combinação
function renderPainel() {
  const { robo: r, missao: m } = estado.sel;
  const tem = r && celula(estado.cerebro, r, m);
  $('painel-vazio').hidden = !!tem;
  $('painel-cel').hidden = !tem;
  if (!tem) { player.limpar(); return; }
  if (UI.piloto === 'comparada' && !estado.comparar) UI.piloto = 'testada';
  const mis = missionById(m);
  $('p-titulo').innerHTML = `${esc(roboById(r).nome)} · <span class="mono">${m}</span> ${esc(nomeRotaLongo(mis))}`;
  $('p-cond').textContent = estado.cond !== 'nominal' ? `Condição: ${rotuloCond(estado.cond)}` : '';

  const opc = { tol: R.aplicada.tol, proibida: R.aplicada.proibida };
  const papeis = [...(estado.comparar ? ['comparada'] : []), 'testada', 'referencia'];
  const cA = estado.comparar ? celula(estado.comparar, r, m) : null;
  $('p-pilotos').innerHTML = papeis.map(papel => {
    const p = idPiloto(papel), cel = celula(p, r, m);
    const mantem = seMantem(cel, opc.tol, opc.proibida);
    let cls = '';
    if (papel !== 'referencia' && !mantem) cls = 'falha';
    else if (papel === 'testada' && cA && !seMantem(cA, opc.tol, opc.proibida)) cls = 'melhor';
    const g = piorGravidade(cel);
    return `<tr><th scope="row">${esc(papel === 'referencia' ? 'Referência' : nomePiloto(p))}</th><td class="mono ${cls}">${cel.ok}/${cel.n}</td><td>${g === 'ok' ? '—' : esc(GRAV_TEXTO[g])}</td></tr>`;
  }).join('');

  $('b-pilotos').innerHTML = papeis.map(papel => `<button class="botao" data-papel="${papel}" aria-pressed="${UI.piloto === papel}">${esc(papel === 'referencia' ? 'referência' : versaoCurta(idPiloto(papel)))}</button>`).join('');
  $('b-pilotos').onclick = ev => {
    const b = ev.target.closest('[data-papel]'); if (!b) return;
    UI.piloto = b.dataset.papel;
    player.parar();
    renderPainel();
  };

  // corridas da combinação, para o piloto escolhido
  const pSel = idPiloto(UI.piloto), celSel = celula(pSel, r, m);
  const k = estado.sel.k ?? 0;
  $('p-corridas').innerHTML = `<span>Corrida:</span>` + celSel.runs.map(([gi, t], i) => {
    const g = GRAVIDADES[gi];
    return `<button class="semente" data-k="${i}" aria-pressed="${i === k}" title="${esc(`${TEXTO_G[g]} · ${fmtT(t)}`)}"><i style="background:${COR_G[g]}"></i>${L.seed0 + i}</button>`;
  }).join('');
  $('p-corridas').onclick = ev => {
    const b = ev.target.closest('.semente'); if (!b) return;
    definir({ sel: { k: +b.dataset.k } });
    replay();
  };
  $('p-sementes').innerHTML = `Sementes <span class="mono">${L.seed0}–${L.seed0 + L.reps - 1}</span> · mesmas para ${papeis.length === 3 ? 'os três' : 'os dois'} pilotos`;
  $('b-play').onclick = () => replay();
  $('b-rastros').onclick = () => rastros(pSel);
  $('b-link').onclick = copiarLink;

  // painel novo (outra combinação, condição ou versão): mostra a rota e a saída
  const chave = [estado.cerebro, estado.comparar, r, m, estado.cond, UI.piloto, k].join('|');
  if (chave !== UI.chavePainel) {
    UI.chavePainel = chave;
    if (!player.run || player.run.world.done) player.preview(r, mis, k);
  }
}

async function copiarLink() {
  const url = new URL(linkPara('validacao.html', { ...estado.sel, cond: estado.cond, k: estado.sel.k ?? 0 }), location.href).href;
  try { await navigator.clipboard.writeText(url); $('p-status').textContent = 'Link copiado: abre esta combinação, nesta condição, nesta corrida.'; }
  catch { $('p-status').innerHTML = `Copie o link: <span class="mono">${esc(url)}</span>`; }
}

// corrida k: mesma semente e mesmas opções do pré-cálculo → mesma corrida
async function novaCorrida(p, r, m, k, cond = estado.cond) {
  const pilot = await loadPilot(p);
  return new Run(corpoDe(r), missionById(m), L.seed0 + k, pilot, undefined, condById(cond).opts);
}
// confere com o pré-cálculo (mostrar, não esconder)
function conferir(p, r, m, k, res) {
  const [gi, t] = celula(p, r, m).runs[k];
  return res.gravidade === GRAVIDADES[gi] && Math.abs(res.t - t) < 0.01 ? null
    : `este navegador reproduziu com outro resultado (${TEXTO_G[res.gravidade]} · ${fmtT(res.t)}; pré-cálculo: ${TEXTO_G[GRAVIDADES[gi]]} · ${fmtT(t)})`;
}

async function replay() {
  const { robo: r, missao: m } = estado.sel;
  if (!r) return;
  const k = estado.sel.k ?? 0, p = idPiloto(UI.piloto);
  player.parar();
  $('p-status').textContent = 'Carregando…';
  let run;
  try { run = await novaCorrida(p, r, m, k); }
  catch (e) { $('p-status').textContent = 'Erro ao carregar o piloto: ' + e.message; return; }
  const rotulo = `${UI.piloto === 'referencia' ? 'Referência' : versaoCurta(p)} · semente ${L.seed0 + k}`;
  player.play(run, corpoDe(r), rotulo, res => {
    const aviso = conferir(p, r, m, k, res);
    if (aviso) $('p-status').innerHTML += `<br><span class="alerta">⚠ ${esc(aviso)}</span>`;
  });
}

// ---------------------------------------------------------------- todos os rastros
const DESFECHO = { ok: 'chegou', quase: 'chegou', travou: 'tempo', raspao: 'bateu', grave: 'bateu' };
const diverge = cel => new Set(cel.runs.map(([gi]) => DESFECHO[GRAVIDADES[gi]])).size > 1;

async function rastros(p) {
  const r = estado.sel.robo;
  player.parar();
  $('p-status').textContent = 'Rodando as corridas…';
  await new Promise(res => setTimeout(res, 20));
  const trilhas = [], avisos = [], porRota = [];
  try {
    for (const m of ROTAS) {
      const cel = celula(p, r, m), div = diverge(cel);
      const ks = div ? [...Array(cel.n).keys()] : [0];
      const res1 = [];
      for (const k of ks) {
        const run = await novaCorrida(p, r, m, k);
        const res = run.runToEnd();
        trilhas.push({ trail: [...run.world.trail, [run.world.x, run.world.y]], res, w: run.world, path: run.path, missao: m, obst: run.obstaculo });
        res1.push(res);
        const a = conferir(p, r, m, k, res); if (a) avisos.push(`${m}, semente ${L.seed0 + k}: ${a}`);
      }
      porRota.push({ m, div, res: res1 });
      await new Promise(res => setTimeout(res, 0));
    }
  } catch (e) { $('p-status').textContent = 'Erro: ' + e.message; return; }
  player.mostrarRastros(trilhas, corpoDe(r), estado.sel.missao);
  $('p-rotulo').textContent = `${p === 'especialista' ? 'Referência' : versaoCurta(p)} · ${nomeCurtoRobo(r)} nas ${ROTAS.length} rotas`;
  const marca = g => `<span style="color:${COR_G[g]}">■</span>`;
  const usadas = GRAVIDADES.filter(g => trilhas.some(t => t.res.gravidade === g));
  const divergentes = porRota.filter(x => x.div).map(x => x.m);
  $('p-status').innerHTML = usadas.map(g => `${marca(g)} ${TEXTO_G[g]}`).join(' · ') +
    (divergentes.length ? ` · corridas divergem em ${divergentes.join(', ')} (todas desenhadas)` : '') +
    (avisos.length ? `<br><span class="alerta">⚠ ${esc(avisos.join('; '))}</span>` : '');
}

// ---------------------------------------------------------------- galpão animado
const cv = $('cv'), ctx = cv.getContext('2d');
const view = viewFor(WAREHOUSE, cv.width, cv.height, 6);
const VELOCIDADE = 2;
const estacaoDe = m => Object.entries(WAREHOUSE.stations).find(([, p]) => p === m.goal)?.[0];

const player = {
  run: null, body: null, mission: null, raf: 0, onEnd: null, rotulo: '', trilhas: null, prevRun: null, cond: 'nominal',

  preview(r, mission, k = 0) {
    this.parar();
    this.body = corpoDe(r); this.mission = mission; this.cond = estado.cond;
    this.prevRun = new Run(this.body, mission, L.seed0 + k, () => null, undefined, condById(estado.cond).opts);
    $('p-rotulo').textContent = `${mission.nome.replace(/ →.*/, '')} · semente ${L.seed0 + k}`;
    $('p-status').textContent = '';
    desenhar();
  },
  play(run, body, rotulo, onEnd) {
    this.parar();
    this.run = run; this.body = body; this.mission = run.mission; this.rotulo = rotulo; this.onEnd = onEnd; this.cond = estado.cond;
    let last = performance.now(), acc = 0;
    const tick = now => {
      acc += Math.min(0.1, (now - last) / 1000) * VELOCIDADE; last = now;
      while (acc >= DT && !run.world.done) { run.step(); acc -= DT; }
      desenhar();
      if (run.world.done) { this.raf = 0; const cb = this.onEnd; this.onEnd = null; cb?.(run.result()); }
      else this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  },
  mostrarRastros(trilhas, body, destaque) {
    this.parar();
    this.trilhas = trilhas; this.body = body; this.destaque = destaque; this.mission = missionById(destaque); this.cond = estado.cond;
    desenhar();
  },
  parar() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0; this.onEnd = null; this.run = null; this.trilhas = null; this.prevRun = null;
  },
  limpar() { this.parar(); this.mission = null; desenhar(); }
};

function desenhar() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  const m = player.mission;
  drawWarehouse(ctx, WAREHOUSE, view, { highlight: m ? estacaoDe(m) : undefined });
  const run = player.run;
  if (run) {
    const w = run.world, ob = run.obstaculo;
    if (ob?.r && run.path !== run.pathOriginal) drawPath(ctx, run.pathOriginal, view, '#9aa3a9');
    drawPath(ctx, run.path, view);
    if (ob?.r) desenharObstaculo(ob, w.t - ob.t);
    drawTrail(ctx, w.trail, view, undefined, [w.x, w.y]);
    if (run.empurrao) desenharEmpurrao(run.empurrao, w.t);
    if (run.pert?.ruido && !w.done) { drawTarget(ctx, run.target, view); desenharVisto(w, run.seen); }
    drawRobotAt(ctx, player.body, w, view);
    const res = w.done ? run.result() : null;
    $('p-rotulo').textContent = `${player.rotulo} · ${fmtT(w.t * DT)}`;
    const desc = descPerturbacao(run);
    $('p-status').innerHTML = (res ? `<b class="${res.status === 'chegou' ? 'ok' : 'mal'}">${esc(TEXTO_G[res.gravidade])}</b> aos ${fmtT(res.t)}` : 'reproduzindo (2×)…') +
      (desc ? ` · ${esc(desc)}` : '') + ($('p-status').querySelector('.alerta') ? '<br>' + $('p-status').querySelector('.alerta').outerHTML : '');
  } else if (player.trilhas) {
    const dest = player.trilhas.find(t => t.missao === player.destaque);
    if (dest) drawPath(ctx, dest.path, view);
    const ordem = [...player.trilhas.filter(t => t.missao !== player.destaque), ...player.trilhas.filter(t => t.missao === player.destaque)];
    for (const tr of player.trilhas) if (tr.obst?.r) desenharObstaculo(tr.obst, 99, true);
    for (const tr of ordem) { drawTrail(ctx, tr.trail, view, COR_G[tr.res.gravidade]); drawRobotAt(ctx, player.body, tr.w, view, { ghost: true }); }
    ctx.font = `600 ${Math.round(0.16 * view.s)}px 'IBM Plex Mono', monospace`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    const rotulados = new Set(), pilha = {};
    for (const tr of ordem) {
      if (rotulados.has(tr.missao)) continue;
      rotulados.add(tr.missao);
      const [x, y] = tr.trail[tr.trail.length - 1];
      const ch = `${Math.round(x * 2)},${Math.round(y * 2)}`;
      const n = pilha[ch] = (pilha[ch] ?? -1) + 1;
      const tx = view.X(x) + 8, ty = view.Y(y) - 6 - n * 0.21 * view.s, tw = ctx.measureText(tr.missao).width;
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(tx - 3, ty - 0.17 * view.s, tw + 6, 0.19 * view.s);
      ctx.fillStyle = '#17191C'; ctx.fillText(tr.missao, tx, ty);
    }
  } else if (player.prevRun) {
    drawPath(ctx, player.prevRun.path, view);
    drawRobotAt(ctx, player.body, { ...player.prevRun.start }, view);
  }
  if (player.cond !== 'nominal' && m) {
    const txt = rotuloCond(player.cond);
    ctx.font = `600 ${Math.round(0.18 * view.s)}px 'IBM Plex Sans', sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const tw = ctx.measureText(txt).width, x0 = view.X(0) + 10, y0 = view.Y(WAREHOUSE.H) + 10;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x0 - 6, y0 - 4, tw + 12, 0.18 * view.s + 10);
    ctx.fillStyle = COR_PERT; ctx.fillText(txt, x0, y0);
  }
}

function desenharObstaculo(o, idade, fraco = false) {
  const { X, Y, s } = view;
  ctx.globalAlpha = fraco ? 0.45 : 1;
  ctx.fillStyle = C.box; ctx.strokeStyle = C.boxEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(X(o.x), Y(o.y), o.r * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
  if (!fraco && idade < 30) {
    ctx.strokeStyle = COR_PERT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(X(o.x), Y(o.y), (o.r + 0.08 + 0.004 * idade) * s, 0, Math.PI * 2); ctx.stroke();
  }
}
function desenharEmpurrao(e, t) {
  const { X, Y, s } = view;
  const x1 = e.x + e.vx * 0.8, y1 = e.y + e.vy * 0.8;
  ctx.globalAlpha = t - e.t < 40 ? 1 : 0.55;
  ctx.strokeStyle = COR_PERT; ctx.fillStyle = COR_PERT; ctx.lineWidth = Math.max(2.5, 0.04 * s);
  ctx.beginPath(); ctx.moveTo(X(e.x), Y(e.y)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
  const a = Math.atan2(-(y1 - e.y), x1 - e.x), h = 0.14 * s;
  ctx.beginPath(); ctx.moveTo(X(x1), Y(y1));
  ctx.lineTo(X(x1) - h * Math.cos(a - 0.45), Y(y1) - h * Math.sin(a - 0.45));
  ctx.lineTo(X(x1) - h * Math.cos(a + 0.45), Y(y1) - h * Math.sin(a + 0.45));
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}
function desenharVisto(w, seen) {
  const { X, Y, s } = view;
  ctx.strokeStyle = COR_PERT; ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(w.x), Y(w.y)); ctx.lineTo(X(seen.wx), Y(seen.wy)); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(X(seen.wx), Y(seen.wy), Math.max(5, 0.07 * s), 0, Math.PI * 2); ctx.stroke();
}
// o que a perturbação fez nesta corrida, curto
function descPerturbacao(run) {
  const p = run.pert;
  if (!p) return '';
  const x = [];
  if (p.giro) x.push(`saída girada ${run.giroAplicado >= 0 ? '+' : '−'}${Math.abs(Math.round(run.giroAplicado))}°`);
  if (p.empurrao) x.push(`empurrão de ${fmtNum(p.empurrao)} m/s aos ${fmtNum(PASSO_EMPURRAO * DT)} s`);
  if (p.ruido) x.push(`ruído de até ±${p.ruido}° (anel: o que o piloto recebe)`);
  if (p.atraso) x.push(`atraso de ${fmtNum(p.atraso)} s nos comandos`);
  if (p.obstaculo) {
    const o = run.obstaculo, quando = `aos ${fmtNum(PASSO_OBSTACULO * DT)} s`;
    x.push(!o ? `obstáculo surge ${quando}` : o.semEspaco ? 'o obstáculo não surgiu (robô já perto do destino)'
      : run.bloqueado ? 'obstáculo sem rota possível' : `obstáculo surgiu ${quando}; rota replanejada`);
  }
  return x.join(' · ');
}

iniciar();
