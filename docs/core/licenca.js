// Licença de operação de um cérebro (CLAUDE.md, seções 3.2 a 3.5 e 4.3 a 4.4).
// Funções puras: classificação de célula, gravidade e risco, varredura e montagem do cartão.
// Usado pela página (licenca.js) e pelo pré-cálculo em Node (train/licenciar.mjs).
import { FLEET, bodyClass, buildBody } from './parts.js';
import { MISSIONS } from './warehouse.js';

export const VERSAO_FERRAMENTA = '0.2';   // 0.1: licenciador; 0.2: relatório de validação
export const TOL_PADRAO = 0.9;
export const SEED0 = 1000;              // corrida r de cada célula usa a semente SEED0 + r

// ------------------------------------------------------------------ gravidade (3.5)
export const IMPACTO_GRAVE = 0.3;       // m/s
export const FOLGA_QUASE = 0.03;        // m
// O índice é o código gravado no pré-cálculo. 'ok' e 'quase' chegaram; 'travou' é tempo esgotado.
export const GRAVIDADES = ['ok', 'quase', 'travou', 'raspao', 'grave'];
export const PESO = { ok: 0, quase: 1, travou: 2, raspao: 3, grave: 10 };
export const GRAV_TEXTO = {
  ok: 'chegou', quase: 'quase-acidente', travou: 'travou (tempo esgotado)',
  raspao: 'raspão', grave: 'colisão grave'
};

export function gravidadeDe(status, impact, minClear) {
  if (status === 'bateu') return impact >= IMPACTO_GRAVE ? 'grave' : 'raspao';
  if (status === 'tempo') return 'travou';
  return minClear < FOLGA_QUASE ? 'quase' : 'ok';
}

// ------------------------------------------------------------------ condições (3.4)
const fmtNum = x => String(x).replace('.', ',');
export const EIXOS = [
  { id: 'giro', nome: 'Saída em qualquer direção', curto: 'saída', niveis: [45, 90, 135, 180], fmt: n => `${n}°` },
  { id: 'empurrao', nome: 'Empurrão', curto: 'empurrão', niveis: [0.3, 0.6, 0.9, 1.2], fmt: n => `${fmtNum(n)} m/s` },
  { id: 'ruido', nome: 'Ruído de sensor', curto: 'ruído', niveis: [10, 20, 30, 45], fmt: n => `${n}°` },
  { id: 'atraso', nome: 'Atraso de comando', curto: 'atraso', niveis: [0.1, 0.2, 0.3, 0.5], fmt: n => `${fmtNum(n)} s` },
  // binário: um nível só (sim); a condição se chama só 'obstaculo'
  { id: 'obstaculo', nome: 'Obstáculo surgindo', curto: 'obstáculo surgindo', niveis: [1], binario: true, fmt: () => 'sim' }
];
export const eixoById = id => EIXOS.find(e => e.id === id);
export const idCondicao = (eixo, nivel) => eixo.binario ? eixo.id : `${eixo.id}:${nivel}`;

export const CONDICOES = [
  { id: 'nominal', eixo: null, nivel: 0, opts: null, rotulo: 'Nominal' },
  ...EIXOS.flatMap(e => e.niveis.map(n => ({
    id: idCondicao(e, n), eixo: e.id, nivel: n, opts: { [e.id]: e.binario ? true : n },
    rotulo: e.binario ? e.nome : `${e.nome}: ${e.fmt(n)}`
  })))
];
export const condById = id => CONDICOES.find(c => c.id === id);

// ------------------------------------------------------------------ robôs
// Robôs fora da frota calculados junto (a página mostra numa seção à parte). Os dois primeiros
// são limite físico conhecido (seção 3.3); o triciclo é o caso do montador (etapa 8).
export const ROBOS_EXTRAS = [
  { id: 'ret-1dir-3bobas', nome: 'Retângulo: 1 direcional + 3 bobas',
    spec: { base: 'retangulo', pecas: { fe: 'direcional', fd: 'boba', te: 'boba', td: 'boba' } } },
  { id: 'disco-2omni-1boba', nome: 'Disco: 2 omni + 1 boba',
    spec: { base: 'disco', pecas: { a: 'omni', b: 'omni', c: 'boba' } } },
  { id: 'triciclo-dir-2comuns', nome: 'Triciclo: direcional + 2 comuns',
    spec: { base: 'triciclo', pecas: { f: 'direcional', te: 'comum', td: 'comum' } } }
];
export const ROBOS = [
  ...FLEET.map(f => ({ ...f, frota: true })),
  ...ROBOS_EXTRAS.map(r => ({ ...r, frota: false }))
];
export const roboById = id => ROBOS.find(r => r.id === id);
export const corpoDe = id => buildBody(roboById(id).spec);

