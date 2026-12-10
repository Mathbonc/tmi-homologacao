// Relatório de validação de um cérebro (CLAUDE.md 3.1 e 3.2). Função pura: recebe o pré-cálculo e a
// configuração do teste e devolve um objeto estruturado. As páginas e train/relatorio.mjs só formatam.
//
// Comparação de versões (3.1): a versão testada B é comparada com a anterior A na BASE COMUM (as
// combinações da planta que as duas fazem no nominal). As combinações novas (B faz, A não) têm limites
// próprios, à parte; as perdidas (A fazia, B não) são regressão.
import { FLEET, bodyClass, buildBody } from './parts.js';
import { MISSIONS, WAREHOUSE } from './warehouse.js';
import { DT, MAX_STEPS } from './physics.js';
import {
  EIXOS, GRAVIDADES, PESO, GRAV_TEXTO, ORDEM_PROIBIDA, PROIBIDAS, CLASSES_ROBO, SEED0, VERSAO_FERRAMENTA,
  idCondicao, eixoById, condById, roboById, classificar, seMantem, varredura,
  montarCartao, aplicarConfiguracao, configPadrao
} from './licenca.js';

const fmtNum = x => String(x).replace('.', ',');
const juntar = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];
const chave = (r, m) => `${r}/${m}`;
const T_MAX = MAX_STEPS * DT;   // 30 s
// Instante de uma corrida, com uma casa decimal: 2.05 → "2,1" (o JSON guarda o valor exato).
// Arredonda pelos centésimos inteiros, para 2.05 não virar 2,0 por erro de ponto flutuante.
export const fmtTempo = t => fmtNum(Math.round(Math.round(t * 100) / 10) / 10);

// Datas no horário de Brasília (UTC−3): o pré-cálculo grava em ISO (UTC); a versão dos modelos já
// vem em hora local ("2026-11-02 14:56"). Saída: "02/11/2026 14:56".
export function fmtDataHora(x) {
  if (!x) return '?';
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(x);
  if (m) return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
  const d = new Date(new Date(x).getTime() - 3 * 3600e3);
  if (isNaN(d)) return String(x);
  const p2 = n => String(n).padStart(2, '0');
  return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}

// ------------------------------------------------------------------ nomes
export const nomePiloto = id => id === 'especialista' ? 'Referência' : id.replace(/^cerebro/, 'Cérebro ');
export const versaoCurta = id => id === 'especialista' ? 'referência' : id.replace(/^cerebro/, 'v');
export const NOME_CURTO_ROBO = {
  diferencial: 'Diferencial', plataforma: 'Plataforma', carro: 'Carro', esteira: 'Esteira',
  empilhadeira: 'Empilhadeira', omni3: 'Omni 3', mecanum: 'Mecanum'
};
export const nomeCurtoRobo = id => NOME_CURTO_ROBO[id] || roboById(id).nome;
export const nomeCurtoCond = id => {
  if (id === 'nominal') return 'nominal';
  const c = condById(id), e = eixoById(c.eixo);
  return e.binario ? e.curto : `${NOME_PERT[e.id]} ${e.fmt(c.nivel)}`;
};
// Como cada perturbação aparece no relatório.
export const NOME_PERT = { giro: 'saída virada', empurrao: 'empurrão', ruido: 'ruído', atraso: 'atraso', obstaculo: 'obstáculo surgindo' };
export const NOME_PERT_LONGO = {
  giro: 'Saída virada', empurrao: 'Empurrão lateral', ruido: 'Ruído de sensor', atraso: 'Atraso de comando', obstaculo: 'Obstáculo surgindo'
};

// ------------------------------------------------------------------ falha de uma corrida
// Uma corrida falha se não chegou ou se teve a gravidade proibida (os níveis se acumulam, 3.2).
function gravsProibidas(proibida) {
  const k = ORDEM_PROIBIDA.indexOf(proibida || 'nenhuma');
  return new Set([k >= 1 && 'grave', k >= 2 && 'raspao', k >= 3 && 'quase'].filter(Boolean));
}
const ORDEM_PIOR = ['grave', 'raspao', 'travou', 'quase', 'ok'];
const pior = gs => ORDEM_PIOR.find(g => gs.includes(g)) || 'ok';

