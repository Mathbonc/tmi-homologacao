// Página Relatório (CLAUDE.md 3.2 e 4.2, design-referencia/Relatorio.dc.html): o documento técnico em
// A4, formatado a partir de montarRelatorio. Na tela, uma barra com imprimir, baixar JSON e o campo
// "Responsável pelo teste" (que sai impresso).
import { versaoModelo } from './core/pilots.js';
import { eixoById } from './core/licenca.js';
import {
  montarRelatorio, nomePiloto, versaoCurta, nomeCurtoRobo, textoResultadoFicha, textoCausaFicha,
  fmtDataHora, descreverCombinacoes, NOME_PERT
} from './core/relatorio.js';
import { iniciarEstado, aoMudar, linkPara, VERSAO_ANTERIOR } from './ui/estado.js';
import { montarNav } from './ui/nav.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mono = s => `<span class="mono">${esc(s)}</span>`;
// ids de rota (m1…m7) em mono dentro de um texto
const comRotas = s => esc(s).replace(/\bm[1-7]\b/g, x => `<span class="mono">${x}</span>`);
const CHAVE_RESP = 'validacao.responsavel.v1';
const MAX_FICHAS = 12;

const estado = iniciarEstado();
montarNav('relatorio');
let L = null, R = null;
const versoes = {};