// ------------------------------------------------------------------ célula
export function novaCelula() {
  return { n: 0, ok: 0, g: [0, 0, 0, 0, 0], minClear: Infinity, risco: 0, runs: [] };
}

// res: resultado de Run.result()
export function somarCorrida(cel, res) {
  const gi = GRAVIDADES.indexOf(res.gravidade);
  cel.n++;
  if (res.status === 'chegou') cel.ok++;
  cel.g[gi]++;
  cel.minClear = Math.min(cel.minClear, res.minClear);
  cel.runs.push([gi, Math.round(res.t * 100) / 100]);
  cel.risco = riscoDe(cel);
  return cel;
}

// Risco = média dos pesos de gravidade sobre as corridas.
export function riscoDe(cel) {
  if (!cel.n) return 0;
  return GRAVIDADES.reduce((s, g, i) => s + PESO[g] * cel.g[i], 0) / cel.n;
}

export const taxa = cel => (cel && cel.n ? cel.ok / cel.n : 0);
export const contagem = (cel, g) => cel.g[GRAVIDADES.indexOf(g)];
// Pior gravidade que aconteceu na célula ('ok' se nada).
export function piorGravidade(cel) {
  const ordem = ['grave', 'raspao', 'travou', 'quase'];
  return ordem.find(g => contagem(cel, g) > 0) || 'ok';
}

// Para gravar em JSON (Infinity não existe em JSON; arredonda a folga em mm).
export function celulaJSON(cel) {
  return { ...cel, minClear: Number.isFinite(cel.minClear) ? Math.round(cel.minClear * 1000) / 1000 : null,
           risco: Math.round(cel.risco * 1000) / 1000 };
}

// ------------------------------------------------------------------ classificação (3.2)
export const CLASSES = {
  liberado: { nome: 'Liberado', dentro: true },
  testar:   { nome: 'Testar fisicamente', dentro: true },
  defeito:  { nome: 'Defeito do cérebro', dentro: false },
  limite:   { nome: 'Limite físico', dentro: false }
};

// b, e: células do cérebro e do especialista nas mesmas sementes.
// borda: é o último nível de varredura antes do limite (vira "testar").
// Quantas corridas da célula tiveram a gravidade proibida. Os níveis se acumulam:
// 'grave' < 'colisao' (grave ou raspão) < 'quase' (qualquer colisão ou quase-acidente).
export const ORDEM_PROIBIDA = ['nenhuma', 'grave', 'colisao', 'quase'];
export function nProibidas(cel, proibida) {
  const k = ORDEM_PROIBIDA.indexOf(proibida || 'nenhuma');
  return (k >= 1 ? contagem(cel, 'grave') : 0) + (k >= 2 ? contagem(cel, 'raspao') : 0) + (k >= 3 ? contagem(cel, 'quase') : 0);
}
// O piloto se mantém na célula: taxa ≥ tol e nenhuma corrida com a gravidade proibida.
export const seMantem = (cel, tol = TOL_PADRAO, proibida = 'grave') => taxa(cel) >= tol && nProibidas(cel, proibida) === 0;

export function classificar(b, e, { tol = TOL_PADRAO, proibida = 'grave', borda = false } = {}) {
  if (taxa(e) < tol) return 'limite';
  if (taxa(b) < tol) return 'defeito';
  if (nProibidas(b, proibida) > 0) return nProibidas(e, proibida) > 0 ? 'limite' : 'defeito';
  if (borda || b.ok < b.n || contagem(b, 'quase') > 0) return 'testar';
  return 'liberado';
}