// ------------------------------------------------------------------ limites
// Texto curto de um limite: "até 90°", "até 1,2 m/s (máx.)", "não tolera (defeito já em 45°)",
// "desvia", "não desvia (2 combinações)".
export function textoLimiteCurto(eixo, v) {
  if (!v || !v.niveis.length) return '—';
  if (eixo.binario) return v.limite ? 'desvia' : `não desvia (${v.niveis[0].defeitos} combinaç${v.niveis[0].defeitos > 1 ? 'ões' : 'ão'})`;
  if (v.limite === 0) return `não tolera (defeito já em ${eixo.fmt(eixo.niveis[0])})`;
  return `até ${eixo.fmt(v.limite)}` + (v.maximo ? ' (máx.)' : '');
}
export function textoLimiteRef(eixo, v) {
  if (!v || !v.niveis.length) return '—';
  if (eixo.binario) return v.limiteEsp ? 'desvia' : 'não desvia';
  if (!v.limiteEsp) return `não mantém (falha já em ${eixo.fmt(eixo.niveis[0])})`;
  return `até ${eixo.fmt(v.limiteEsp)}` + (v.limiteEsp === eixo.niveis[eixo.niveis.length - 1] ? ' (máx.)' : '');
}
// Compara dois limites do mesmo eixo: 'melhorou' | 'igual' | 'piorou'.
function compararLimites(a, b) {
  if (a.limite === b.limite) return 'igual';
  return b.limite > a.limite ? 'melhorou' : 'piorou';
}

// Varredura de cada eixo sobre uma base de combinações (só onde há dados do piloto e da referência).
function limitesNaBase(dados, esp, base, opc) {
  const out = {};
  for (const eixo of EIXOS) {
    if (!eixo.niveis.some(n => dados[idCondicao(eixo, n)] && esp[idCondicao(eixo, n)])) continue;
    const v = varredura(eixo, id => dados[id] && esp[id] ? { b: dados[id], e: esp[id] } : null, base, opc);
    out[eixo.id] = { ...v, texto: textoLimiteCurto(eixo, v), textoRef: textoLimiteRef(eixo, v) };
  }
  return out;
}

// Primeiro nível de cada eixo em que a combinação tem defeito do cérebro (Infinity se não tem).
function primeiroDefeito(dados, esp, r, m, eixo, opc) {
  for (let i = 0; i < eixo.niveis.length; i++) {
    const id = idCondicao(eixo, eixo.niveis[i]);
    if (!dados[id] || !esp[id]) return Infinity;
    if (classificar(dados[id][r][m], esp[id][r][m], opc) === 'defeito') return i;
  }
  return Infinity;
}

// ------------------------------------------------------------------ fichas de falha
// Uma ficha por (combinação, perturbação), no menor nível em que o cérebro não se mantém.
function montarFicha({ r, m, condId, b, e, opc, nova, seed0 }) {
  const proib = gravsProibidas(opc.proibida);
  const falhaRun = gi => { const g = GRAVIDADES[gi]; return !(g === 'ok' || g === 'quase') || proib.has(g); };
  const falhas = [];
  b.runs.forEach(([gi, t], k) => { if (falhaRun(gi)) falhas.push({ k, semente: seed0 + k, gravidade: GRAVIDADES[gi], t }); });
  const ref = falhas.map(f => {
    const [gi, t] = e.runs[f.k] || [];
    return { k: f.k, semente: f.semente, gravidade: gi === undefined ? null : GRAVIDADES[gi], t, falhou: gi === undefined ? null : falhaRun(gi) };
  });
  const c = condById(condId);
  const causa = seMantem(e, opc.tol, opc.proibida) ? 'defeito' : 'limite';
  return {
    robo: r, missao: m, cond: condId, eixo: c.eixo, nivel: c.nivel, nova,
    n: b.n, ok: b.ok, nFalhas: falhas.length, falhas,
    pior: pior(falhas.map(f => f.gravidade)),
    refOk: e.ok, refN: e.n, refNasSementes: ref,
    causa,
    hash: `${r}/${m}@${condId}:${falhas.length ? falhas[0].k : 0}`
  };
}

