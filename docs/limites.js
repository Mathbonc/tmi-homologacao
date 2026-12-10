// Página Limites de operação (CLAUDE.md 4.2, design-referencia/Limites.dc.html): até onde cada
// versão aguenta cada perturbação, na base certa (3.1); gráficos de combinações com defeito por
// nível (clicar num nível abre a Validação naquela condição); combinações novas à parte.
import { MISSIONS } from './core/warehouse.js';
import { eixoById, idCondicao } from './core/licenca.js';
import { montarRelatorio, nomePiloto, versaoCurta, descreverCombinacoes, NOME_PERT } from './core/relatorio.js';
import { iniciarEstado, aoMudar, paraQuery, linkPara } from './ui/estado.js';
import { montarNav } from './ui/nav.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const comRotas = s => esc(s).replace(/\bm[1-7]\b/g, x => `<span class="mono">${x}</span>`);
const fmtNum = x => String(x).replace('.', ',');
// ordem dos gráficos no design; o obstáculo (sim/não) fica só na tabela
const ORDEM_GRAF = ['giro', 'atraso', 'ruido', 'empurrao'];
const COR_B = '#1F6FB2', COR_A = '#8A9097', FAIXA = '#E8F1FA';

const estado = iniciarEstado();
montarNav('limites');
let L = null;

