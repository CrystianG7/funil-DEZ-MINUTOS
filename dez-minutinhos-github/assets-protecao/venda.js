{
// brinde por tempo limitado: 15 minutos por dia em cada aparelho, contados da primeira visita do dia.
// Quando acaba, o brinde sai da página e a compra vai para a oferta sem brinde. No dia seguinte, volta.
const MINUTOS = 15, $$ = s => document.querySelectorAll(s);
const hoje = new Date().toLocaleDateString("sv-SE");
let ate = 0, dia = "";
try { [dia, ate] = (localStorage.getItem("brinde") || "|0").split("|"); ate = +ate || 0; } catch {}
if (dia !== hoje && ate < Date.now()) { ate = Date.now() + MINUTOS * 60000; try { localStorage.setItem("brinde", hoje + "|" + ate); } catch {} }
const semBrinde = () => {
  $$("[data-com]").forEach(e => { e.hidden = true; });
  $$("[data-sem]").forEach(e => { e.hidden = false; });
  const C = window.CONFIG || {}, q = new URLSearchParams(location.search);
  const link = q.get("p") === "19" ? C.checkout1990SemBrinde : C.checkout2790SemBrinde;
  if (/^https:\/\//.test(link || "")) {
    const u = new URL(link); q.forEach((v, k) => { if (/^(utm_|fbclid|src|sck)/.test(k)) u.searchParams.set(k, v); });
    document.querySelector('[data-link="principal"]').href = u.href;
  }
};
let relogio;
const conta = () => {
  const s = Math.max(0, Math.ceil((ate - Date.now()) / 1000));
  $$("[data-relogio]").forEach(e => { e.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); });
  if (!s) { clearInterval(relogio); semBrinde(); }
};
relogio = setInterval(conta, 1000); conta();

// demonstração: o toque no seu celular trava o dele
const demo = document.getElementById("demo"), b = document.getElementById("travar"), dica = document.getElementById("dica");
b.addEventListener("click", () => {
  const preso = demo.classList.toggle("travado");
  b.setAttribute("aria-pressed", preso);
  b.textContent = preso ? "Desativar" : "Ativar proteção";
  dica.textContent = preso ? "Um toque. Ele fica protegido." : "Toque e ative a proteção";
});
}