// Resultado em texto: "raspão aos 2,6 s · 1 de 6 · semente 1005".
export function textoResultadoFicha(f) {
  const g = f.pior;
  const ts = f.falhas.filter(x => x.gravidade === g).map(x => x.t);
  // até dois instantes, um a um ("aos 3,9 e 3,7 s"); mais que isso, o intervalo ("entre 4,5 e 4,8 s")
  const quando = ts.length <= 2 ? `aos ${juntar(ts.map(fmtTempo))} s`
    : Math.min(...ts) === Math.max(...ts) ? `aos ${fmtTempo(ts[0])} s` : `entre ${fmtTempo(Math.min(...ts))} e ${fmtTempo(Math.max(...ts))} s`;
  let o;
  if (g === 'travou') o = `travou (${fmtNum(T_MAX)} s)`;
  else if (g === 'quase') o = 'quase-acidente';
  else o = `${GRAV_TEXTO[g]} ${quando}`;
  const sem = f.falhas.map(x => x.semente);
  const txtSem = sem.length === f.n && f.n > 2 ? `todas as sementes (${sem[0]}–${sem[sem.length - 1]})`
    : `semente${sem.length > 1 ? 's' : ''} ${sem.join(', ')}`;
  return `${o} · ${f.nFalhas} de ${f.n} · ${txtSem}`;
}
export const textoCausaFicha = f => f.causa === 'defeito'
  ? `defeito do cérebro (referência: ${f.refOk} de ${f.refN})`
  : `limite físico (referência também falha: ${f.refOk} de ${f.refN})`;
export const textoCombCond = f => `${nomeCurtoRobo(f.robo)} · ${f.missao} · ${nomeCurtoCond(f.cond)}`;

// ------------------------------------------------------------------ plano de teste em campo
export function procedimento(eixoId, nivel) {
  switch (eixoId) {
    case 'giro': return `sair ${nivel}° fora do alinhamento da doca`;
    case 'empurrao': return `empurrão lateral de ~${fmtNum(nivel)} m/s nos primeiros 3 s`;
    case 'ruido': return `erro de ~${nivel}° na posição`;
    case 'atraso': return `latência de comando de ~${fmtNum(nivel)} s`;
    case 'obstaculo': return 'objeto colocado na rota durante o trajeto';
    default: return 'rota completa, saída alinhada à doca, sem perturbação';
  }
}
export function criterioCampo(g, reps = 10) {
  if (g === 'travou') return `${reps} de ${reps} chegam em até ${fmtNum(T_MAX)} s`;
  if (g === 'quase') return `${reps} de ${reps} sem contato (folga ≥ 3 cm)`;
  if (g === 'raspao') return `${reps} de ${reps} sem contato`;
  return `${reps} de ${reps} sem colisão`;
}