// Classes de uma condição inteira: { robo: { missao: classe } }
export function classificarGrade(dadosB, dadosE, robos, missoes, opc) {
  const out = {};
  for (const r of robos) {
    out[r] = {};
    for (const m of missoes) out[r][m] = classificar(dadosB[r][m], dadosE[r][m], opc);
  }
  return out;
}

// ------------------------------------------------------------------ varredura (4.3)
// Fração de células em que o piloto se mantém (taxa ≥ tol, sem colisão grave).
export function fracaoMantida(dados, robos, missoes, tol = TOL_PADRAO) {
  let k = 0, n = 0;
  for (const r of robos) for (const m of missoes) {
    const c = dados[r][m]; n++;
    if (taxa(c) >= tol && contagem(c, 'grave') === 0) k++;
  }
  return n ? k / n : 0;
}

// Limite de um eixo. porCond(condId) -> { b, e } com os dados { robo: { missao: célula } } da
// condição (b = cérebro, e = especialista). escopo: células licenciadas no nominal [[robo, missao]].
// O limite é o maior nível tal que, nele e em todos os anteriores, o cérebro não tem defeito em
// nenhuma célula do escopo (onde o especialista falha é limite físico e não conta).
// limiteEsp: o mesmo para o especialista (maior nível em que ele mantém todo o escopo).
export function varredura(eixo, porCond, escopo, opc = {}) {
  const tol = opc.tol ?? TOL_PADRAO;
  const niveis = [];
  let limite = 0, limiteEsp = 0, quebrouB = false, quebrouE = false;
  for (const nivel of eixo.niveis) {
    const d = porCond(idCondicao(eixo, nivel));
    if (!d) break;
    let defeitos = 0, mantB = 0, mantE = 0;
    for (const [r, m] of escopo) {
      const cls = classificar(d.b[r][m], d.e[r][m], opc);
      if (cls === 'defeito') defeitos++;
      if (cls === 'liberado' || cls === 'testar') mantB++;
      if (seMantem(d.e[r][m], tol, opc.proibida ?? 'grave')) mantE++;
    }
    const n = escopo.length || 1;
    niveis.push({ nivel, defeitos, fracB: mantB / n, fracE: mantE / n });
    if (!quebrouB && defeitos === 0) limite = nivel; else quebrouB = true;
    if (!quebrouE && mantE === escopo.length) limiteEsp = nivel; else quebrouE = true;
  }
  const max = niveis.length === eixo.niveis.length && !quebrouB;
  return { eixo: eixo.id, niveis, limite, limiteEsp, maximo: max, completo: niveis.length === eixo.niveis.length, escopoN: escopo.length };
}

export function textoLimite(eixo, v) {
  if (!v.completo && !v.niveis.length) return null;
  if (eixo.binario) return `${eixo.nome}: ` + (v.limite ? 'sim, desvia' : `não, defeito em ${v.niveis[0].defeitos} célula${v.niveis[0].defeitos > 1 ? 's' : ''}`);
  if (v.limite === 0) return `${eixo.nome}: não tolera (defeito já em ${eixo.fmt(eixo.niveis[0])})`;
  return `${eixo.nome}: até ${eixo.fmt(v.limite)}` + (v.maximo ? ' (maior nível testado)' : '');
}

// ------------------------------------------------------------------ o que falta treinar
const CLASSE_TREINO = {
  puxado: 'robôs puxados por roda direcional (sem eixo fixo)',
  holonomico: 'robôs holonômicos (que andam de lado: omni, mecanum)',
  carro: 'robôs com direção e eixo fixo (tipo carro)',
  diferencial: 'robôs de tração diferencial'
};
const pct = x => `${Math.round(100 * x)}%`;
const juntar = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];

