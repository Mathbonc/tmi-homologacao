// Estado compartilhado pelas quatro páginas (CLAUDE.md, seção 2).
// A configuração do teste vai na query string, igual em todas as páginas: mandar o link é mandar o
// teste. A seleção de combinação e corrida vai no hash: #robo/missao@cond:k (k = índice da semente).
// O localStorage só guarda a última configuração, como conveniência (pode não existir).
import { configPadrao, CLASSES_ROBO, ORDEM_PROIBIDA, condById, eixoById } from '../core/licenca.js';
import { FLEET } from '../core/parts.js';
import { MISSIONS } from '../core/warehouse.js';
import { TODOS_CEREBROS } from '../core/pilots.js';

// versão instalada hoje, com que cada atualização é comparada por padrão
export const VERSAO_ANTERIOR = { cerebro3v2: 'cerebro3' };
const CHAVE_LS = 'validacao.config.v1';
const FROTA = FLEET.map(f => f.id), ROTAS = MISSIONS.map(m => m.id);

export function estadoPadrao() {
  return { cerebro: 'cerebro3v2', comparar: 'cerebro3', cond: 'nominal', config: configPadrao() };
}

// ------------------------------------------------------------------ query string
const lista = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
const mesmaLista = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const fmtMin = m => Object.keys(m).length ? Object.entries(m).map(([e, n]) => `${e}:${n}`).join(',') : 'nenhum';

// Lê a configuração de uma query string. Devolve null se ela não diz nada (para cair no localStorage).
export function deQuery(search) {
  const q = new URLSearchParams(search);
  if (!q.has('cerebro')) return null;
  const e = estadoPadrao();
  e.cerebro = TODOS_CEREBROS.includes(q.get('cerebro')) ? q.get('cerebro') : e.cerebro;
  const cmp = q.get('comparar');
  e.comparar = cmp && TODOS_CEREBROS.includes(cmp) && cmp !== e.cerebro ? cmp : null;
  if (q.has('cond') && condById(q.get('cond'))) e.cond = q.get('cond');
  const c = e.config;
  if (q.has('robos')) c.robos = FROTA.filter(r => lista(q.get('robos')).includes(r));
  if (q.has('rotas')) c.rotas = ROTAS.filter(m => lista(q.get('rotas')).includes(m));
  if (q.has('tol') && +q.get('tol') > 0 && +q.get('tol') <= 1) c.tol = +q.get('tol');
  if (q.has('proibida') && ORDEM_PROIBIDA.includes(q.get('proibida'))) c.proibida = q.get('proibida');
  if (q.has('escopo')) c.escopo = Object.keys(CLASSES_ROBO).filter(k => lista(q.get('escopo')).includes(k));
  if (q.has('min')) {
    c.minimos = {};
    if (q.get('min') !== 'nenhum') for (const s of lista(q.get('min'))) {
      const [eixo, n] = s.split(':');
      if (eixoById(eixo) && eixoById(eixo).niveis.includes(+n)) c.minimos[eixo] = +n;
    }
  }
  return e;
}

// Query string de um estado. cerebro e comparar sempre; o resto só quando difere do padrão.
export function paraQuery(e) {
  const p = configPadrao(), c = e.config, q = new URLSearchParams();
  q.set('cerebro', e.cerebro);
  q.set('comparar', e.comparar || '');
  if (!mesmaLista(c.robos, p.robos)) q.set('robos', c.robos.join(','));
  if (!mesmaLista(c.rotas, p.rotas)) q.set('rotas', c.rotas.join(','));
  if (c.tol !== p.tol) q.set('tol', c.tol);
  if (c.proibida !== p.proibida) q.set('proibida', c.proibida);
  if (fmtMin(c.minimos) !== fmtMin(p.minimos)) q.set('min', fmtMin(c.minimos));
  if (!mesmaLista(c.escopo, p.escopo)) q.set('escopo', c.escopo.join(','));
  if (e.cond !== 'nominal') q.set('cond', e.cond);
  return '?' + q.toString().replace(/%2C/g, ',').replace(/%3A/g, ':');
}

