{
const C = window.CONFIG || {}, q = new URLSearchParams(location.search);
const $$ = s => [...document.querySelectorAll(s)];
const ok = u => /^https:\/\//.test(u || "");
// leva UTMs e fbclid da página até o checkout
const comUtm = u => { const x = new URL(u); q.forEach((v, k) => { if (/^(utm_|fbclid|src|sck)/.test(k)) x.searchParams.set(k, v); }); return x.href; };
window.comUtm = comUtm;
// mantém os parâmetros ao passar de uma página do site para outra
window.segue = raiz => raiz.querySelectorAll("[data-segue]").forEach(a => { const [p, h] = a.getAttribute("href").split("#"); a.href = p.split("?")[0] + location.search + (h ? "#" + h : ""); });
segue(document);
const evento = (n, d) => { if (window.fbq) window.fbq("track", n, d); };
const planos = { essencial: ["checkoutEssencial", 19.9], completo: ["checkoutCompleto", 37.9] };
$$("[data-plano]").forEach(a => {
  const [chave, valor] = planos[a.dataset.plano];
  if (ok(C[chave])) a.href = comUtm(C[chave]);
  else { const x = new URLSearchParams(q); x.set("plano", a.dataset.plano); a.href = "checkout.html?" + x; }
  a.addEventListener("click", () => evento("InitiateCheckout", { value: valor, currency: "BRL", content_name: a.dataset.plano }));
});
// dados da empresa: o que estiver vazio no config.js some junto com o rótulo
const vazio = k => !String(C[k] || "").trim();
$$("[data-dado]").forEach(e => { e.textContent = String(C[e.dataset.dado] || "").trim(); });
$$("[data-item]").forEach(e => { if (vazio(e.dataset.item)) e.remove(); });
$$("[data-lista]").forEach(l => {
  const itens = [...l.children];
  itens.forEach((e, i) => { if (i) e.before(l.dataset.lista); });
  if (!itens.length) (l.closest("[data-grupo]") || l).remove();
  else if (l.dataset.fim) l.append(l.dataset.fim);
});
// pixel: só carrega depois do aceite (LGPD)
const id = String(C.metaPixelId || "").replace(/\D/g, "");
const ler = () => { try { return localStorage.getItem("cookies"); } catch { return null; } };
const gravar = v => { try { localStorage.setItem("cookies", v); } catch {} };
function pixel() {
  if (window.fbq) return;
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  const s = document.createElement("script"); s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.append(s);
  fbq("init", id); fbq("track", "PageView");
  if (document.body.dataset.pagina === "vendas") evento("ViewContent", { content_name: "Dez Minutinhos" });
}
if (id) {
  if (ler() === "sim") pixel();
  else if (ler() !== "nao") {
    const b = document.createElement("div"); b.className = "cookies";
    b.innerHTML = '<p>Usamos cookies para medir nossos anúncios. <a href="privacidade.html">Saiba mais</a></p><button type="button" id="ck-nao">Recusar</button><button type="button" id="ck-sim">Aceitar</button>';
    document.body.append(b);
    b.addEventListener("click", e => { if (e.target.id === "ck-sim") { gravar("sim"); pixel(); b.remove(); } if (e.target.id === "ck-nao") { gravar("nao"); b.remove(); } });
  }
}
}