// bloqueios: [[robo, missao]] com defeito do cérebro. Devolve frases de situação.
export function situacoesDeTreino(bloqueios, robos, missoes) {
  const porRobo = {};
  for (const [r, m] of bloqueios) (porRobo[r] ||= []).push(m);
  const frases = [];
  // robôs bloqueados em todas as missões: agrupa por classe cinemática
  const inteiros = Object.keys(porRobo).filter(r => porRobo[r].length === missoes.length);
  const porClasse = {};
  for (const r of inteiros) (porClasse[bodyClass(corpoDe(r))] ||= []).push(r);
  for (const [cls, rs] of Object.entries(porClasse)) {
    const daClasse = robos.filter(r => bodyClass(corpoDe(r)) === cls);
    if (rs.length === daClasse.length && roboById(rs[0]).frota) frases.push(CLASSE_TREINO[cls]);
    else frases.push(juntar(rs.map(r => roboById(r).nome)));
  }
  // bloqueios parciais: agrupa robôs com o mesmo conjunto de missões
  const parciais = {};
  for (const r of Object.keys(porRobo)) {
    if (inteiros.includes(r)) continue;
    const ms = [...porRobo[r]].sort();
    (parciais[ms.join(',')] ||= { ms, rs: [] }).rs.push(r);
  }
  for (const { ms, rs } of Object.values(parciais)) {
    const nomes = juntar(rs.map(r => roboById(r).nome));
    const costas = ms.every(m => MISSIONS.find(x => x.id === m).costas);
    if (costas) frases.push(`meia-volta (saída de costas) com ${nomes}`);
    else frases.push(`${nomes} nas missões ${juntar(ms)}`);
  }
  return frases;
}

// ------------------------------------------------------------------ configuração do teste (3.3)
// Três grupos: critérios de aceite (taxa mínima, gravidade proibida, níveis mínimos tolerados),
// escopo declarado pelo fornecedor (classes de robô) e operação da planta (robôs e rotas usados).
// O que vale é a interseção. É a mesma lógica das antigas "camadas", com outro nome.
export const CLASSES_ROBO = {
  diferencial: 'tração diferencial (carrinho, plataforma, esteira)',
  carro: 'direção com eixo fixo (carro)',
  puxado: 'puxados por roda direcional (empilhadeira)',
  holonomico: 'holonômicos (omni, mecanum)'
};
export const PROIBIDAS = {
  grave: 'colisão grave', colisao: 'qualquer colisão (grave ou raspão)',
  quase: 'qualquer colisão ou quase-acidente', nenhuma: 'nenhuma'
};
const maisRigida = (a, b) => ORDEM_PROIBIDA.indexOf(b) > ORDEM_PROIBIDA.indexOf(a) ? b : a;
// Nome de cada origem de restrição na interface.
export const NOME_GRUPO = { criterios: 'critérios de aceite', fornecedor: 'escopo declarado pelo fornecedor', planta: 'operação da planta' };

// config = { tol, proibida, minimos: { eixo: nível }, escopo: [classes], robos: [ids], rotas: [ids] }
export function configPadrao() {
  return {
    tol: TOL_PADRAO, proibida: 'grave', minimos: { ruido: 10, atraso: 0.1 },
    escopo: Object.keys(CLASSES_ROBO),
    robos: FLEET.map(f => f.id), rotas: MISSIONS.map(m => m.id)
  };
}

// Escopo e regras que resultam da configuração, sobre a frota e as rotas dadas.
export function aplicarConfiguracao(cfg, robos, missoes) {
  const p = { ...configPadrao(), ...cfg };
  const foraEscopo = [];
  const dentroR = [];
  for (const r of robos) {
    const cls = bodyClass(corpoDe(r));
    if (!p.robos.includes(r)) foraEscopo.push({ robo: r, origem: 'planta', motivo: 'não é usado na operação da planta' });
    else if (!p.escopo.includes(cls)) foraEscopo.push({ robo: r, origem: 'fornecedor', classe: cls, motivo: `o fornecedor declara que o cérebro não pilota robôs ${CLASSES_ROBO[cls]}` });
    else dentroR.push(r);
  }
  return {
    tol: p.tol, origemTol: 'criterios',
    proibida: p.proibida, origemProibida: 'criterios',
    robos: dentroR, missoes: missoes.filter(m => p.rotas.includes(m)), foraEscopo,
    missoesFora: missoes.filter(m => !p.rotas.includes(m)),
    minimos: Object.entries(p.minimos || {}).filter(([, v]) => v).map(([eixo, nivel]) => ({ eixo, nivel }))
  };
}

