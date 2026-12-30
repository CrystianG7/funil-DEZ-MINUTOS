{
const IC = {
  cel: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  tempo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  lua: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
  app: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.500 12.500h3M16 12h.01M18.500 13.500h.01"/>',
  site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  mapa: '<path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
  sim: '<path d="M4 12.500l5.500 5.500L20 7"/>', nao: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const svg = (n, s, w = 2.1) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
// cada proteção: desenho, nome curto, pergunta
const P = [
  ['tempo', 'Tempo de tela', 'Você sabe quantas horas ele ficou na tela ontem?'],
  ['lua', 'Hora de dormir', 'O celular dele trava na hora de dormir?'],
  ['app', 'Aplicativos', 'Aplicativo novo precisa do seu sim?'],
  ['site', 'Sites', 'Você escolheu quais sites ele abre?'],
  ['mapa', 'Localização', 'Você vê no mapa onde o celular dele está?']
];
// o que aparece na tela do celular dele em cada pergunta
const CENA = [
  `<b class="qg">? horas</b><div class="qbar"><i style="height:95%"></i><i style="height:66%"></i><i style="height:40%"></i><i style="height:24%"></i></div><small>na tela ontem</small>`,
  `<b class="qg">00:47</b>${svg('lua', 58, 1.8)}<small>e a tela acesa</small>`,
  `<div class="qapp">${svg('app', 44)}</div><small>Jogo de estranho</small><b class="qtag">Instalar</b>`,
  `<div class="qurl">site-improprio</div>${svg('site', 60, 1.8)}<b class="qtag">Abrindo</b>`,
  `<svg class="qmap" viewBox="0 0 190 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-10 70L200 130M40-10L80 260M140-10L120 260M-10 190L200 215" stroke="#fff" stroke-width="11" fill="none"/></svg><b class="qint">?</b>`
];
const ESC = `<svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v7c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V5z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg>`;
const ABE = `<svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.500-2"/></svg>`;
const fone = (dentro, cls = '') => `<div class="qfone ${cls}"><div class="${cls === 'mapa' ? 'qmapa' : ''}">${dentro}</div></div>`;
const tela = document.getElementById('tela');
let i = 0, aparelho = 0, ans = [];
const on = (sel, fn) => tela.querySelectorAll(sel).forEach((b, k) => b.addEventListener('click', () => fn(k)));
const celular = grande => `<div class="qcel${grande ? ' g' : ''}" role="img" aria-label="${ans.filter(Boolean).length} de 5 proteções ativadas">${P.map((p, k) =>
  `<span class="${ans[k] === undefined ? (k === i - 1 ? 'agora' : '') : ans[k] ? 'ok' : 'ab'}">${svg(p[0], grande ? 30 : 24)}${grande ? `<b>${p[1]}</b><em>${ans[k] ? 'Ativada' : 'Aberta'}</em>` : ''}</span>`).join('')}</div>`;
const intro = () => {
  i = 0; ans = [];
  tela.innerHTML = `<h1>O celular do seu filho está protegido?</h1>${fone('<b class="qint">?</b><div class="qmini">' + P.map(p => svg(p[0], 25)).join('') + '</div>')}<p class="qsub">6 toques para descobrir</p><button type="button" class="go">Testar agora</button>`;
  on('.go', primeira);
};
const primeira = () => {
  tela.innerHTML = `<div class="qico">${svg('cel', 74, 1.7)}</div><h2>O celular dele é:</h2><div class="qtres">${['Android', 'iPhone', 'Não sei'].map(o => `<button type="button" class="op">${o}</button>`).join('')}</div>`;
  on('.op', k => { aparelho = k; i = 1; pergunta(); });
};
const pergunta = () => {
  tela.innerHTML = `${celular()}${fone(CENA[i - 1], i === 5 ? 'mapa' : '')}<h2>${P[i - 1][2]}</h2><div class="qdois"><button type="button" class="qs">${svg('sim', 34, 3)}Sim</button><button type="button" class="qn">${svg('nao', 34, 3)}Não</button></div>`;
  on('.qdois button', k => { ans[i - 1] = k === 0; resposta(k === 0); });
};
const resposta = ok => {
  tela.innerHTML = `${celular()}${fone(`${ok ? ESC : ABE}<b class="qres">${ok ? 'Protegido' : 'Porta aberta'}</b>`, ok ? 'ok pop' : 'ab pop')}<h2 role="status">${P[i - 1][1]}<br>${ok ? '<span class="qsim">Proteção ativada</span>' : '<span class="qnao">Sem proteção</span>'}</h2><button type="button" class="go">${i === 5 ? 'Ver resultado' : 'Próxima'}</button>`;
  on('.go', () => { if (++i > 5) resultado(); else pergunta(); });
};
const resultado = () => {
  const abertas = 5 - ans.filter(Boolean).length, iphone = aparelho === 1;
  tela.innerHTML = `<h1>${abertas ? `${abertas} ${abertas === 1 ? 'porta aberta' : 'portas abertas'} no celular dele` : 'Proteção completa!'}</h1>${celular(true)}`
    + (iphone ? '<p class="qsub">No iPhone, use o Tempo de Uso, que já vem no aparelho e é gratuito. O nosso passo a passo é só para Android.</p>'
      : `${aparelho === 2 ? '<p class="qsub">Confira antes: o celular dele precisa ser Android.</p>' : ''}<a class="go" href="index.html${location.search}">${abertas ? 'Quero ativar a proteção hoje' : 'Ver o passo a passo'}</a>`)
    + '<button type="button" class="again">Refazer</button>';
  on('.again', intro);
};
intro();
}
