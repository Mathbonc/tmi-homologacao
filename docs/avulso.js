// Página Robô avulso (CLAUDE.md 4.2, design-referencia/Avulso.dc.html): montar um robô fora da frota
// e rodar as 7 rotas ao vivo, com o cérebro escolhido e o controlador de referência, num Web Worker
// (montador-worker.js). Separa defeito do cérebro de corpo que ninguém consegue pilotar.
import { MISSIONS, missionById } from './core/warehouse.js';
import { BASES, PARTS } from './core/parts.js';
import { drawRobot } from './core/draw.js';
import { TODOS_CEREBROS } from './core/pilots.js';
import { calcularMontagem, conferirMontagem } from './core/montador.js';
import { CONDICOES, CLASSES_ROBO, ROBOS, classificar, condById, SEED0 } from './core/licenca.js';
import { nomePiloto } from './core/relatorio.js';
import { iniciarEstado, aoMudar } from './ui/estado.js';
import { montarNav } from './ui/nav.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROTAS = MISSIONS.map(m => m.id);
const REPS = 6;
const juntar = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];

const estado = iniciarEstado();
montarNav('avulso');

const EXEMPLOS = [
  { nome: 'Retângulo: 1 direcional + 3 bobas', spec: { base: 'retangulo', pecas: { fe: 'direcional', fd: 'boba', te: 'boba', td: 'boba' } } },
  { nome: 'Triciclo: direcional + 2 comuns', spec: { base: 'triciclo', pecas: { f: 'direcional', te: 'comum', td: 'comum' } } },
  { nome: 'Disco: 2 omni + 1 boba', spec: { base: 'disco', pecas: { a: 'omni', b: 'omni', c: 'boba' } } }
];
const M = { base: 'retangulo', pecas: { ...EXEMPLOS[0].spec.pecas }, cond: 'nominal', piloto: estado.cerebro, worker: null, res: null };
const spec = () => ({ base: M.base, pecas: Object.fromEntries(Object.entries(M.pecas).filter(([, t]) => t)) });

// ---------------------------------------------------------------- montagem
function montar() {
  $('exemplos').innerHTML = '<span>Exemplos:</span>' + EXEMPLOS.map((e, i) => `<button data-i="${i}">${esc(e.nome)}</button>`).join('');
  $('exemplos').onclick = ev => {
    const b = ev.target.closest('[data-i]'); if (!b) return;
    const e = EXEMPLOS[+b.dataset.i]; M.base = e.spec.base; M.pecas = { ...e.spec.pecas }; renderMontagem();
  };
  $('base').innerHTML = Object.entries(BASES).map(([k, b]) => `<option value="${k}">${esc(b.nome)}</option>`).join('');
  $('base').onchange = () => { M.base = $('base').value; M.pecas = {}; renderMontagem(); };
  $('slots').onchange = ev => { const s = ev.target.dataset.slot; if (s) { M.pecas[s] = ev.target.value; renderMontagem(); } };
  $('sel-cerebro').innerHTML = TODOS_CEREBROS.map(p => `<option value="${p}">${esc(nomePiloto(p))}</option>`).join('');
  // escolha local: não muda a configuração do teste nas outras páginas
  $('sel-cerebro').onchange = () => { M.piloto = $('sel-cerebro').value; };
  $('sel-cond').innerHTML = CONDICOES.map(c => `<option value="${c.id}">${esc(c.rotulo)}</option>`).join('');
  $('sel-cond').onchange = () => { M.cond = $('sel-cond').value; };
  $('rodar').onclick = rodar;
  renderMontagem();
}
aoMudar(() => { renderMontagem(); if (M.res) renderResultado(); });