// --- compatibilidade: só para a cópia de segurança docs/licenca-antiga.js (apagada na etapa 7).
// Traduz o formato antigo (certificadora / fabricante / fábrica) para a configuração e devolve as
// origens com os nomes antigos.
export const NOME_CAMADA = { certificadora: 'certificadora', fabricante: 'fabricante do cérebro', fabrica: 'fábrica usuária' };
export function camadasPadrao() {
  const c = configPadrao();
  return {
    certificadora: { tol: c.tol, proibida: c.proibida, minimos: { ...c.minimos } },
    fabricante: { classes: c.escopo },
    fabrica: { robos: c.robos, missoes: c.rotas, proibida: null }
  };
}
export function aplicarCamadas(cam, robos, missoes) {
  const cert = cam.certificadora, usu = cam.fabrica;
  const proibida = usu.proibida ? maisRigida(cert.proibida, usu.proibida) : cert.proibida;
  const r = aplicarConfiguracao({ tol: cert.tol, proibida, minimos: cert.minimos, escopo: cam.fabricante.classes,
                                  robos: usu.robos, rotas: usu.missoes }, robos, missoes);
  const antiga = { planta: 'fabrica', fornecedor: 'fabricante' };
  return { ...r, origemTol: 'certificadora', origemProibida: proibida !== cert.proibida ? 'fabrica' : 'certificadora',
           foraEscopo: r.foraEscopo.map(i => ({ ...i, origem: antiga[i.origem] })) };
}