// ------------------------------------------------------------------ hash
// Formato novo: #robo/missao@cond:k (cond e k opcionais). Formato antigo do licenciador:
// #cerebro/robo/missao@cond~comparar; ele é aceito e convertido (licenca.html redireciona para cá).
export function deHash(hash) {
  const h = decodeURIComponent(String(hash || '').replace(/^#/, ''));
  if (!h) return {};
  const [semCmp, cmp] = h.split('~');
  const [base, depois] = semCmp.split('@');
  const partes = base.split('/');
  const out = {};
  if (TODOS_CEREBROS.includes(partes[0])) {                  // formato antigo
    out.cerebro = partes.shift();
    out.comparar = cmp && TODOS_CEREBROS.includes(cmp) ? cmp : null;
    out.legado = true;
  }
  const [r, m] = partes;
  if (FROTA.includes(r) && ROTAS.includes(m)) { out.robo = r; out.missao = m; }
  if (depois) {
    if (condById(depois)) out.cond = depois;
    else {
      const i = depois.lastIndexOf(':');
      const c = depois.slice(0, i), k = +depois.slice(i + 1);
      if (condById(c)) out.cond = c;
      if (Number.isInteger(k) && k >= 0) out.k = k;
    }
  }
  return out;
}
export function paraHash(sel) {
  if (!sel || !sel.robo) return '';
  return `#${sel.robo}/${sel.missao}` + (sel.cond ? `@${sel.cond}${sel.k != null ? ':' + sel.k : ''}` : '');
}

// ------------------------------------------------------------------ o estado vivo da página
export const estado = { ...estadoPadrao(), sel: { robo: null, missao: null, cond: null, k: null } };
const ouvintes = [];
export const aoMudar = fn => ouvintes.push(fn);

function lerLS() { try { return localStorage.getItem(CHAVE_LS); } catch { return null; } }
function gravarLS() { try { localStorage.setItem(CHAVE_LS, paraQuery(estado)); } catch { /* sem armazenamento */ } }
function gravarURL() { history.replaceState(null, '', location.pathname + paraQuery(estado) + paraHash(estado.sel)); }

// Lê a URL (ou a última configuração guardada, ou o padrão) e normaliza o endereço.
export function iniciarEstado() {
  const h = deHash(location.hash);
  let e = deQuery(location.search);
  if (!e && h.legado) e = estadoPadrao();   // link antigo do licenciador: vale sozinho (sem condição = nominal)
  if (!e) { const ls = lerLS(); e = (ls && deQuery(ls)) || estadoPadrao(); }
  if (h.legado) {
    e.cerebro = h.cerebro;
    e.comparar = h.comparar && h.comparar !== h.cerebro ? h.comparar : null;
  }
  if (h.cond) e.cond = h.cond;
  Object.assign(estado, e);
  estado.sel = { robo: h.robo || null, missao: h.missao || null, cond: h.robo ? (h.cond || e.cond) : null, k: h.k ?? null };
  gravarURL();
  gravarLS();
  window.addEventListener('hashchange', () => {
    const h2 = deHash(location.hash);
    estado.sel = { robo: h2.robo || null, missao: h2.missao || null, cond: h2.robo ? (h2.cond || estado.cond) : null, k: h2.k ?? null };
    if (h2.cond) estado.cond = h2.cond;
    gravarURL();
    avisar('hash');
  });
  return estado;
}

function avisar(o) { for (const fn of ouvintes) fn(estado, o); }

// Muda parte do estado: { cerebro, comparar, cond, config: {…parcial}, sel: {…} }.
export function definir(parcial) {
  const { config, sel, ...resto } = parcial;
  Object.assign(estado, resto);
  if (config) estado.config = { ...estado.config, ...config };
  if (sel !== undefined) estado.sel = sel ? { ...estado.sel, ...sel } : { robo: null, missao: null, cond: null, k: null };
  if (estado.comparar === estado.cerebro) estado.comparar = null;
  gravarURL();
  gravarLS();
  avisar('definir');
}

// Endereço de outra página com a mesma configuração (e, se dado, uma seleção).
export const linkPara = (pagina, sel = null) => pagina + paraQuery(estado) + paraHash(sel);