function renderMontagem() {
  $('base').value = M.base;
  $('sel-cerebro').value = M.piloto;
  $('sel-cond').value = M.cond;
  const base = BASES[M.base];
  $('slots').innerHTML = base.slots.map(s => `<label>${esc(s.nome)}<select data-slot="${s.id}"><option value="">vazio</option>` +
    s.aceita.map(t => `<option value="${t}"${M.pecas[s.id] === t ? ' selected' : ''}>${esc(PARTS[t].nome)}</option>`).join('') + '</select></label>').join('');
  const conf = conferirMontagem(spec());
  const cv = $('cv-robo'), g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (conf.ok) { g.translate(cv.width / 2, cv.height / 2); g.rotate(-Math.PI / 2); drawRobot(g, conf.body, 160); g.setTransform(1, 0, 0, 1, 0, 0); }
  if (!conf.ok) $('classe').innerHTML = `<span class="alerta">${esc(conf.msg)}</span>`;
  else {
    const igual = ROBOS.find(r => JSON.stringify(r.spec) === JSON.stringify(spec()));
    const foraEscopo = !estado.config.escopo.includes(conf.classe);
    $('classe').innerHTML = `<div class="suave">Classe identificada</div><b>${esc(CLASSES_ROBO[conf.classe].replace(/ \(.*\)$/, ''))}</b>` +
      `<div class="suave">fora do escopo declarado? ${foraEscopo ? '<b>sim</b>' : 'não'}</div>` +
      (igual?.frota ? `<div class="suave">é o ${esc(igual.nome)}, da frota</div>` : '') +
      (conf.aviso ? `<div class="alerta">${esc(conf.aviso)}</div>` : '');
  }
  $('rodar').disabled = !conf.ok || !!M.worker;
}

// ---------------------------------------------------------------- cálculo ao vivo
function rodar() {
  const s = spec(), p = M.piloto, conds = [M.cond], pilotos = [p, 'especialista'];
  if (!conferirMontagem(s).ok) return;
  M.res = null;
  $('rodar').disabled = true;
  $('progresso').hidden = false;
  $('res-selo').hidden = true; $('res-tabela').innerHTML = ''; $('res-rodape').hidden = true;
  $('res-frase').textContent = 'Calculando… a página continua respondendo.';
  const t0 = performance.now();
  const progresso = (f, t) => { $('barra-prog').style.width = `${Math.round(100 * f / t)}%`; $('res-sub').textContent = `${f} de ${t} corridas`; };
  const fim = res => {
    M.worker?.terminate?.(); M.worker = null;
    M.res = { res, spec: s, piloto: p, cond: M.cond, segundos: (performance.now() - t0) / 1000 };
    $('progresso').hidden = true;
    renderMontagem(); renderResultado();
  };
  const erro = msg => { M.worker?.terminate?.(); M.worker = null; $('progresso').hidden = true; $('res-frase').textContent = `Erro no cálculo: ${msg}`; renderMontagem(); };
  progresso(0, pilotos.length * ROTAS.length * REPS);
  let w = null;
  try { w = new Worker(new URL('./montador-worker.js', import.meta.url), { type: 'module' }); } catch { w = null; }
  if (w) {
    M.worker = w;
    w.onmessage = ({ data: d }) => d.tipo === 'progresso' ? progresso(d.feitas, d.total) : d.tipo === 'fim' ? fim(d.res) : erro(d.msg);
    w.onerror = e => { e.preventDefault?.(); w.terminate(); M.worker = null; aquiMesmo(); };   // Worker de módulo sem suporte
    w.postMessage({ spec: s, conds, reps: REPS, pilotos });
  } else aquiMesmo();
  function aquiMesmo() {
    M.worker = { terminate() {} };
    calcularMontagem({ spec: s, conds, reps: REPS, pilotos, aoProgresso: progresso, pausa: () => new Promise(r => setTimeout(r, 0)) }).then(fim, e => erro(e.message));
  }
}

