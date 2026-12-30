{
const C = window.CONFIG || {}, q = new URLSearchParams(location.search);
const $$ = s => [...document.querySelectorAll(s)];
const ok = u => /^https:\/\//.test(u || "");
const p19 = q.get("p") === "19", valor = p19 ? 19.9 : 27.9;

// leva UTMs e fbclid até o pagamento
const comUtm = u => { const x = new URL(u); q.forEach((v, k) => { if (/^(utm_|fbclid|src|sck)/.test(k)) x.searchParams.set(k, v); }); return x.href; };

// mantém os parâmetros ao passar de uma página para outra
$$("[data-segue]").forEach(a => {
  const [p, h] = a.getAttribute("href").split("#"), [arq, extra] = p.split("?"), x = new URLSearchParams(q);
  x.delete("comprou"); new URLSearchParams(extra || "").forEach((v, k) => x.set(k, v));
  a.href = arq + (x.size ? "?" + x : "") + (h ? "#" + h : "");
});

// teste de preço: ?p=19 mostra R$ 19,90
if (p19) $$("[data-preco]").forEach(e => { e.textContent = "R$ 19,90"; });

// botões de compra
const evento = (n, d) => { if (window.fbq) window.fbq("track", n, d); };
const compra = { principal: [p19 ? C.checkout1990 : C.checkout2790, valor], completo: [C.checkoutCompleto, 17.9], viagem: [C.checkoutViagem, 12.9] };
$$("[data-link]").forEach(a => {
  const [link, v] = compra[a.dataset.link];
  if (ok(link)) a.href = comUtm(link);
  a.addEventListener("click", () => evento("InitiateCheckout", { value: v, currency: "BRL", content_name: a.dataset.link }));
});
// o aviso de simulação só some quando o link daquela página existe
const daPagina = document.querySelector("[data-link]"), linkDaPagina = daPagina ? compra[daPagina.dataset.link][0] : C.checkout2790;
if (ok(linkDaPagina)) $$("[data-sim]").forEach(e => e.remove());

// dados do vendedor
$$("[data-dado]").forEach(e => { e.textContent = C[e.dataset.dado] || "a preencher"; });
$$("[data-rodape]").forEach(e => { e.textContent = [C.empresa, C.documento, C.email].filter(Boolean).join(" · "); });

// página de obrigado
const itens = document.getElementById("itens");
if (itens) {
  const c = q.get("comprou");
  ["Monitoramento: passo a passo Criança protegida", c === "completo" ? "Kit Completo Dez Minutinhos: 60 atividades" : "Kit Dez Minutinhos: 30 atividades", ...(c === "viagem" ? ["Kit Viagem: 18 atividades"] : [])]
    .forEach(t => { const p = document.createElement("p"); p.textContent = t; itens.append(p); });
}

// barra fixa: aparece depois do topo e some na oferta
const barra = document.getElementById("barra");
if (barra) {
  let naOferta = false;
  const mostra = () => { barra.hidden = naOferta || scrollY < 600; };
  const olho = new IntersectionObserver(e => { naOferta = e[0].isIntersecting; mostra(); });
  olho.observe(document.getElementById("oferta"));
  addEventListener("scroll", mostra, { passive: true });
}

// pixel da Meta: só carrega depois do aceite (LGPD)
const id = String(C.metaPixelId || "").replace(/\D/g, "");
const ler = () => { try { return localStorage.getItem("cookies"); } catch { return null; } };
const gravar = v => { try { localStorage.setItem("cookies", v); } catch {} };
const pixel = () => {
  if (window.fbq) return;
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  const s = document.createElement("script"); s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.append(s);
  fbq("init", id); fbq("track", "PageView");
  if (document.body.dataset.pagina === "venda") evento("ViewContent", { content_name: "Criança protegida", value: valor, currency: "BRL" });
};
if (id && ler() === "sim") pixel();
else if (id && ler() !== "nao") {
  const b = document.createElement("div"); b.className = "cookies";
  b.innerHTML = '<p>Usamos cookies para medir nossos anúncios. <a href="privacidade.html">Saiba mais</a></p><button type="button" id="ck-nao">Recusar</button><button type="button" id="ck-sim">Aceitar</button>';
  document.body.append(b);
  b.addEventListener("click", e => { if (e.target.id === "ck-sim") { gravar("sim"); pixel(); b.remove(); } if (e.target.id === "ck-nao") { gravar("nao"); b.remove(); } });
}
}