async function iniciar() {
  try {
    const resp = await fetch('model/licencas.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    L = await resp.json();
  } catch (e) {
    $('carregando').textContent = `Não consegui ler model/licencas.json (${e.message}). Abra a página pelo servidor local.`;
    return;
  }
  $('carregando').hidden = true;
  render();
}
aoMudar(() => { if (L) render(); });

// link para a Validação numa condição
const linkCond = cond => 'validacao.html' + paraQuery({ ...estado, cond });

function render() {
  const R = montarRelatorio({ piloto: estado.cerebro, comparar: estado.comparar, dados: L, config: estado.config });
  const nB = nomePiloto(R.piloto), vB = versaoCurta(R.piloto), vA = R.comparar ? versaoCurta(R.comparar) : null;
  $('intro').innerHTML = R.comparar
    ? `Até onde cada versão aguenta cada perturbação, medido nas <b>mesmas ${R.base.n} combinações</b> que as duas versões fazem.` +
      (R.numeros.novas ? ` As combinações novas da ${esc(vB)} são avaliadas à parte, abaixo.` : '')
    : `Até onde o ${esc(nB.toLowerCase())} aguenta cada perturbação, medido nas <b>${R.base.n} combinações</b> aprovadas no nominal.`;

  // ---- tabela
  const leitura = l => {
    const e = eixoById(l.eixo), partes = [];
    if (l.mudanca) partes.push(l.mudanca);
    const b = l.testada, ref = l.referencia.limite;
    if (e.binario) { if (!ref) partes.push(b.limite ? 'o resto é limite físico' : 'a referência também não desvia em todas'); }
    else if (b.maximo) partes.push('maior nível testado');
    else if (b.limite === ref) partes.push('igual à referência');
    else partes.push(b.limite > ref ? 'acima da referência' : 'abaixo da referência');
    return partes.join('; ');
  };
  let temAsterisco = false;
  const textoRef = l => {
    const e = eixoById(l.eixo), v = l.testada;
    if (!l.referencia.limite) {
      // a referência já perde combinações no primeiro nível: quantas (é limite físico)
      const n = Math.round((1 - v.niveis[0].fracE) * v.escopoN);
      temAsterisco = true;
      return `perde ${n} combinaç${n > 1 ? 'ões' : 'ão'}${e.binario ? '' : ' já em ' + e.fmt(e.niveis[0])}*`;
    }
    return l.referencia.texto;
  };
  const marca = m => m === 'melhorou' ? ' ▲' : m === 'piorou' ? ' ▼' : '';
  const linhas = R.limites.map(l => {
    const cls = l.mudanca === 'melhorou' || l.mudanca === 'piorou' ? ` ${l.mudanca}` : '';
    const ehBin = eixoById(l.eixo).binario;
    return `<tr><th scope="row">${esc(l.nome)}</th>` +
      (R.comparar ? `<td class="${ehBin ? '' : 'mono'}">${esc(l.comparada.texto)}</td>` : '') +
      `<td class="${ehBin ? '' : 'mono'}${cls}">${esc(l.testada.texto)}${marca(l.mudanca)}</td>` +
      `<td class="${ehBin ? '' : 'mono'}">${esc(textoRef(l))}</td><td>${esc(leitura(l))}</td></tr>`;
  }).join('');
  $('tabela').hidden = false;
  $('tabela').innerHTML = `<table class="t"><thead><tr><th scope="col" style="width:24%">Perturbação</th>` +
    (R.comparar ? `<th scope="col" style="width:16%">${esc(nomePiloto(R.comparar))}</th>` : '') +
    `<th scope="col" style="width:16%">${esc(nB)}</th><th scope="col" style="width:16%">Referência</th><th scope="col">Leitura</th></tr></thead><tbody>${linhas}</tbody></table>` +
    `<p class="nota-t">${temAsterisco ? '* ' : ''}Onde a referência também falha, é limite físico e não conta contra o cérebro.` +
    (R.comparar ? ` Medido só nas combinações que as duas versões fazem; comparar em bases diferentes faria as combinações novas parecerem regressão.` : '') + `</p>`;

  // ---- gráficos
  $('graficos').hidden = false;
  $('graficos').innerHTML = ORDEM_GRAF.map(id => R.limites.find(l => l.eixo === id)).filter(Boolean).map(l => grafico(l, R)).join('');
  $('leg-graf').hidden = false;
  $('leg-graf').innerHTML = `<span><i style="display:inline-block;width:18px;border-top:2.5px solid ${COR_B};vertical-align:middle;margin-right:6px"></i>${esc(nB.toLowerCase())}</span>` +
    (R.comparar ? `<span><i style="display:inline-block;width:18px;border-top:2px dashed ${COR_A};vertical-align:middle;margin-right:6px"></i>${esc(nomePiloto(R.comparar).toLowerCase())}</span>` : '') +
    `<span><i style="display:inline-block;width:14px;height:10px;background:${FAIXA};vertical-align:middle;margin-right:6px"></i>faixa liberada para a ${esc(vB)}</span>` +
    `<span>Clique num nível para ver a grade naquela condição.</span>`;

  // ---- combinações novas
  const nv = $('novas');
  if (R.comparar && R.limitesNovas.length) {
    const novas = R.mudancas.novas;
    const costas = novas.every(c => MISSIONS.find(m => m.id === c.missao).costas);
    const rotas = [...new Set(novas.map(c => c.missao))];
    const robos = [...new Set(novas.map(c => c.robo))];
    const fragil = R.limitesNovas.some(l => l.fragil);
    const curto = { giro: 'Saída virada', empurrao: 'Empurrão', ruido: 'Ruído', atraso: 'Atraso', obstaculo: 'Obstáculo' };
    nv.hidden = false;
    nv.innerHTML = `<h2>Combinações novas: só a ${esc(vB)} faz</h2>` +
      `<p>${comRotas(descreverCombinacoes(novas.map(c => [c.robo, c.missao])).replace(/ em (m[\d, m]+)$/, costas ? ` nas rotas que começam de costas (${rotas.join(', ')})` : ' em $1'))}` +
      `${robos.length ? '' : ''}. Passam no nominal${fragil ? ', mas são o ponto fraco da atualização' : ''}:</p>` +
      `<div class="itens">${R.limitesNovas.map(l => {
        const e = eixoById(l.eixo), v = l.testada;
        const t = e.binario ? (v.limite ? 'desvia' : 'não desvia') : v.limite === 0 ? `falha já a ${e.fmt(e.niveis[0])}` : `até ${e.fmt(v.limite)}`;
        return `<span>${curto[l.eixo]}: <b class="${e.binario ? '' : 'mono'}${l.fragil ? ' fragil' : ''}">${esc(t)}</b></span>`;
      }).join('')}</div>` +
      `<div style="font-size:13px;color:var(--tinta-suave)">→ ${fragil ? `Entram no plano de teste em campo com prioridade. <a href="${esc(linkPara('relatorio.html'))}">Ver o plano →</a>` : 'Toleram o mesmo que as combinações de sempre.'}</div>`;
  } else nv.hidden = true;
}

// Combinações com defeito do cérebro por nível (0 = nominal), versão testada e comparada.
function grafico(l, R) {
  const e = eixoById(l.eixo);
  const W = 260, H = 150, x0 = 20, x1 = 240, yb = 120, yt = 20;
  const pontos = [0, ...e.niveis];
  const x = i => x0 + i * (x1 - x0) / (pontos.length - 1);
  const dB = [0, ...l.testada.niveis.map(n => n.defeitos)];
  const dA = l.comparada ? [0, ...l.comparada.niveis.map(n => n.defeitos)] : null;
  const max = Math.max(4, ...dB, ...(dA || []));
  const y = d => yb - d * (yb - yt) / max;
  const iLim = l.testada.maximo ? pontos.length - 1 : pontos.indexOf(l.testada.limite);
  let s = `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" stroke="#C9C8C2"/>`;
  if (iLim > 0) s += `<rect x="${x0}" y="${yt}" width="${x(iLim) - x0}" height="${yb - yt}" fill="${FAIXA}"/>`;
  s += `<text x="${x0 - 4}" y="${yt + 4}" text-anchor="end" font-family="IBM Plex Mono" font-size="9" fill="#5B6168">${max}</text>`;
  if (dA) s += `<polyline points="${dA.map((d, i) => `${x(i)},${y(d) + 1}`).join(' ')}" fill="none" stroke="${COR_A}" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += `<polyline points="${dB.map((d, i) => `${x(i)},${y(d) - 1}`).join(' ')}" fill="none" stroke="${COR_B}" stroke-width="2.5"/>`;
  s += dB.map((d, i) => `<circle cx="${x(i)}" cy="${y(d) - 1}" r="3" fill="${COR_B}"/>`).join('');
  const unidade = e.fmt(1).replace(/^[\d,]+\s*/, '');
  const passo = (x1 - x0) / (pontos.length - 1);
  s += pontos.map((n, i) => {
    const cond = i === 0 ? 'nominal' : idCondicao(e, n);
    const rot = (i === 0 ? '0' : fmtNum(n)) + (i === pontos.length - 1 ? (unidade === '°' ? '°' : ' ' + unidade) : '');
    const titulo = `${i === 0 ? 'Nominal' : `${NOME_PERT[e.id]} ${e.fmt(n)}`}: ${nomePiloto(R.piloto)} com defeito em ${dB[i]}` +
      (dA ? `, ${nomePiloto(R.comparar)} em ${dA[i]}` : '') + ` de ${l.testada.escopoN} combinações. Clique para ver a grade.`;
    return `<a href="${esc(linkCond(cond))}"${cond === estado.cond ? ' class="atual"' : ''}><title>${esc(titulo)}</title>` +
      `<rect class="alvo" x="${x(i) - passo / 2}" y="0" width="${passo}" height="${H}"/>` +
      `<text x="${x(i)}" y="136" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#5B6168">${esc(rot)}</text></a>`;
  }).join('');
  const aria = `Defeitos por nível de ${NOME_PERT[e.id]}: ${versaoCurta(R.piloto)} ${dB.join(', ')}` + (dA ? `; ${versaoCurta(R.comparar)} ${dA.join(', ')}` : '');
  return `<figure><figcaption>${esc(l.nome)}</figcaption><div class="sub2">combinações com defeito do cérebro</div>` +
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">${s}</svg></figure>`;
}

iniciar();