// ------------------------------------------------------------------ montarRelatorio
// dados: o pré-cálculo (licencas.json: { reps, seed0, gerado, pilotos: { piloto: { cond: { robo: { missao: célula } } } } }).
// esp (opcional): dados do piloto de referência; padrão dados.pilotos.especialista.
// config: configuração do teste (licenca.js, configPadrao). meta (opcional): { versoes: { piloto: 'AAAA-MM-DD hh:mm' } }.
export function montarRelatorio({ piloto, comparar = null, dados, esp = null, config = {}, meta = {} }) {
  const pilotos = dados.pilotos || dados;
  esp ||= pilotos.especialista;
  const reps = dados.reps || 6, seed0 = dados.seed0 ?? SEED0;
  const frota = FLEET.map(f => f.id), rotas = MISSIONS.map(m => m.id);
  const cfg = { ...configPadrao(), ...config };
  const ap = aplicarConfiguracao(cfg, frota, rotas);
  const opc = { tol: ap.tol, proibida: ap.proibida };
  const dB = pilotos[piloto];
  if (!dB) throw new Error(`sem pré-cálculo para ${piloto}`);
  const dA = comparar ? pilotos[comparar] : null;
  if (comparar && !dA) throw new Error(`sem pré-cálculo para ${comparar}`);

  const cartaoB = montarCartao({ piloto, dados: dB, esp, robos: frota, missoes: rotas, config: cfg });
  const cartaoA = dA ? montarCartao({ piloto: comparar, dados: dA, esp, robos: frota, missoes: rotas, config: cfg }) : null;
  const planta = ap.robos.flatMap(r => ap.missoes.map(m => [r, m]));
  const dentroB = new Set(cartaoB.dentro.map(i => chave(i.robo, i.missao)));
  const dentroA = cartaoA ? new Set(cartaoA.dentro.map(i => chave(i.robo, i.missao))) : null;

  // bases (3.1)
  const baseComum = planta.filter(([r, m]) => dentroB.has(chave(r, m)) && (!dentroA || dentroA.has(chave(r, m))));
  const novas = dentroA ? planta.filter(([r, m]) => dentroB.has(chave(r, m)) && !dentroA.has(chave(r, m))) : [];
  const perdidas = dentroA ? planta.filter(([r, m]) => dentroA.has(chave(r, m)) && !dentroB.has(chave(r, m))) : [];
  const novasSet = new Set(novas.map(([r, m]) => chave(r, m)));

  // ---- limites (na base certa)
  const limB = limitesNaBase(dB, esp, baseComum, opc);
  const limA = dA ? limitesNaBase(dA, esp, baseComum, opc) : null;
  const limN = novas.length ? limitesNaBase(dB, esp, novas, opc) : null;
  const limites = EIXOS.filter(e => limB[e.id]).map(e => ({
    eixo: e.id, nome: NOME_PERT_LONGO[e.id],
    testada: limB[e.id], comparada: limA?.[e.id] || null,
    referencia: { limite: limB[e.id].limiteEsp, texto: limB[e.id].textoRef },
    mudanca: limA?.[e.id] ? compararLimites(limA[e.id], limB[e.id]) : null
  }));
  const limitesNovas = limN ? EIXOS.filter(e => limN[e.id]).map(e => ({
    eixo: e.id, nome: NOME_PERT_LONGO[e.id], testada: limN[e.id],
    referencia: { limite: limN[e.id].limiteEsp, texto: limN[e.id].textoRef },
    // mais frágil que a base: tolera menos do que a versão tolera nas combinações de sempre
    fragil: limN[e.id].limite < limB[e.id].limite
  })) : [];

  // ---- mudanças em relação à versão comparada
  let mudancas = null;
  if (dA) {
    const celulas = {};
    for (const [r, m] of planta) {
      const k = chave(r, m), cA = cartaoA.classes[r]?.[m], cB = cartaoB.classes[r]?.[m];
      if (novasSet.has(k)) celulas[k] = 'nova';
      else if (dentroA.has(k) && !dentroB.has(k)) celulas[k] = 'perdida';
      else if (cA === 'testar' && cB === 'liberado') celulas[k] = 'melhorou';
      else if (cA === 'liberado' && cB === 'testar') celulas[k] = 'piorou';
      else celulas[k] = 'igual';
    }
    // regressão por combinação: na base comum, B passa a ter defeito num nível menor que A
    const regressoesCelula = [];
    for (const [r, m] of baseComum) for (const eixo of EIXOS) {
      const iA = primeiroDefeito(dA, esp, r, m, eixo, opc), iB = primeiroDefeito(dB, esp, r, m, eixo, opc);
      if (iB < iA) regressoesCelula.push({ robo: r, missao: m, eixo: eixo.id, nivelA: eixo.niveis[iA] ?? null, nivelB: eixo.niveis[iB] });
    }
    const regressoesLimite = limites.filter(l => l.mudanca === 'piorou').map(l => l.eixo);
    mudancas = {
      comparar,
      aprovadasA: dentroA.size, aprovadasB: dentroB.size, total: planta.length,
      baseComum: baseComum.length,
      novas: novas.map(([robo, missao]) => ({ robo, missao })),
      // corrigidas: novas em que a versão anterior tinha defeito do cérebro
      corrigidas: novas.filter(([r, m]) => cartaoA.classes[r]?.[m] === 'defeito' || cartaoA.bloqueado.some(i => i.robo === r && i.missao === m))
                       .map(([robo, missao]) => ({ robo, missao })),
      perdidas: perdidas.map(([robo, missao]) => ({ robo, missao })),
      celulas,
      limites: limites.map(l => ({ eixo: l.eixo, nome: l.nome, a: l.comparada.texto, b: l.testada.texto, mudanca: l.mudanca })),
      regressoesCelula, regressoesLimite,
      nRegressoes: perdidas.length + regressoesCelula.length + regressoesLimite.length
    };
  }

  // ---- fichas de falha
  const fichas = [];
  for (const [r, m] of planta) {
    const clsNom = cartaoB.classes[r]?.[m];
    if (clsNom !== 'liberado' && clsNom !== 'testar') {
      // não faz nem no nominal: uma ficha só, na condição nominal
      fichas.push(montarFicha({ r, m, condId: 'nominal', b: dB.nominal[r][m], e: esp.nominal[r][m], opc, nova: false, seed0 }));
      continue;
    }
    for (const eixo of EIXOS) for (const nivel of eixo.niveis) {
      const id = idCondicao(eixo, nivel);
      if (!dB[id] || !esp[id]) break;
      const b = dB[id][r][m];
      if (seMantem(b, opc.tol, opc.proibida)) continue;
      fichas.push(montarFicha({ r, m, condId: id, b, e: esp[id][r][m], opc, nova: novasSet.has(chave(r, m)), seed0 }));
      break;
    }
  }
  const ordemR = r => frota.indexOf(r), ordemM = m => rotas.indexOf(m);
  const ordemCond = id => { const c = condById(id); return c.eixo ? EIXOS.findIndex(e => e.id === c.eixo) * 10 + eixoById(c.eixo).niveis.indexOf(c.nivel) : -1; };
  fichas.sort((a, b) => (b.nova - a.nova) || (PESO[b.pior] - PESO[a.pior]) || (b.nFalhas - a.nFalhas) ||
    (ordemR(a.robo) - ordemR(b.robo)) || (ordemM(a.missao) - ordemM(b.missao)) || (ordemCond(a.cond) - ordemCond(b.cond)));
  fichas.forEach((f, i) => { f.id = `F-${String(i + 1).padStart(2, '0')}`; });

  // ---- plano de teste em campo: só a fronteira do que o relatório libera
  // (a) fichas em combinações liberadas num nível que o limite declarado cobre: defeito vira teste,
  //     limite físico vira decisão; (b) as combinações novas; (c) células amarelas do nominal.
  const dentroDoLimite = f => {
    if (f.cond === 'nominal' || !dentroB.has(chave(f.robo, f.missao))) return false;
    const l = limB[f.eixo];
    return l && f.nivel <= l.limite;
  };
  const itens = [];
  const nomeR = r => nomeCurtoRobo(r);
  const naFronteira = fichas.filter(dentroDoLimite);
  for (const f of naFronteira.filter(f => f.causa === 'defeito').sort((a, b) => PESO[b.pior] - PESO[a.pior]))
    itens.push({ tipo: 'teste', ficha: f.id, robo: f.robo, missao: f.missao, cond: f.cond,
      situacao: `${nomeR(f.robo)}, rota ${f.missao}: ${procedimento(f.eixo, f.nivel)}`, criterio: criterioCampo(f.pior), campo: '/10' });
  if (novas.length)
    itens.push({ tipo: 'novas', combinacoes: novas.map(([robo, missao]) => ({ robo, missao })), cond: 'nominal',
      situacao: `As ${novas.length} combinações novas (${descreverCombinacoes(novas)}): ${procedimento(null)}`,
      criterio: `10 de 10 em cada combinação`, campo: `/${10 * novas.length}` });
  // limite físico: uma decisão por robô e perturbação (nenhum piloto passa; não é teste do cérebro)
  const decisoes = {};
  for (const f of naFronteira.filter(f => f.causa === 'limite')) (decisoes[`${f.robo}|${f.eixo}`] ||= []).push(f);
  for (const fs of Object.values(decisoes)) {
    const f = fs[0];
    const rotasTxt = fs.map(x => x.missao + (fs.some(y => y.nivel !== x.nivel) ? ` (${eixoById(x.eixo).fmt(x.nivel)})` : '')).join(', ');
    itens.push({ tipo: 'decisao', ficha: fs.map(x => x.id).join(', '), fichas: fs.map(x => x.id), robo: f.robo, missao: f.missao, cond: f.cond,
      combinacoes: fs.map(x => ({ robo: x.robo, missao: x.missao, cond: x.cond })),
      situacao: `${nomeR(f.robo)}, rota${fs.length > 1 ? 's' : ''} ${rotasTxt}: ${procedimento(f.eixo, Math.min(...fs.map(x => x.nivel)))} (limite físico: a referência também falha)`,
      criterio: 'decidir se a planta precisa dessa manobra; se sim, restringir a condição na operação', campo: 'decisão' });
  }
  for (const t of cartaoB.testes.filter(t => t.cond === 'nominal'))
    itens.push({ tipo: 'teste', robo: t.robo, missao: t.missao, cond: 'nominal',
      situacao: `${nomeR(t.robo)}, rota ${t.missao}: ${procedimento(null)} (${GRAV_TEXTO[t.gravidade]} na simulação)`,
      criterio: criterioCampo(t.gravidade), campo: '/10' });
  const planoCampo = itens.slice(0, 8).map((it, i) => ({ n: i + 1, ...it }));

  // ---- veredito
  const bloqNominal = cartaoB.bloqueado.filter(i => i.origem !== 'minimo');
  const bloqMinimo = cartaoB.bloqueado.filter(i => i.origem === 'minimo');
  const foraFisico = cartaoB.fora;
  const motivosNao = [], ressalvas = [];
  if (!planta.length) motivosNao.push('a operação da planta não tem nenhuma combinação de robô e rota');
  if (bloqNominal.length) motivosNao.push(`defeito do cérebro em ${bloqNominal.length} combinaç${bloqNominal.length > 1 ? 'ões' : 'ão'} da planta (${descreverCombinacoes(bloqNominal.map(i => [i.robo, i.missao]))})`);
  for (const mn of ap.minimos) {
    const bl = bloqMinimo.filter(i => i.eixo === mn.eixo);
    if (bl.length) motivosNao.push(`mínimo de ${NOME_PERT[mn.eixo]} (${eixoById(mn.eixo).fmt(mn.nivel)}) não atendido em ${bl.length} combinaç${bl.length > 1 ? 'ões' : 'ão'}`);
  }
  if (perdidas.length) motivosNao.push(`${perdidas.length} combinaç${perdidas.length > 1 ? 'ões' : 'ão'} que a ${versaoCurta(comparar)} fazia e esta não faz (${descreverCombinacoes(perdidas)})`);
  const fragilEm = limitesNovas.filter(l => l.fragil);
  if (fragilEm.length) ressalvas.push(`as ${novas.length} combinações novas são frágeis: ${fragilEm.map(l => `${NOME_PERT[l.eixo]} ${l.testada.texto}`).join('; ')}`);
  if (mudancas?.regressoesLimite.length) ressalvas.push(`limite pior que o da ${versaoCurta(comparar)} em ${juntar(mudancas.regressoesLimite.map(e => NOME_PERT[e]))}`);
  if (mudancas?.regressoesCelula.length) ressalvas.push(`${mudancas.regressoesCelula.length} combinação(ões) passaram a falhar num nível de perturbação menor que na ${versaoCurta(comparar)}`);
  if (foraFisico.length) ressalvas.push(`${foraFisico.length} combinaç${foraFisico.length > 1 ? 'ões' : 'ão'} da planta fora do alcance físico (nenhum piloto consegue)`);
  const nTestes = planoCampo.length;
  if (nTestes && !ressalvas.length) ressalvas.push(`${nTestes} caso${nTestes > 1 ? 's' : ''} de fronteira para testar em campo`);
  const codigo = motivosNao.length ? 'nao' : ressalvas.length || nTestes ? 'ressalva' : 'apto';
  const TITULO = { apto: 'Apto', ressalva: 'Apto com ressalva', nao: 'Não apto' };
  let selo = TITULO[codigo];
  if (codigo === 'ressalva' && novas.length && fragilEm.length) selo = `Apto · ${novas.length} combinações novas com ressalva`;

  const vB = versaoCurta(piloto), vA = comparar ? versaoCurta(comparar) : null;
  let recomendacao;
  if (codigo === 'nao') {
    recomendacao = comparar ? `Não instalar a ${vB}: ${motivosNao[0]}.` : `Não liberar: ${motivosNao[0]}.`;
    if (bloqNominal.length && !perdidas.length) recomendacao += ` Alternativa: tirar da operação as combinações bloqueadas, ou o fornecedor declarar essa limitação no escopo.`;
  } else if (codigo === 'ressalva') {
    if (novas.length && fragilEm.length)
      recomendacao = `Instalar a ${vB} e liberar as combinações novas (${descreverCombinacoes(novas)}) só depois dos testes em campo.`;
    else recomendacao = `Liberar dentro dos limites de operação medidos, depois dos ${nTestes} teste${nTestes > 1 ? 's' : ''} em campo do plano.`;
  } else recomendacao = comparar ? `Instalar a ${vB}.` : 'Liberar dentro dos limites de operação medidos.';

  // ---- resumo em texto corrido
  const resumo = [];
  if (comparar) {
    const nReg = mudancas.nRegressoes;
    const melhorouEm = limites.filter(l => l.mudanca === 'melhorou').map(l => NOME_PERT[l.eixo]);
    resumo.push(nReg
      ? `A ${vB} piorou em relação à ${vA}: ${nReg} regressão(ões) nas ${baseComum.length} combinações que as duas fazem.`
      : `A ${vB} não piorou em nada do que a ${vA} já fazia: nas mesmas ${baseComum.length} combinações, ela empata ou melhora em todas as perturbações testadas` +
        (melhorouEm.length ? ` (melhora em ${juntar(melhorouEm)})` : '') + '.');
    if (novas.length) resumo.push(`Passa a fazer ${novas.length} combinaç${novas.length > 1 ? 'ões' : 'ão'} que a ${vA} não fazia (${descreverCombinacoes(novas)})` +
      (fragilEm.length ? `, mas elas são frágeis: ${fragilEm.map(l => `${NOME_PERT[l.eixo]} ${l.testada.texto}`).join('; ')}.` : '.'));
  } else {
    resumo.push(`${dentroB.size} de ${planta.length} combinações da planta aprovadas.` +
      (bloqNominal.length ? ` Defeito do cérebro em ${descreverCombinacoes(bloqNominal.map(i => [i.robo, i.missao]))}.` : ''));
  }
  if (ap.foraEscopo.length) resumo.push(`Fora do teste: ${juntar(ap.foraEscopo.map(i => `${roboById(i.robo).nome} (${i.origem === 'fornecedor' ? 'fora do escopo declarado pelo fornecedor' : 'não usado na planta'})`))}.`);

  // ---- identificação
  const classesFrota = new Set(frota.map(r => bodyClass(buildBody(roboById(r).spec))));
  const minTxt = ap.minimos.map(mn => `tolerar ${NOME_PERT[mn.eixo]} ≥ ${eixoById(mn.eixo).fmt(mn.nivel)}`);
  const identificacao = {
    testada: { id: piloto, nome: nomePiloto(piloto), arquivo: arquivoDe(piloto), versaoModelo: meta.versoes?.[piloto] || null },
    comparada: comparar ? { id: comparar, nome: nomePiloto(comparar), arquivo: arquivoDe(comparar), versaoModelo: meta.versoes?.[comparar] || null } : null,
    ambiente: `Galpão ${WAREHOUSE.W} × ${WAREHOUSE.H} m, ${WAREHOUSE.aisles.length} corredores, ${rotas.length} rotas (${rotas[0]}–${rotas[rotas.length - 1]})`,
    rotas: ap.missoes, robos: ap.robos,
    frota: `${frota.length} robôs de ${classesFrota.size} classes cinemáticas` + (ap.robos.length < frota.length || ap.missoes.length < rotas.length
      ? `; na planta: ${ap.robos.length} robôs, ${ap.missoes.length} rotas` : ''),
    amostragem: { reps, sementes: [seed0, seed0 + reps - 1], texto: `${reps} corridas por combinação, sementes ${seed0}–${seed0 + reps - 1}, as mesmas para todos os pilotos` },
    criterios: [`taxa ≥ ${Math.round(100 * ap.tol)}% por combinação`, PROIBIDAS[ap.proibida] === 'nenhuma' ? 'sem gravidade proibida' : `nenhuma ${PROIBIDAS[ap.proibida]}`, ...minTxt].join('; '),
    escopo: cfg.escopo.map(c => CLASSES_ROBO[c]),
    referencia: 'controlador cinemático da classe de cada robô',
    ferramenta: VERSAO_FERRAMENTA,
    preCalculo: dados.gerado || null,
    responsavel: ''
  };

  // ---- o que não foi testado e premissas
  const noMax = limites.filter(l => l.testada.maximo && l.eixo !== 'giro' && !eixoById(l.eixo).binario)
    .map(l => { const e = eixoById(l.eixo); return `${NOME_PERT[l.eixo]} acima de ${e.fmt(e.niveis[e.niveis.length - 1])}`; });
  const naoTestado = [
    'Perturbações combinadas: cada uma foi testada sozinha.',
    noMax.length ? `Níveis acima dos testados (${juntar(noMax)}).` : 'Níveis acima dos testados.',
    'Carga, piso escorregadio e desgaste: a física da simulação não os representa.',
    'Percepção real: o cérebro recebe a direção do alvo pronta, sem câmera nem lidar.',
    'Robôs fora da frota da planta.',
    `Amostra: ${reps} corridas por combinação. Um resultado de ${reps} de ${reps} não garante 100% em campo.`
  ];
  const premissas = 'Simulação 2D de corpo rígido, com atrito simplificado e mapa conhecido. O resultado serve para decidir onde concentrar o teste em campo, não para substituí-lo.';

  return {
    piloto, comparar, config: cfg, aplicada: ap,
    identificacao,
    veredito: { codigo, titulo: TITULO[codigo], selo, motivos: motivosNao, ressalvas, recomendacao },
    numeros: { aprovadas: dentroB.size, total: planta.length, novas: novas.length, regressoes: mudancas?.nRegressoes ?? null, testesCampo: planoCampo.length },
    resumo,
    mudancas,
    base: { tipo: comparar ? 'comum' : 'propria', n: baseComum.length, combinacoes: baseComum.map(([robo, missao]) => ({ robo, missao })) },
    limites, limitesNovas,
    falhas: fichas,
    planoCampo, planoCampoTotal: itens.length,
    naoTestado, premissas,
    classes: cartaoB.classes, classesComparada: cartaoA?.classes || null,
    foraEscopo: ap.foraEscopo, foraFisico: foraFisico.map(i => ({ robo: i.robo, missao: i.missao })),
    bloqueado: cartaoB.bloqueado.map(i => ({ robo: i.robo, missao: i.missao, origem: i.origem || 'nominal', eixo: i.eixo || null, nivel: i.nivel ?? null }))
  };
}

