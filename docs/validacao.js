// Página Validação (esqueleto da etapa 2: barra de navegação e configuração na URL).
import { iniciarEstado, paraQuery, aoMudar } from './ui/estado.js';
import { montarNav } from './ui/nav.js';

const estado = iniciarEstado();
montarNav('validacao');
const mostrar = () => { document.getElementById('config').textContent = decodeURIComponent(paraQuery(estado)) + location.hash; };
mostrar();
aoMudar(mostrar);