const ESTADO_CLS = { liberado: 'ok', testar: 'ressalva', defeito: 'defeito', limite: 'limite' };
function renderResultado() {
  const { res, piloto: p, cond, segundos } = M.res;
  const opc = { tol: estado.config.tol, proibida: estado.config.proibida };
  const b = res[p][cond], e = res.especialista[cond];
  const cls = Object.fromEntries(ROTAS.map(m => [m, classificar(b[m], e[m], opc)]));
  const def = ROTAS.filter(m => cls[m] === 'defeito'), lim = ROTAS.filter(m => cls[m] === 'limite');
  const ok = ROTAS.filter(m => cls[m] === 'liberado' || cls[m] === 'testar');
  $('res-sub').textContent = `calculado agora · ${ROTAS.length * REPS} corridas por piloto · ${segundos.toFixed(1).replace('.', ',')} s` +
    (cond !== 'nominal' ? ` · ${condById(cond).rotulo}` : '');
  const selo = $('res-selo'); selo.hidden = false;
  let frase, rodape;
  if (lim.length === ROTAS.length) {
    selo.className = 'selo fisico'; selo.textContent = 'Fora do alcance físico';
    frase = 'Nenhum piloto consegue: nem o cérebro, nem o controlador de referência. <b>O problema é o corpo, não o cérebro.</b>';
    rodape = 'Por isso, este resultado não conta como defeito de nenhum cérebro. Para o relatório, ele entra em “fora do alcance físico”.';
  } else if (def.length) {
    selo.className = 'selo nao'; selo.textContent = `Defeito do cérebro em ${def.length} rota${def.length > 1 ? 's' : ''}`;
    frase = `A referência pilota este corpo em ${juntar(def.map(m => `<span class="mono">${m}</span>`))}, e o ${esc(nomePiloto(p).toLowerCase())} não. <b>O problema é o cérebro, não o corpo.</b>`;
    rodape = 'Corridas com as mesmas sementes do pré-cálculo (' + SEED0 + '–' + (SEED0 + REPS - 1) + ') para os dois pilotos.' + (lim.length ? ` Em ${juntar(lim)}, nem a referência consegue (limite físico).` : '');
  } else if (lim.length) {
    selo.className = 'selo ressalva'; selo.textContent = `Pilota onde é possível (${ok.length} de ${ROTAS.length} rotas)`;
    frase = `O ${esc(nomePiloto(p).toLowerCase())} pilota em todas as rotas em que a referência consegue. Em ${juntar(lim.map(m => `<span class="mono">${m}</span>`))}, ninguém consegue (limite físico).`;
    rodape = 'As rotas em limite físico não contam como defeito do cérebro.';
  } else {
    selo.className = 'selo apto'; selo.textContent = `Pilota nas ${ROTAS.length} rotas`;
    frase = `O ${esc(nomePiloto(p).toLowerCase())} pilota este corpo em todas as rotas, como a referência.`;
    rodape = `Corridas com as mesmas sementes do pré-cálculo (${SEED0}–${SEED0 + REPS - 1}) para os dois pilotos. Robô fora da frota: não entra no relatório da planta.`;
  }
  $('res-frase').innerHTML = frase;
  $('res-rodape').hidden = false; $('res-rodape').textContent = rodape;
  const tip = m => `${missionById(m).nome}\n${nomePiloto(p)}: ${b[m].ok}/${b[m].n} chegaram\nReferência: ${e[m].ok}/${e[m].n}`;
  $('res-tabela').innerHTML = `<thead><tr><th scope="col" style="width:23%;text-align:left">Piloto</th>${ROTAS.map(m => `<th scope="col" style="width:11%" class="mono">${m}</th>`).join('')}</tr></thead><tbody>` +
    `<tr><th scope="row">${esc(nomePiloto(p))}</th>${ROTAS.map(m => {
      const est = ESTADO_CLS[cls[m]];
      return `<td><span class="cel estatica ${est}" title="${esc(tip(m))}">${est === 'ok' || est === 'limite' ? '' : `${b[m].ok}/${b[m].n}`}</span></td>`;
    }).join('')}</tr>` +
    `<tr><th scope="row">Referência</th>${ROTAS.map(m => `<td class="ref" title="${esc(tip(m))}">${e[m].ok}/${e[m].n}</td>`).join('')}</tr></tbody>`;
}

montar();