async function iniciar() {
  try {
    const resp = await fetch('model/licencas.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    L = await resp.json();
  } catch (e) {
    $('carregando').textContent = `Não consegui ler model/licencas.json (${e.message}). Abra a página pelo servidor local.`;
    return;
  }
  try { $('responsavel').value = localStorage.getItem(CHAVE_RESP) || ''; } catch { /* sem armazenamento */ }
  $('responsavel').oninput = () => {
    try { localStorage.setItem(CHAVE_RESP, $('responsavel').value); } catch { /* sem armazenamento */ }
    const el = $('campo-resp'); if (el) el.innerHTML = textoResp();
  };
  $('b-imprimir').onclick = () => window.print();
  $('b-json').onclick = baixarJSON;
  $('carregando').hidden = true;
  $('barra-doc').hidden = false;
  $('doc').hidden = false;
  await render();
}
aoMudar(() => { if (L) render(); });

const textoResp = () => $('responsavel').value.trim() ? esc($('responsavel').value.trim()) : '<span class="resp-vazio">&nbsp;</span>';

async function render() {
  for (const p of [estado.cerebro, estado.comparar].filter(Boolean))
    if (!(p in versoes)) { try { versoes[p] = await versaoModelo(p); } catch { versoes[p] = null; } }
  R = montarRelatorio({ piloto: estado.cerebro, comparar: estado.comparar, dados: L, config: estado.config, meta: { versoes } });
  $('doc').innerHTML = documento(R);
  document.title = `${tituloDoc(R)} · Relatório`;
}

function baixarJSON() {
  const obj = { ...R, identificacao: { ...R.identificacao, responsavel: $('responsavel').value.trim() }, link: new URL(linkPara('relatorio.html'), location.href).href };
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `relatorio-${R.piloto}${R.comparar ? '-vs-' + R.comparar : ''}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------------------------------------------------------------- o documento
function tituloDoc(R) {
  if (R.comparar) return `Atualização do ${nomePiloto(R.comparar).toLowerCase()} para o ${R.piloto.replace(/^cerebro/, '')}: validação antes de instalar`;
  return `${nomePiloto(R.piloto)}: validação antes de liberar`;
}

function documento(R) {
  const I = R.identificacao, V = R.veredito;
  let n = 0;
  const h2 = t => `<h2>${++n}. ${t}</h2>`;
  const vB = versaoCurta(R.piloto), vA = R.comparar ? versaoCurta(R.comparar) : null;
  const linhaId = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`;
  let h = `<div class="kicker">Relatório técnico · validação em simulação</div><h1>${esc(tituloDoc(R))}</h1>`;

  // identificação
  const instalado = R.comparar && VERSAO_ANTERIOR[R.piloto] === R.comparar ? ' (instalado)' : '';
  const modelo = x => x.versaoModelo ? ` · modelo de ${mono(fmtDataHora(x.versaoModelo))}` : '';
  const todasClasses = R.config.escopo.length === 4;
  h += `<table class="dt"><thead><tr><th scope="col" style="width:34%">Item</th><th scope="col">Valor</th></tr></thead><tbody>` +
    linhaId('Versão testada', `${esc(I.testada.nome)} · ${mono(I.testada.arquivo)}${modelo(I.testada)}`) +
    (I.comparada ? linhaId('Comparada com', `${esc(I.comparada.nome)}${instalado} · ${mono(I.comparada.arquivo)}${modelo(I.comparada)}`) : '') +
    linhaId('Ambiente', comRotas(I.ambiente)) +
    linhaId('Frota', esc(I.frota)) +
    linhaId('Amostragem', `${R.identificacao.amostragem.reps} corridas por combinação, sementes ${mono(`${I.amostragem.sementes[0]}–${I.amostragem.sementes[1]}`)}, as mesmas para todos os pilotos`) +
    linhaId('Critérios de aceite', esc(I.criterios)) +
    linhaId('Escopo declarado pelo fornecedor', todasClasses ? 'todas as classes da frota' : esc(I.escopo.join('; '))) +
    linhaId('Piloto de referência', esc(I.referencia)) +
    linhaId('Ferramenta · pré-cálculo', `${mono('v' + I.ferramenta)} · ${mono(fmtDataHora(I.preCalculo))}`) +
    linhaId('Responsável pelo teste', `<span id="campo-resp">${textoResp()}</span>`) +
    `</tbody></table>`;

  // 1. resumo
  const novasFrageis = R.limitesNovas.some(l => l.fragil);
  const acao = R.comparar ? 'instalar' : 'liberar';
  const lead = V.codigo === 'nao' ? `Não apto para ${acao}.`
    : V.codigo === 'apto' ? `Apto para ${acao}.`
    : novasFrageis ? `Apto para ${acao}, com ressalva nas rotas novas.` : `Apto para ${acao}, com ressalva.`;
  h += h2('Resumo');
  h += `<p><b>${esc(lead)}</b> ${comRotas(R.resumo.join(' '))}</p>`;
  if (V.motivos.length) h += `<p>Motivo${V.motivos.length > 1 ? 's' : ''}: ${comRotas(V.motivos.join('; '))}.</p>`;
  else if (V.ressalvas.length && !novasFrageis) h += `<p>Ressalva${V.ressalvas.length > 1 ? 's' : ''}: ${comRotas(V.ressalvas.join('; '))}.</p>`;
  h += `<p><b>Recomendação:</b> ${comRotas(V.recomendacao)}</p>`;

  // 2. o que mudou
  if (R.mudancas) {
    const M = R.mudancas;
    const cls = m => m === 'melhorou' ? 'melhorou' : m === 'piorou' ? 'piorou' : '';
    h += h2(`O que mudou em relação ao ${esc(nomePiloto(R.comparar).toLowerCase())}`);
    h += `<table class="dt"><thead><tr><th scope="col" style="width:40%">Item</th><th scope="col" style="width:20%">${esc(nomePiloto(R.comparar))}</th><th scope="col" style="width:20%">${esc(nomePiloto(R.piloto))}</th><th scope="col" style="width:20%">Mudança</th></tr></thead><tbody>` +
      `<tr><th scope="row">Combinações aprovadas (nominal)</th><td class="mono">${M.aprovadasA}/${M.total}</td><td class="mono">${M.aprovadasB}/${M.total}</td><td>${M.aprovadasB - M.aprovadasA > 0 ? '+' : ''}${M.aprovadasB - M.aprovadasA}</td></tr>` +
      M.limites.map((l, i) => `<tr><th scope="row">${esc(l.nome)}${i === 0 ? ' (mesma base)' : ''}</th><td class="mono">${esc(l.a)}</td><td class="mono">${esc(l.b)}</td><td class="${cls(l.mudanca)}">${esc(l.mudanca)}</td></tr>`).join('') +
      `<tr><th scope="row">Regressões</th><td></td><td></td><td>${M.nRegressoes ? `<span class="piorou">${M.nRegressoes}</span>` : '<b>nenhuma</b>'}</td></tr>` +
      `</tbody></table>`;
    h += `<p class="nota">Limites medidos só nas ${M.baseComum} combinações que as duas versões fazem. Comparar em bases diferentes faria as combinações novas aparecerem como regressão.</p>`;
    if (M.perdidas.length) h += `<p class="nota"><b class="piorou">Combinações perdidas</b> (a ${esc(vA)} fazia, a ${esc(vB)} não): ${comRotas(descreverCombinacoes(M.perdidas.map(c => [c.robo, c.missao])))}.</p>`;
    if (M.regressoesCelula.length) h += `<p class="nota">Combinações que passaram a falhar num nível menor que na ${esc(vA)}: ${comRotas(M.regressoesCelula.map(x => `${nomeCurtoRobo(x.robo)} ${x.missao} (${NOME_PERT[x.eixo]} ${eixoById(x.eixo).fmt(x.nivelB)})`).join('; '))}.</p>`;
  }

  // limites de operação
  if (R.comparar && R.limitesNovas.length) {
    const quem = descreverCombinacoes(R.mudancas.novas.map(c => [c.robo, c.missao]));
    h += h2('Limites de operação das combinações novas');
    h += `<table class="dt"><thead><tr><th scope="col" style="width:40%">Perturbação</th><th scope="col">${comRotas(quem)}</th></tr></thead><tbody>` +
      R.limitesNovas.map(l => `<tr><th scope="row">${esc(l.nome)}</th><td>${l.fragil ? '<b>' : ''}${esc(l.testada.texto)}${l.fragil ? '</b>' : ''}</td></tr>`).join('') +
      `</tbody></table>`;
    h += `<p class="nota">Medidos só nessas ${R.numeros.novas} combinações. Em negrito, onde elas toleram menos que as combinações de sempre.</p>`;
  } else if (!R.comparar) {
    h += h2('Limites de operação');
    h += `<table class="dt"><thead><tr><th scope="col" style="width:40%">Perturbação</th><th scope="col" style="width:30%">${esc(nomePiloto(R.piloto))}</th><th scope="col" style="width:30%">Referência</th></tr></thead><tbody>` +
      R.limites.map(l => `<tr><th scope="row">${esc(l.nome)}</th><td class="mono">${esc(l.testada.texto)}</td><td class="mono">${esc(l.referencia.texto)}</td></tr>`).join('') +
      `</tbody></table>`;
    h += `<p class="nota">Medidos nas ${R.base.n} combinações aprovadas. Onde a referência também falha é limite físico e não conta contra o cérebro.</p>`;
  }

  // falhas
  h += h2('Falhas registradas');
  if (!R.falhas.length) h += `<p>Nenhuma corrida falhou em nenhuma condição testada.</p>`;
  else {
    h += `<p class="intro">Cada falha pode ser reproduzida: mesma versão, combinação, condição e semente dão a mesma corrida (o ID abre o replay). A referência foi rodada nas mesmas sementes.</p>`;
    h += `<table class="dt"><thead><tr><th scope="col" style="width:9%">ID</th><th scope="col" style="width:31%">Combinação e condição</th><th scope="col" style="width:30%">Resultado</th><th scope="col" style="width:30%">Causa provável</th></tr></thead><tbody>` +
      R.falhas.slice(0, MAX_FICHAS).map(f => {
        const link = linkPara('validacao.html', { robo: f.robo, missao: f.missao, cond: f.cond, k: f.falhas[0]?.k ?? 0 });
        const cond = f.cond === 'nominal' ? 'nominal' : `${NOME_PERT[f.eixo]}${eixoById(f.eixo).binario ? '' : ' ' + eixoById(f.eixo).fmt(f.nivel)}`;
        const res = textoResultadoFicha(f).replace(/^colisão grave/, '<b>colisão grave</b>').replace(/sementes? ([\d, ]+)$/, (x, s) => x.replace(s, s.split(', ').map(mono).join(', ')));
        return `<tr><th scope="row" class="mono"><a href="${esc(link)}" title="Abrir o replay">${f.id}</a></th>` +
          `<td>${f.nova ? '▲ ' : ''}${esc(nomeCurtoRobo(f.robo))} · ${mono(f.missao)} · ${esc(cond)}</td><td>${res}</td><td>${esc(textoCausaFicha(f))}</td></tr>`;
      }).join('') + `</tbody></table>`;
    if (R.falhas.length > MAX_FICHAS) h += `<p class="nota">… e mais ${R.falhas.length - MAX_FICHAS} fichas, em níveis de perturbação mais altos, no JSON deste relatório. ▲ = combinação nova.</p>`;
    else if (R.falhas.some(f => f.nova)) h += `<p class="nota">▲ = combinação nova.</p>`;
  }

  // plano de teste em campo
  h += h2('Plano de teste em campo');
  if (!R.planoCampo.length) h += `<p>Nenhum caso de fronteira dentro dos limites liberados.</p>`;
  else {
    h += `<p class="intro">Casos na fronteira, em ordem de prioridade. Preencher em campo e anexar a este relatório.</p>`;
    h += `<table class="dt"><thead><tr><th scope="col" style="width:6%">#</th><th scope="col" style="width:38%">Situação e procedimento</th><th scope="col" style="width:30%">Critério de aceite</th><th scope="col" style="width:26%">Resultado em campo</th></tr></thead><tbody>` +
      R.planoCampo.map(p => `<tr><th scope="row">${p.n}</th><td>${comRotas(p.situacao)}${p.ficha ? ` (${esc(p.ficha)})` : ''}</td><td>${esc(p.criterio)}</td>` +
        `<td><span class="box"></span> ${esc(p.campo)}</td></tr>`).join('') + `</tbody></table>`;
    if (R.planoCampoTotal > R.planoCampo.length) h += `<p class="nota">Mais ${R.planoCampoTotal - R.planoCampo.length} caso(s) de menor prioridade no JSON deste relatório.</p>`;
  }

  h += h2('O que não foi testado');
  h += `<ul>${R.naoTestado.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  h += h2('Premissas e limitações');
  h += `<p>${esc(R.premissas)}</p>`;
  h += `<div class="rodape-doc">Gerado pela ferramenta de validação ${mono('v' + I.ferramenta)} a partir do pré-cálculo de ${mono(fmtDataHora(I.preCalculo))}. A mesma configuração abre em <span class="mono">${esc(decodeURIComponent(linkPara('relatorio.html')))}</span>.</div>`;
  return h;
}

iniciar();