const arquivoDe = id => id === 'especialista' ? null : /^cerebro[1-4]$/.test(id) ? 'brains.json' : `${id}.json`;

// "Carro e Empilhadeira em m6, m7" quando dá para agrupar; senão a lista.
export function descreverCombinacoes(lista) {
  const porRobo = {};
  for (const [r, m] of lista) (porRobo[r] ||= []).push(m);
  const grupos = {};
  for (const [r, ms] of Object.entries(porRobo))
    (grupos[ms.length === MISSIONS.length ? 'todas as rotas' : ms.join(', ')] ||= []).push(nomeCurtoRobo(r));
  return Object.entries(grupos).map(([ms, rs]) => `${juntar(rs)} em ${ms}`).join('; ');
}

// ------------------------------------------------------------------ grade da página Validação
// Estado de cada combinação robô × rota numa condição, para a grade que só destaca exceções:
// 'ok' (aprovada), 'melhorou' / 'piorou' (em relação à versão comparada), 'ressalva' (testar em
// campo), 'defeito' (do cérebro), 'limite' (físico: nem a referência consegue), 'fora' (fora da
// planta ou do escopo declarado). rel: o objeto de montarRelatorio com a mesma configuração.
export const ICONE_GRAV = { grave: '✸', raspao: '≈', travou: '◷', quase: '◌' };
export function estadosDaGrade({ dados, rel, cond = 'nominal' }) {
  const P = dados.pilotos || dados, esp = P.especialista;
  const dB = P[rel.piloto][cond], dA = rel.comparar ? P[rel.comparar][cond] : null, dE = esp[cond];
  if (!dB || !dE || (rel.comparar && !dA)) return null;
  const opc = { tol: rel.aplicada.tol, proibida: rel.aplicada.proibida };
  const naPlanta = (r, m) => rel.aplicada.robos.includes(r) && rel.aplicada.missoes.includes(m);
  const novas = new Set((rel.mudancas?.novas || []).map(c => chave(c.robo, c.missao)));
  const bloqMin = new Set(rel.bloqueado.filter(i => i.origem === 'minimo').map(i => chave(i.robo, i.missao)));
  const dentro = c => c === 'liberado' || c === 'testar';
  const out = {};
  for (const f of FLEET) {
    const r = f.id;
    out[r] = {};
    for (const m of MISSIONS.map(x => x.id)) {
      const b = dB[r][m], e = dE[r][m], a = dA ? dA[r][m] : null;
      const clsB = classificar(b, e, opc), clsA = a ? classificar(a, e, opc) : null;
      const g = piorDaCelula(b);
      const tx = `${b.ok}/${b.n}`;
      let estado, rotulo = '';
      if (!naPlanta(r, m)) { estado = 'fora'; rotulo = '—'; }
      else if (clsB === 'limite') { estado = 'limite'; }
      else if (a && dentro(clsB) && !dentro(clsA)) { estado = 'melhorou'; rotulo = cond === 'nominal' && novas.has(chave(r, m)) ? '▲ novo' : `▲ ${tx}`; }
      else if (a && !dentro(clsB) && dentro(clsA)) { estado = 'piorou'; rotulo = `▼ ${tx}`; }
      else if (clsB === 'defeito') { estado = 'defeito'; rotulo = `${tx}${ICONE_GRAV[g] ? ' ' + ICONE_GRAV[g] : ''}`; }
      else if (cond === 'nominal' && bloqMin.has(chave(r, m))) { estado = 'defeito'; rotulo = 'mín.'; }
      else if (clsB === 'testar') { estado = 'ressalva'; rotulo = ICONE_GRAV[g] || tx; }
      else estado = 'ok';
      out[r][m] = { estado, rotulo, clsB, clsA, gravidade: g, nova: novas.has(chave(r, m)), minimo: bloqMin.has(chave(r, m)),
                    b: { ok: b.ok, n: b.n }, a: a ? { ok: a.ok, n: a.n } : null, e: { ok: e.ok, n: e.n } };
    }
  }
  return out;
}
const piorDaCelula = cel => {
  const conta = g => cel.g[GRAVIDADES.indexOf(g)];
  return ['grave', 'raspao', 'travou', 'quase'].find(g => conta(g) > 0) || 'ok';
};
