// Lê colinha.json e gera index.html, um arquivo só.  Uso: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const aqui = (nome) => new URL(nome, import.meta.url);
const c = JSON.parse(readFileSync(aqui('colinha.json'), 'utf8'));
const fonte = readFileSync(aqui('fonte/plus-jakarta-sans.woff2')).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// O glossário alimenta o modal e a linha aberta. Cada termo cabe numa linha.
for (const [termo, linha] of Object.entries(c.glossario)) if (linha.length > 44) throw new Error(`"${termo}" passou de 44 letras`);
const conceito = (termo) => c.glossario[termo] ?? (() => { throw new Error(`"${termo}" não está no glossário`); })();

// Fluxo em caixas. A caixa do Fabrício tem uma linha a mais: o path quebra depois da barra.
const COL = [172, 168, 140, 64], GAP = 48, A1 = 56, A2 = 72, VAO = 8;
const X = COL.reduce((x, w, n) => [...x, n ? x[n - 1] + COL[n - 1] + GAP : 0], []);
const ALTO = A1 + VAO + A2, MEIO = ALTO / 2, BAIXO = ALTO + 32;
const c1 = COL[0] / 2, c3 = X[2] + COL[2] / 2;
const seta = (n) => { const a = X[n] + COL[n] + 8, b = X[n + 1] - 9; return `M${a} ${MEIO}H${b}M${b - 5} ${MEIO - 5}l5 5-5 5`; };
const juncao = (() => { const a = COL[0] + 8, b = X[1] - 9, y1 = A1 / 2, y2 = A1 + VAO + A2 / 2;
  return `M${a} ${y1}C${a + 16} ${y1} ${a + 10} ${MEIO} ${b} ${MEIO}M${a} ${y2}C${a + 16} ${y2} ${a + 10} ${MEIO} ${b} ${MEIO}M${b - 5} ${MEIO - 5}l5 5-5 5`; })();
const volta = `M${c3} ${MEIO + 36}V${BAIXO - 10}a10 10 0 0 1-10 10H${c1 + 10}a10 10 0 0 1-10-10V${ALTO + 8}M${c1 - 5} ${ALTO + 13}l5-5 5 5`;
const ramo = (p) => p.split('/').map((parte, n, todas) => `<i>${esc(parte)}${n < todas.length - 1 ? '/' : ''}</i>`).join('<wbr>');

let i = 0;
const linha = (d) => `
    <li>
      <h3><button type="button" class="linha${d.nunca ? ' nunca' : ''}" aria-expanded="false" aria-controls="r${++i}">
        <span class="duvida">${esc(d.duvida)}</span>
        <span class="caminho">${esc(d.caminho)}</span>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>
      </button></h3>
      <div class="resposta" id="r${i}"><div><div class="dentro">
        <p class="explica">${esc(d.nota ?? conceito(d.termo))}</p>
        <p class="pedido">${esc(d.pedido)}</p>
        <button type="button" class="copiar" aria-live="polite">Copiar pedido</button>
      </div></div></div>
    </li>`;
const grupo = (g) => `
  <section>
  <h2>${esc(g.titulo)}</h2>
  <ul>${g.duvidas.map(linha).join('')}
  </ul>
  </section>`;

