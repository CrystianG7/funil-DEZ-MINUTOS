{
const Q = [
{ q: 'Qual é o celular do seu filho?', o: ['Android', 'iPhone', 'Não sei'] },
{ q: 'Você sabe quantas horas ele ficou na tela ontem?', o: ['Sim', 'Mais ou menos', 'Não'], ok: 'Você está de olho no tempo.', no: 'Dá para ver o tempo de cada aplicativo pelo seu celular.', fix: 'Ver o tempo em cada aplicativo' },
{ q: 'O celular dele trava sozinho na hora de dormir?', o: ['Sim', 'Mais ou menos', 'Não'], ok: 'Hora de dormir é hora de dormir.', no: 'Você marca o horário uma vez, e ele trava todas as noites.', fix: 'Travar o celular na hora de dormir' },
{ q: 'Ele precisa da sua autorização para baixar um aplicativo?', o: ['Sim', 'Mais ou menos', 'Não'], ok: 'Nada novo entra sem o seu sim.', no: 'Dá para receber o pedido no seu celular e aprovar ou negar.', fix: 'Aprovar cada aplicativo novo' },
{ q: 'Você já escolheu quais sites ele pode abrir?', o: ['Sim', 'Mais ou menos', 'Não'], ok: 'Porta fechada para site perigoso.', no: 'Você pode liberar só os sites que aprovar.', fix: 'Escolher os sites que ele pode abrir' },
{ q: 'Você consegue ver no mapa onde está o celular dele?', o: ['Sim', 'Mais ou menos', 'Não'], ok: 'Você sabe onde procurar.', no: 'Dá para ver no mapa, pelo seu celular.', fix: 'Ver no mapa onde está o celular' }
];
const tela = document.getElementById('tela');
let i = -1, ans = [];
const shield = (on, w) => `<svg width="${w}" height="${w * 1.18}" viewBox="0 0 24 28" fill="${on ? '#35c07f' : '#1c2538'}" stroke="${w < 26 ? "#14213a" : "#fff"}" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l9 3.500v8c0 6-4 10-9 12.500-5-2.500-9-6.500-9-12.500v-8z"/></svg>`;
const won = () => ans.slice(1).filter(a => a === 0).length;
const shields = (n, w) => `<div class="sh" role="img" aria-label="${n} de 5 escudos ligados">${[0, 1, 2, 3, 4].map(k => shield(k < n, w)).join('')}</div>`;
const top_ = done => `<div class="top"><span>Pergunta ${i + 1} de 6</span>${shields(won(), 28)}</div><div class="bar"><i style="width:${(i + (done ? 1 : 0)) / 6 * 100}%"></i></div><h2>${Q[i].q}</h2>`;
const on = (sel, fn) => tela.querySelectorAll(sel).forEach((b, k) => b.addEventListener('click', () => fn(k)));
const intro = () => {
  i = -1; ans = [];
  tela.innerHTML = `<p style="color:#35c07f;font-weight:800">Teste rápido: 6 perguntas</p><h1>Quem manda no celular: você ou o seu filho?</h1><p>Cada proteção que já está ligada vale um escudo. Será que você junta os 5?</p>${shields(2, 56)}<button type="button" class="go">Começar o teste</button>`;
  on('.go', () => { i = 0; ask(); });
};
const ask = () => {
  tela.innerHTML = top_(false) + Q[i].o.map(o => `<button type="button" class="op">${o}</button>`).join('');
  on('.op', k => { ans[i] = k; reply(k); });
};
const reply = k => {
  let t, x, bg = '#f6dcd8';
  if (i === 0) {
    bg = k === 1 ? bg : '#e6ebf2';
    t = ['Ótimo, dá para proteger!', 'Atenção: é iPhone', 'Dá para descobrir'][k];
    x = ['O nosso passo a passo é para celular Android.', 'O nosso passo a passo não funciona no iPhone da criança. Faça o teste mesmo assim.', 'Se não tiver uma maçã na parte de trás, quase sempre é Android.'][k];
  } else if (k === 0) { bg = '#d5efe2'; t = 'Mais um escudo!'; x = Q[i].ok; }
  else { t = k === 1 ? 'Quase! Escudo desligado' : 'Escudo desligado'; x = Q[i].no; }
  tela.innerHTML = top_(true) + `<div class="fb pop" role="status" style="background:${bg}"><b>${t}</b><span>${x}</span></div><button type="button" class="go">${i === 5 ? 'Ver meu resultado' : 'Próxima pergunta'}</button>`;
  on('.go', () => { if (++i > 5) result(); else ask(); });
};
const result = () => {
  const n = won(), iphone = ans[0] === 1, miss = Q.slice(1).filter((q, k) => ans[k + 1] !== 0);
  const [t, x] = n === 5 ? ['Você manda no celular!', 'Os 5 escudos estão ligados. Agora é manter em dia, com uma conferida por semana.']
    : n >= 3 ? ['Você está quase no controle', 'Falta pouco para fechar as portas que ainda estão abertas.']
    : n >= 1 ? ['O celular está ganhando de você', 'Você já começou, mas ele ainda decide muita coisa sozinho.']
    : ['Hoje, quem manda é o celular', 'Mas dá para virar o jogo ainda hoje, mesmo sem entender de tecnologia.'];
  tela.innerHTML = `<p style="color:#35c07f;font-weight:800">Seu resultado</p>${shields(n, 56)}<h1>${t}</h1><p>${x}${iphone ? ' Como o celular dele é iPhone, use o Tempo de Uso, que já vem no aparelho e é gratuito. O nosso passo a passo é só para Android.' : ''}</p>`
    + (miss.length && !iphone ? `<div class="ms"><b>Escudos que você ainda pode ligar</b>${miss.map(m => `<span>${shield(true, 24)}${m.fix}</span>`).join('')}</div>` : '')
    + (iphone ? '' : `<a class="go" href="index.html${location.search}">${n === 5 ? 'Ver o passo a passo' : 'Quero os 5 escudos'}</a>`)
    + '<button type="button" class="again">Fazer o teste de novo</button>';
  on('.again', intro);
};
intro();
}
