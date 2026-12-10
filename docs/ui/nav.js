// Barra superior escura, igual nas quatro páginas: nome da ferramenta, quatro abas (a atual em
// destaque) e o contexto ("Cérebro 3v2 · comparado com 3"). Os links das abas levam a configuração.
import { estado, aoMudar, paraQuery } from './estado.js';

export const PAGINAS = [
  { id: 'validacao', arquivo: 'validacao.html', nome: 'Validação' },
  { id: 'limites', arquivo: 'limites.html', nome: 'Limites de operação' },
  { id: 'avulso', arquivo: 'avulso.html', nome: 'Robô avulso' },
  { id: 'relatorio', arquivo: 'relatorio.html', nome: 'Relatório' }
];

const nomeCerebro = id => id.replace(/^cerebro/, 'Cérebro ');
export function textoContexto(e = estado) {
  return nomeCerebro(e.cerebro) + (e.comparar ? ` · comparado com ${e.comparar.replace(/^cerebro/, '')}` : '');
}

export function montarNav(atual, alvo = document.getElementById('barra')) {
  alvo.className = 'barra';
  alvo.innerHTML = `
    <div class="barra-nome">Validação de cérebros de robô</div>
    <nav class="abas" aria-label="Páginas">
      ${PAGINAS.map(p => `<a data-pag="${p.id}" href="${p.arquivo}"${p.id === atual ? ' class="atual" aria-current="page"' : ''}>${p.nome}</a>`).join('')}
    </nav>
    <span class="barra-contexto"></span>
    <a class="barra-experimento" href="index.html">O experimento que originou isto</a>`;
  const atualizar = () => {
    const q = paraQuery(estado);
    for (const a of alvo.querySelectorAll('.abas a')) a.href = PAGINAS.find(p => p.id === a.dataset.pag).arquivo + q;
    alvo.querySelector('.barra-contexto').textContent = textoContexto();
  };
  atualizar();
  aoMudar(atualizar);
}