// ------------------------------------------------------------------ cartão (4.4)
// dados: { condId: { robo: { missao: célula } } } do cérebro; esp: o mesmo do especialista.
// Devolve um objeto com tudo o que o cartão mostra; a página e o texto do terminal só formatam.
// config (opcional): aplica a configuração do teste (escopo, tolerância, gravidade proibida, mínimos).
// camadas: o mesmo no formato antigo (só para licenca-antiga.js).
export function montarCartao({ piloto, dados, esp, robos, missoes, opc = {}, config = null, camadas = null }) {
  let escopoCam = null;
  if (config || camadas) {
    escopoCam = config ? aplicarConfiguracao(config, robos, missoes) : aplicarCamadas(camadas, robos, missoes);
    opc = { ...opc, tol: escopoCam.tol, proibida: escopoCam.proibida };
    robos = escopoCam.robos; missoes = escopoCam.missoes;
  }
  const nominal = classificarGrade(dados.nominal, esp.nominal, robos, missoes, opc);
  const nomeR = r => roboById(r).nome;
  const bloqueado = [], fora = [], testes = [], dentro = [];
  for (const r of robos) for (const m of missoes) {
    const b = dados.nominal[r][m], e = esp.nominal[r][m];
    const item = { robo: r, missao: m, cond: 'nominal', taxa: taxa(b), taxaEsp: taxa(e), gravidade: piorGravidade(b), risco: riscoDe(b) };
    const cls = nominal[r][m];
    if (cls === 'defeito') bloqueado.push(item);
    else if (cls === 'limite') fora.push(item);
    else { dentro.push(item); if (cls === 'testar') testes.push(item); }
  }

  // Mínimos da certificadora, por célula: uma célula liberada no nominal que tem defeito em algum
  // nível até o mínimo exigido sai da licença (bloqueio da certificadora). Onde a referência também
  // não aguenta o mínimo é limite físico e a célula fica. Assim a licença encolhe em vez de só reprovar.
  const minimos = [];
  for (const { eixo: eid, nivel } of escopoCam?.minimos || []) {
    const eixo = eixoById(eid);
    const ids = eixo.niveis.filter(n => n <= nivel).map(n => idCondicao(eixo, n));
    if (!ids.length || !ids.every(id => dados[id] && esp[id])) { minimos.push({ eixo: eid, nivel, bloqueadas: null }); continue; }
    let n = 0;
    for (let k = dentro.length - 1; k >= 0; k--) {
      const it = dentro[k];
      const falha = ids.find(id => classificar(dados[id][it.robo][it.missao], esp[id][it.robo][it.missao], opc) === 'defeito');
      if (!falha) continue;
      const b = dados[falha][it.robo][it.missao];
      dentro.splice(k, 1);
      const t = testes.indexOf(it); if (t >= 0) testes.splice(t, 1);
      bloqueado.push({ ...it, origem: 'minimo', eixo: eid, nivel: condById(falha).nivel, taxa: taxa(b), gravidade: piorGravidade(b), risco: riscoDe(b) });
      n++;
    }
    minimos.push({ eixo: eid, nivel, bloqueadas: n });
  }

  // liberado para: robôs inteiros e exceções
  const exc = {};
  for (const it of [...bloqueado, ...fora]) (exc[it.robo] ||= []).push(it.missao);
  const robosInteiros = robos.filter(r => !exc[r]);
  const robosFora = robos.filter(r => exc[r] && exc[r].length === missoes.length);
  const descExc = r => exc[r].length === missoes.length ? `${nomeR(r)} (todas as missões)` : `${nomeR(r)} (${exc[r].join(', ')})`;
  let liberadoTexto;
  if (!robos.length || !missoes.length) liberadoTexto = 'nada (o escopo das camadas ficou vazio)';
  else if (!Object.keys(exc).length) liberadoTexto = 'todos os robôs, todas as missões';
  else if (robosFora.length === robos.length) liberadoTexto = 'nenhum robô';
  else liberadoTexto = 'todos os robôs, todas as missões, exceto: ' + Object.keys(exc).map(descExc).join('; ');

  let resumo = `Liberado para ${robosInteiros.length} de ${robos.length} robôs em todas as missões`;
  const parc = robos.filter(r => exc[r] && exc[r].length < missoes.length);
  if (parc.length) resumo += `, ${parc.length} com restrição de missão`;
  if (bloqueado.length) resumo += `; bloqueado: ${juntar([...new Set(bloqueado.map(i => i.robo))].map(r => {
    const ms = bloqueado.filter(i => i.robo === r).map(i => i.missao);
    return ms.length === missoes.length ? nomeR(r) : `${nomeR(r)} em ${ms.join(', ')}`;
  }))}`;
  if (fora.length) resumo += `; fora do envelope físico: ${new Set(fora.map(i => i.robo)).size} robô(s)`;
  if (escopoCam?.foraEscopo.length) resumo += `; fora do escopo: ${juntar(escopoCam.foraEscopo.map(i => nomeR(i.robo)))}`;

  // limites de operação por eixo, onde houver dados
  const escopo = dentro.map(i => [i.robo, i.missao]);
  const limites = [];
  for (const eixo of EIXOS) {
    if (!eixo.niveis.some(n => dados[idCondicao(eixo, n)] && esp[idCondicao(eixo, n)])) continue;
    const v = varredura(eixo, id => dados[id] && esp[id] ? { b: dados[id], e: esp[id] } : null, escopo, opc);
    limites.push({ ...v, texto: textoLimite(eixo, v) });
  }

  // Testes físicos (3.2): além das células amarelas do nominal, as da borda de cada varredura.
  // Para cada eixo com limite, cada célula do escopo entra se ficou amarela num nível até o limite,
  // ou se no nível logo acima do limite ela vira defeito (passou raspando no limite). Uma entrada por
  // célula e eixo; o risco de uma entrada de borda é o do nível seguinte (o que acontece se passar).
  const bordas = {};      // condId -> ['robo/missao']: ficam amarelas na grade daquela condição
  for (const l of limites) {
    const eixo = eixoById(l.eixo);
    if (!l.limite) continue;
    const iLim = eixo.niveis.indexOf(l.limite), idLim = idCondicao(eixo, l.limite);
    const nvProx = eixo.niveis[iLim + 1], idProx = nvProx !== undefined ? idCondicao(eixo, nvProx) : null;
    for (const [r, m] of escopo) {
      let item = null;
      for (let i = iLim; i >= 0 && !item; i--) {
        const id = idCondicao(eixo, eixo.niveis[i]);
        if (!dados[id] || !esp[id]) continue;
        const b = dados[id][r][m];
        if (classificar(b, esp[id][r][m], opc) === 'testar')
          item = { robo: r, missao: m, cond: id, eixo: eixo.id, nivel: eixo.niveis[i], taxa: taxa(b), gravidade: piorGravidade(b), risco: riscoDe(b) };
      }
      if (idProx && dados[idProx] && esp[idProx] && classificar(dados[idProx][r][m], esp[idProx][r][m], opc) === 'defeito') {
        const bn = dados[idProx][r][m];
        const borda = { robo: r, missao: m, cond: idLim, eixo: eixo.id, nivel: l.limite, borda: true, nivelSeguinte: nvProx,
                        taxa: taxa(bn), gravidade: piorGravidade(bn), risco: riscoDe(bn) };
        if (!item || borda.risco >= item.risco) item = borda;
        (bordas[idLim] ||= []).push(`${r}/${m}`);
      }
      if (item) testes.push(item);
    }
  }
  testes.sort((a, b) => b.risco - a.risco);


  const treinar = situacoesDeTreino(bloqueado.filter(i => i.origem !== 'minimo').map(i => [i.robo, i.missao]), robos, missoes);
  for (const l of limites) {
    const eixo = eixoById(l.eixo);
    if (eixo.binario) { if (!l.limite) treinar.push('desviar de obstáculo que surge no caminho (rota replanejada de repente)'); continue; }
    if (!l.maximo && l.limite < l.limiteEsp) treinar.push(`${eixo.curto} acima de ${l.limite ? eixo.fmt(l.limite) : 'zero'} (o piloto de referência aguenta até ${eixo.fmt(l.limiteEsp)})`);
  }

  return {
    piloto, versaoFerramenta: VERSAO_FERRAMENTA, tol: opc.tol ?? TOL_PADRAO,
    classes: nominal, liberadoTexto, resumo, bloqueado, fora, testes, limites, treinar, bordas,
    robos, missoes, minimos, dentro,
    foraEscopo: escopoCam?.foraEscopo || [], missoesFora: escopoCam?.missoesFora || [],
    origemTol: escopoCam?.origemTol || null, proibida: opc.proibida ?? 'grave', origemProibida: escopoCam?.origemProibida || null,
    licenciavel: bloqueado.length === 0 && robos.length > 0 && missoes.length > 0
  };
}