writeFileSync(aqui('index.html'), `<!DOCTYPE html>
<!-- Gerado por build.mjs a partir de colinha.json. Edite o JSON. -->
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.titulo)}</title>
<style>
@font-face { font-family: "Plus Jakarta Sans Variable"; src: url(data:font/woff2;base64,${fonte}) format("woff2"); font-weight: 200 800; }
/* Uma lista em grupos de intenção. O olho para no título, depois desce pelas perguntas;
   a linha inteira acende e abre.
   Só neutros. A única cor marca o que é proibido. */
:root { color-scheme: light; --tinta: #141414; --apoio: #5e5e5e; --fio: #ebebeb; --grupo: #f7f7f7; --acesa: #ebebeb; --apertada: #dfdfdf; --perigo: #a80710; --sai: cubic-bezier(.2, .8, .2, 1); }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: var(--tinta); font: 400 16px/24px "Plus Jakarta Sans Variable", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
main { width: min(100% - 16px, 720px); margin: 0 auto; padding: 48px 0 64px; }
h1, h2, h3, p, ul, dl, dd { margin: 0; padding: 0; font: inherit; }
header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 0 16px; }
h1 { font-size: 32px; line-height: 40px; font-weight: 600; letter-spacing: -.02em; }
figure { position: relative; display: grid; grid-template: 56px 72px / 172px 168px 140px 64px; gap: 8px 48px; align-items: center; width: 688px; height: 180px; margin: 32px 16px 0; align-content: start; }
figure svg { position: absolute; inset: 0; fill: none; stroke: #8a8a8a; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.caixa { min-height: 56px; padding: 8px 12px; border-radius: 12px; background: var(--acesa); font-size: 15px; line-height: 20px; }
.caixa b, .caixa span { display: block; }
.caixa i { font-style: normal; white-space: nowrap; }
.caixa b { font-weight: 500; }
.caixa span { font-size: 13px; line-height: 18px; color: var(--apoio); }
.caixa:nth-of-type(1) { background: var(--tinta); color: #fff; }
.caixa:nth-of-type(1) span { color: #c9c9c9; }
.caixa:nth-of-type(2) { grid-area: 2 / 1; }
.caixa:nth-of-type(n + 3) { grid-row: 1 / 3; height: 56px; }
figcaption { position: absolute; width: 160px; text-align: center; background: #fff; font-size: 14px; line-height: 20px; color: var(--apoio); }
h2 { padding: 56px 16px 12px; font-size: 24px; line-height: 32px; font-weight: 600; letter-spacing: -.015em; text-wrap: balance; }
section:first-of-type h2 { padding-top: 40px; }
.abertura { margin-top: 4px; color: var(--apoio); }
button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
:focus-visible { outline: 2px solid var(--tinta); outline-offset: -2px; }
ul { list-style: none; margin: 0 16px; padding: 8px; border-radius: 20px; background: var(--grupo); }
li { position: relative; border-radius: 12px; transition: background-color .2s; }
li.aberta { background: #fff; }
.linha { display: grid; grid-template-columns: minmax(0, 1fr) 16px; column-gap: 16px; align-items: center; width: 100%; padding: 12px; text-align: left; border-radius: 12px; transition: background-color .12s; }
.duvida { font-size: 18px; line-height: 24px; font-weight: 500; }
.linha:active { background: var(--apertada) !important; }
.caminho { grid-row: 2; color: #666; }
.nunca .caminho { color: var(--perigo); }
.linha svg { grid-area: 1 / 2 / 3; fill: none; stroke: var(--apoio); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; transition: transform .2s var(--sai), stroke .12s; }
.aberta .linha svg { transform: rotate(180deg); }
.resposta { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .2s var(--sai), visibility .2s; }
.aberta .resposta { grid-template-rows: 1fr; visibility: visible; }
.resposta > div { overflow: hidden; }
.dentro { padding: 0 12px 16px; max-width: 640px; }
.explica { color: var(--apoio); }
.pedido { margin: 12px 0 16px; text-wrap: pretty; overflow-wrap: anywhere; }
.copiar { height: 44px; min-width: 144px; padding: 0 16px; border-radius: 10px; background: var(--tinta); color: #fff; font-weight: 500; transition: background-color .12s; }
.copiar:active { background: #4a4a4a !important; }
.copiar.feito { background: #4a4a4a; }
.copiar:focus-visible { outline-offset: 2px; }
.abre { flex: none; height: 40px; padding: 0 16px; border-radius: 10px; background: var(--acesa); font-weight: 500; transition: background-color .12s; }
.abre:active, .fecha:active { background: #d9d9d9 !important; }
html:has(dialog[open]) { overflow: hidden; }
dialog { position: fixed; inset: 0 auto auto 0; margin: 0; width: min(100vw - 32px, 688px); max-height: calc(100dvh - 32px); padding: 24px; border: 0; border-radius: 20px; background: #fff; color: inherit; box-shadow: 0 16px 48px rgb(0 0 0 / .18); overflow: auto; overscroll-behavior: contain; opacity: 0; transform: translateY(-8px); transition: opacity .16s, transform .2s var(--sai), display .2s allow-discrete, overlay .2s allow-discrete; }
dialog[open] { opacity: 1; transform: none; }
dialog::backdrop { background: rgb(0 0 0 / .12); opacity: 0; transition: opacity .16s, display .2s allow-discrete, overlay .2s allow-discrete; }
dialog[open]::backdrop { opacity: 1; }
@starting-style { dialog[open] { opacity: 0; transform: translateY(-8px); } dialog[open]::backdrop { opacity: 0; } }
.topo { display: flex; justify-content: space-between; align-items: center; position: sticky; top: -24px; margin: -24px -24px 0; padding: 24px 24px 16px; background: #fff; }
.topo h2 { padding: 0; font-size: 20px; line-height: 28px; font-weight: 500; letter-spacing: 0; }
.fecha { display: grid; place-items: center; width: 40px; height: 40px; margin: -4px -8px -4px 0; border-radius: 10px; transition: background-color .12s; }
.fecha svg { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; }
dl { display: grid; grid-template-rows: repeat(var(--linhas), auto); grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 16px 24px; }
dt { font-weight: 500; }
dd { font-size: 15px; color: var(--apoio); }
@media (hover: hover) {
  .linha:hover { background: var(--acesa); }
  .linha:hover svg { stroke: var(--tinta); }
  .copiar:hover { background: #333; }
  .abre:hover { background: var(--apertada); }
  .fecha:hover { background: var(--acesa); }
}
@media (max-width: 735px) {
  figure { grid-template: none / 1fr 1fr; gap: 32px 8px; align-items: stretch; width: auto; height: auto; }
  figure svg { display: none; }
  .caixa { position: relative; }
  .caixa:nth-of-type(2) { grid-area: auto; }
  .caixa:nth-of-type(n + 3) { grid-area: auto / 1 / auto / 3; height: auto; }
  .caixa:nth-of-type(n + 3)::before { content: ""; position: absolute; left: calc(50% - 8px); top: -26px; width: 16px; height: 20px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 20' fill='none' stroke='%238a8a8a' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 1v18M3 14l5 5 5-5'/%3E%3C/svg%3E"); }
  figcaption { display: none; }
}
@media (max-width: 640px) {
  dl { display: block; }
  dl > div + div { margin-top: 12px; }
  main { padding-top: 32px; }
}
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0s !important; } }
.imagem .abertura, .imagem .abre, .imagem .linha svg { display: none; }
.imagem main { padding: 48px 0; }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <h1>${esc(c.titulo)}</h1>
      <p class="abertura">${esc(c.abertura)}</p>
    </div>
    <button type="button" class="abre" aria-haspopup="dialog">Glossário</button>
  </header>
  <figure aria-label="Caminho do trabalho entre as branches">
    <svg viewBox="0 0 688 ${BAIXO + 12}" width="688" height="${BAIXO + 12}" aria-hidden="true"><path d="${juncao}${seta(1)}${seta(2)}${volta}"/></svg>
    ${c.fluxo.caixas.map((x) => `<p class="caixa"><b>${esc(x.nome)}</b><span>${ramo(x.branch)}</span></p>`).join('\n    ')}
    <figcaption style="left: ${(c1 + c3) / 2 - 80}px; top: ${BAIXO - 10}px">${esc(c.fluxo.volta)}</figcaption>
  </figure>
${c.grupos.map(grupo).join('')}
</main>
<dialog aria-labelledby="t-glossario">
  <div class="topo">
    <h2 id="t-glossario">Glossário</h2>
    <button type="button" class="fecha" aria-label="Fechar glossário"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
  </div>
  <dl style="--linhas: ${Math.ceil(Object.keys(c.glossario).length / 2)}">${Object.entries(c.glossario).map(([termo, linha]) => `
    <div><dt>${esc(termo)}</dt><dd>${esc(linha)}</dd></div>`).join('')}
  </dl>
</dialog>
<script>
if (location.hash === '#imagem') document.documentElement.classList.add('imagem');
const todos = (s) => document.querySelectorAll(s);
for (const b of todos('.linha')) b.addEventListener('click', () => {
  b.setAttribute('aria-expanded', b.closest('li').classList.toggle('aberta'));
});

// Glossário: abre sob o botão, fecha no X, no Esc ou clicando fora.
const modal = document.querySelector('dialog'), abre = document.querySelector('.abre');
const posicionar = () => {
  const r = abre.getBoundingClientRect(), largo = innerWidth > 640;
  modal.style.left = Math.round(largo ? r.right - modal.offsetWidth : (innerWidth - modal.offsetWidth) / 2) + 'px';
  modal.style.top = Math.round(Math.max(16, Math.min(r.bottom + 8, innerHeight - modal.offsetHeight - 16))) + 'px';
};
abre.addEventListener('click', () => { modal.showModal(); posicionar(); });
addEventListener('resize', () => { if (modal.open) posicionar(); });
document.querySelector('.fecha').addEventListener('click', () => modal.close());
modal.addEventListener('click', (e) => {
  const r = modal.getBoundingClientRect();
  if (e.target === modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) modal.close();
});

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {}
  const a = document.createElement('textarea');
  a.value = texto; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
  const ok = document.execCommand('copy'); a.remove(); return ok;
}
for (const b of todos('.copiar')) b.addEventListener('click', async () => {
  const ok = await copiar(b.previousElementSibling.textContent);
  b.textContent = ok ? 'Copiado' : 'Não copiou'; b.classList.toggle('feito', ok);
  clearTimeout(b.volta); b.volta = setTimeout(() => { b.textContent = 'Copiar pedido'; b.classList.remove('feito'); }, 1600);
});
</script>
</body>
</html>
`);
console.log(`index.html gerado: ${i} dúvidas em ${c.grupos.length} grupos`);