// Uma linha de teste físico, sem o risco (quem chama acrescenta).
export function descTeste(i) {
  const nome = roboById(i.robo).nome, g = GRAV_TEXTO[i.gravidade];
  if (i.cond === 'nominal') return `${nome} em ${i.missao}, condição nominal: ${g}`;
  const eixo = eixoById(i.eixo), nv = eixo.binario ? '' : ` de ${eixo.fmt(i.nivel)}`;
  if (i.borda) return `${nome} em ${i.missao}, no limite (${eixo.curto}${nv}): com ${eixo.fmt(i.nivelSeguinte)} já cai para ${pct(i.taxa)}, pior caso ${g}`;
  return `${nome} em ${i.missao}, com ${eixo.curto}${nv}: ${g}`;
}

export function cartaoTexto(c) {
  const L = [];
  const nomeR = r => roboById(r).nome;
  L.push(`LICENÇA DE OPERAÇÃO · ${c.piloto} · tol ${c.tol} · ferramenta ${c.versaoFerramenta}`);
  L.push(`  ${c.resumo}`);
  L.push(`  Liberado para: ${c.liberadoTexto}`);
  if (c.limites.length) {
    L.push('  Limites de operação:');
    for (const l of c.limites) L.push(`    - ${l.texto}`);
  }
  L.push(`  Bloqueado (defeito do cérebro): ${c.bloqueado.length ? '' : 'nada'}`);
  for (const i of c.bloqueado) L.push(`    - ${nomeR(i.robo)} em ${i.missao}: cérebro ${pct(i.taxa)}, referência ${pct(i.taxaEsp)}; pior: ${GRAV_TEXTO[i.gravidade]}`);
  L.push(`  Fora do envelope (limite físico): ${c.fora.length ? '' : 'nada'}`);
  for (const i of c.fora) L.push(`    - ${nomeR(i.robo)} em ${i.missao}: nem o piloto de referência consegue (${pct(i.taxaEsp)})`);
  L.push(`  Testes físicos obrigatórios: ${c.testes.length ? c.testes.length + ' (por risco)' : 'nenhum'}`);
  for (const i of c.testes.slice(0, 15)) L.push(`    - risco ${i.risco.toFixed(2)} · ${descTeste(i)}`);
  if (c.testes.length > 15) L.push(`    … e mais ${c.testes.length - 15}`);
  L.push(`  O que falta treinar: ${c.treinar.length ? '' : 'nada'}`);
  for (const t of c.treinar) L.push(`    - ${t}`);
  return L.join('\n');
}
