// Lê colinha.json e gera index.html, um arquivo só, sem dependências.  Uso: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const aqui = (nome) => new URL(nome, import.meta.url);
const bruto = readFileSync(aqui('colinha.json'), 'utf8');
const c = JSON.parse(bruto);
const fonte = readFileSync(aqui('fonte/plus-jakarta-sans.woff2')).toString('base64');

// Conferências: erro de conteúdo para o build em vez de chegar ao Yuri.
const erros = [];
if (bruto.includes(' · ')) erros.push('há um ponto separador no texto');
const momentos = new Set(c.momentos.map((m) => m.id));
for (const d of c.desejos) {
  if (!momentos.has(d.momento)) erros.push(`${d.id}: momento desconhecido (${d.momento})`);
  if (!['livre', 'cuidado', 'com o Fabrício'].includes(d.nivel)) erros.push(`${d.id}: nível desconhecido`);
  if (d.nivel === 'cuidado' && d.id === 'descartar' && !d.atencao) erros.push(`${d.id}: falta o aviso`);
  for (const l of d.comando) {
    if (/--force|--no-verify|reset --hard|--tags|\s-f\b/.test(l)) erros.push(`${d.id}: comando proibido (${l})`);
    if (/^git push/.test(l) && !/^git push origin design-tuning\/yuri/.test(l)) erros.push(`${d.id}: push fora das branches do Yuri (${l})`);
    if (/--base (main|dev)\b/.test(l)) erros.push(`${d.id}: PR para main ou dev`);
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const termo = (id, texto, classe = 'termo') => {
  if (!c.glossario[id]) erros.push(`termo sem verbete: ${id}`);
  return `<button type="button" class="${classe}" data-termo="${id}">${texto}</button>`;
};
// [[commit]] ou [[commit|texto que aparece]]
const rico = (s) => esc(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, t) => termo(id, t ?? id));
const liso = (s) => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, t) => t ?? id);

const ramo = (s) => esc(s).replace(/(?:origin\/)?design-tuning\/[\w-]+|--no-verify/g, (n) => `<span class="ramo">${n}</span>`);
const frase = (texto) => `<div class="frase"><p>${ramo(texto)}</p><button type="button" class="copiar" aria-label="Copiar frase"><span>Copiar</span></button></div>`;

const ponta = (i, n) => (i === 0 ? ' primeiro' : '') + (i === n - 1 ? ' ultimo' : '');
const desejo = (d, i, l) => `
      <article class="par${ponta(i, l.length)}" data-busca="${esc([d.pergunta, d.motivacao, d.caminho, d.frase, d.atencao ?? '', ...d.comando].map(liso).join(' '))}">
        <div class="quer">
          <h3>${esc(d.pergunta)}</h3>
          <p>${rico(d.motivacao)}</p>
        </div>
        <div class="faz">
          <div class="caminho"><p>${rico(d.caminho)}</p>${d.github ? `<a href="${esc(c.repositorio + d.github.caminho)}" target="_blank" rel="noreferrer">${esc(d.github.texto)} no GitHub</a>` : ''}</div>
          ${frase(d.frase)}
          ${d.atencao ? `<p class="atencao">${esc(d.atencao)}</p>` : ''}
          <div class="comando"><div><pre><code>${d.comando.map(esc).join('\n')}</code></pre></div></div>
        </div>
      </article>`;

const grupo = (m) => `
    <section class="grupo" id="${m.id}" aria-labelledby="t-${m.id}">
      <div class="par cabeca"><h2 class="quer" id="t-${m.id}">${esc(m.titulo)}</h2></div>${c.desejos.filter((d) => d.momento === m.id).map(desejo).join('')}
    </section>`;

const no = (chave) => {
  const n = c.mapa[chave];
  return termo(n.termo, `<span>${esc(n.apelido)}</span><code>${esc(n.branch).replace('/', '/<wbr>')}</code>`, `no no-${chave}`);
};
const seta = '<svg class="seta" viewBox="0 0 56 16" width="56" height="16" aria-hidden="true"><path d="M4 8H50M44 2l6 6-6 6"/></svg>';

const html = `<!DOCTYPE html>
<!-- Gerado por build.mjs a partir de colinha.json. Edite o JSON, não este arquivo. -->
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.titulo)}</title>
<style>
@font-face { font-family: "Plus Jakarta Sans Variable"; src: url(data:font/woff2;base64,${fonte}) format("woff2"); font-weight: 200 800; }
/* Duas metades em paralelo: à esquerda a língua de quem desenha, à direita a faixa verde com a língua do Git.
   Cores, fonte e raios vêm do DESIGN.md da Max. Espaços em múltiplos de 4. */
:root {
  color-scheme: light;
  --tinta: #030712; --apoio: #56606f; --papel: #fff; --neutro: #f2f4f4; --neutro-2: #e5e9e9;
  --verde: #1d7160; --verde-escuro: #14584a; --faixa: #eaf8f5; --faixa-2: #d3eee8;
  --perigo: #a80710; --faixa-perigo: #fbefef;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --sai: cubic-bezier(.2, .8, .2, 1);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--papel); color: var(--tinta); font: 400 16px/24px "Plus Jakarta Sans Variable", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
h1, h2, h3, p, pre, dl, dd, ul { margin: 0; padding: 0; }
h1 { font-size: 40px; line-height: 48px; font-weight: 600; letter-spacing: -.02em; text-wrap: balance; }
h2 { font-size: 26px; line-height: 32px; font-weight: 600; letter-spacing: -.01em; text-wrap: balance; }
h3 { font-size: 18px; line-height: 24px; font-weight: 500; text-wrap: balance; }
p, dd { text-wrap: pretty; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; }
a { color: var(--verde); }
:focus-visible { outline: 2px solid var(--verde); outline-offset: 2px; border-radius: 4px; }
.folha { width: min(100% - 48px, 1120px); margin-inline: auto; }

header { padding: 64px 0 56px; display: grid; gap: 12px; }
header p { font-size: 18px; line-height: 28px; color: var(--apoio); max-width: 60ch; }

.ramo { white-space: nowrap; }
.termo { display: inline; text-align: inherit; text-decoration: underline dotted var(--verde); text-decoration-thickness: 2px; text-underline-offset: 4px; transition: color .14s, text-decoration-color .14s; }
.termo:hover, .termo[aria-expanded="true"] { color: var(--verde); text-decoration-style: solid; }

/* Mapa */
.mapa { display: grid; gap: 24px; }
.trilho { display: grid; grid-template-columns: minmax(0, 1.35fr) 56px minmax(0, 1fr) 56px minmax(0, 1fr) 56px minmax(0, 1fr); column-gap: 8px; align-items: center; }
.versoes { display: grid; gap: 16px; }
.no { display: grid; gap: 4px; align-content: center; width: 100%; height: 80px; padding: 0 16px; text-align: left; background: var(--neutro); border-radius: 16px; font-weight: 500; transition: background-color .14s; }
.no:hover, .no[aria-expanded="true"] { background: var(--neutro-2); }
.no code { font: 400 13px/16px var(--mono); color: var(--apoio); }
.no-sua { background: var(--verde); color: #fff; }
.no-sua code { color: #fff; }
.no-sua:hover, .no-sua[aria-expanded="true"] { background: var(--verde-escuro); }
.trilho svg, .volta svg { display: block; fill: none; stroke: var(--verde); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.so-celular { display: none !important; }
.volta { --c: calc((100% - 144px) / 3.35); grid-column: 1 / 6; position: relative; height: 48px; margin-top: 12px; }
.volta::before, .volta::after { content: ""; position: absolute; bottom: 12px; border: solid var(--verde); }
.volta::before { top: 1px; left: calc(var(--c) * .675 - 1px); right: 50%; border-width: 0 0 2px 2px; border-radius: 0 0 0 16px; }
.volta::after { top: -48px; left: 50%; right: calc(var(--c) * .5 - 1px); border-width: 0 2px 2px 0; border-radius: 0 0 16px 0; }
.volta svg { position: absolute; left: calc(var(--c) * .675 - 8px); top: 0; }
.volta p { position: absolute; z-index: 1; inset: 23px 0 auto; text-align: center; font-size: 14px; color: var(--apoio); }
.volta span { background: var(--papel); padding: 0 12px; }

/* Barra */
.barra { position: sticky; top: 0; z-index: 2; background: var(--papel); margin-top: 56px; }
.barra .folha { display: flex; align-items: center; gap: 24px; height: 68px; }
.barra nav { display: flex; gap: 4px; margin-left: -12px; margin-right: auto; }
.barra nav a { padding: 8px 12px; border-radius: 10px; color: var(--apoio); text-decoration: none; font-size: 15px; font-weight: 500; line-height: 20px; white-space: nowrap; transition: background-color .14s, color .14s; }
.barra nav a:hover { background: var(--neutro); color: var(--tinta); }
.barra nav a[aria-current] { color: var(--verde); background: var(--faixa); }
.barra input { font: inherit; font-size: 16px; width: 208px; height: 40px; padding: 0 12px; color: var(--tinta); background: var(--neutro); border: 0; border-radius: 10px; transition: background-color .14s; }
.barra input::placeholder { color: var(--apoio); opacity: 1; }
.barra input:hover { background: var(--neutro-2); }
.chave { display: flex; align-items: center; gap: 8px; height: 40px; font-size: 15px; font-weight: 500; white-space: nowrap; }
.chave i { width: 36px; height: 20px; padding: 2px; border-radius: 10px; background: #818b98; transition: background-color .16s; }
.chave i::before { content: ""; display: block; width: 16px; height: 16px; border-radius: 8px; background: #fff; transition: transform .2s var(--sai); }
.chave:hover i { background: #626b7a; }
.chave[aria-checked="true"] i { background: var(--verde); }
.chave[aria-checked="true"]:hover i { background: var(--verde-escuro); }
.chave[aria-checked="true"] i::before { transform: translateX(16px); }

/* Pares */
.par { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
.quer { padding: 20px 48px 20px 0; }
.faz { padding: 20px 24px; background: var(--faixa); }
.faz > * + * { margin-top: 12px; }
.quer p { margin-top: 4px; color: var(--apoio); }
.grupo { scroll-margin-top: 68px; }
.grupo + .grupo { margin-top: 48px; }
.cabeca .quer { grid-column: 1 / -1; padding: 12px 0; }
.primeiro .faz { border-top-left-radius: 20px; border-top-right-radius: 20px; }
.ultimo .faz { border-bottom-left-radius: 20px; border-bottom-right-radius: 20px; }
.caminho { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 24px; }
.caminho p { font-size: 18px; line-height: 24px; font-weight: 500; }
.caminho a { font-size: 14px; line-height: 24px; text-decoration-color: transparent; text-underline-offset: 4px; transition: text-decoration-color .14s; }
.caminho a:hover { text-decoration-color: currentColor; }
.frase { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: start; background: var(--papel); border-radius: 16px; padding: 8px 8px 8px 16px; }
.frase p { padding: 8px 8px 8px 0; }
.copiar { width: 80px; height: 40px; border-radius: 8px; background: var(--faixa); color: var(--verde); font-size: 14px; line-height: 20px; font-weight: 500; transition: background-color .14s, color .14s; }
.copiar:hover { background: var(--faixa-2); }
.copiar.feito { background: var(--verde); color: #fff; }
.atencao { font-weight: 500; }
.faz > .comando { display: grid; grid-template-rows: 0fr; margin-top: 0; visibility: hidden; transition: grid-template-rows .22s var(--sai), visibility .22s; }
.comando > div { overflow: hidden; }
.comando pre { padding-top: 12px; }
.comando code { font: 400 14px/22px var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; }
.com-comandos .faz > .comando { grid-template-rows: 1fr; visibility: visible; }
.vazio { padding: 48px 0; color: var(--apoio); }
[hidden] { display: none !important; }

/* Nunca */
.nunca { margin-top: 72px; }
.nunca .faz { background: var(--faixa-perigo); }
.nunca .par:not(.cabeca) > * { padding-block: 8px; }
.nunca .primeiro > * { padding-top: 20px !important; }
.nunca .ultimo > * { padding-bottom: 20px !important; }
.nunca h3 { color: var(--perigo); }
.nunca .termo { text-decoration-color: currentColor; }
.regras { margin-top: 32px; padding: 24px; border-radius: 20px; background: var(--faixa); display: grid; gap: 12px; }

/* Glossário */
.glossario { margin: 72px auto 96px; }
.glossario dl { margin-top: 24px; columns: 2; column-gap: 48px; }
.glossario dl > div { break-inside: avoid; padding-bottom: 20px; }
dt { font-size: 18px; font-weight: 500; }
dd + dd { color: var(--apoio); }

/* Dica */
.dica { position: fixed; z-index: 3; left: 0; top: 0; width: max-content; max-width: min(320px, calc(100vw - 32px)); padding: 16px; border-radius: 16px; background: #0f3a31; color: #fff; box-shadow: 0 12px 32px rgb(3 7 18 / .2); font-size: 15px; line-height: 22px; opacity: 0; visibility: hidden; transform: translateY(4px); transition: opacity .14s, transform .18s var(--sai), visibility .14s; }
.dica.aberta { opacity: 1; visibility: visible; transform: none; }
.dica strong { display: block; font-size: 16px; line-height: 24px; font-weight: 500; }
.dica p + p { margin-top: 8px; color: #b9e3d9; }

@media (max-width: 1100px) {
  .barra nav { display: none; }
  .barra input { flex: 1; width: auto; min-width: 0; }
}
@media (max-width: 960px) {
  .folha { width: calc(100% - 32px); }
  header { padding: 40px 0; }
  h1 { font-size: 32px; line-height: 40px; }
  .trilho { grid-template-columns: 1fr; row-gap: 8px; }
  .trilho .curvas { display: none; }
  .trilho .seta { transform: rotate(90deg); margin: 20px auto; display: block !important; }
  .versoes { gap: 8px; }
  .volta { grid-column: 1; height: auto; margin-top: 8px; }
  .volta::before, .volta::after, .volta svg { display: none; }
  .volta p { position: static; text-align: left; }
  .volta span { padding: 0; }
  .par { grid-template-columns: 1fr; }
  .quer { padding: 24px 0 12px; }
  .cabeca .quer { padding: 12px 0 0; }
  .faz { padding: 16px; border-radius: 20px !important; }
  .frase { grid-template-columns: 1fr; gap: 4px; }
  .ramo { white-space: normal; overflow-wrap: anywhere; }
  .copiar { justify-self: end; }
  .nunca .par:not(.cabeca) > .quer { padding: 16px 0 8px; }
  .nunca .par > .faz { padding: 12px 16px !important; }
  .glossario dl { columns: 1; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before { transition-duration: 0s !important; }
}
/* Versão parada: impressão e imagem (#imagem) */
.imagem .barra, .imagem .copiar { display: none; }
.imagem .grupos { margin-top: 48px; }
.imagem .frase { grid-template-columns: 1fr; padding-right: 16px; }
@media print {
  .barra, .copiar, .dica { display: none; }
  .par, .regras { break-inside: avoid; }
  .cabeca { break-after: avoid; }
  .frase { grid-template-columns: 1fr; }
  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
</style>
</head>
<body>
<header class="folha">
  <h1>${esc(c.titulo)}</h1>
  <p>${esc(c.abertura)}</p>
</header>

<main>
  <section class="mapa folha" aria-labelledby="t-mapa">
    <h2 id="t-mapa">${esc(c.mapa.titulo)}</h2>
    <div class="trilho">
      <div class="versoes">${no('sua')}${no('fabricio')}</div>
      <svg class="curvas" viewBox="0 0 56 176" width="56" height="176" aria-hidden="true"><path d="M4 40C28 40 24 88 50 88M4 136C28 136 24 88 50 88M44 82l6 6-6 6"/></svg>${seta.replace('class="seta"', 'class="seta so-celular"')}
      ${no('comum')}${seta}${no('dev')}${seta}${no('main')}
      <div class="volta"><svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true"><path d="M2 8l6-6 6 6"/></svg><p><span>${esc(c.mapa.volta)}</span></p></div>
    </div>
  </section>

  <div>
  <div class="barra"><div class="folha">
    <nav aria-label="Momentos">${c.momentos.map((m) => `<a href="#${m.id}">${esc(m.titulo)}</a>`).join('')}</nav>
    <input type="search" placeholder="Buscar" aria-label="Buscar um desejo">
    <button type="button" class="chave" role="switch" aria-checked="false"><i></i>Mostrar comandos</button>
  </div></div>

  <div class="grupos folha">${c.momentos.map(grupo).join('')}
    <p class="vazio" role="status" hidden>Nada com essa palavra. Tente outra ou descreva ao agente o que você quer fazer.</p>
  </div>
  </div>

  <section class="nunca folha" aria-labelledby="t-nunca">
    <div class="par cabeca"><h2 class="quer" id="t-nunca">${esc(c.nunca.titulo)}</h2></div>
    ${c.nunca.itens.map((n, i, l) => `<div class="par${ponta(i, l.length)}"><h3 class="quer">${rico(n.oque)}</h3><p class="faz"><span>${rico(n.porque)}</span></p></div>`).join('\n    ')}
    <aside class="regras"><h3 style="color:inherit">${esc(c.nunca.frase_titulo)}</h3>${frase(c.nunca.frase)}</aside>
  </section>

  <section class="glossario folha" aria-labelledby="t-glossario">
    <h2 id="t-glossario">Glossário</h2>
    <dl>${Object.entries(c.glossario).map(([id, g]) => `
      <div id="g-${id}"><dt>${esc(g.nome)}</dt><dd>${esc(g.curto)}</dd><dd>É como ${esc(g.analogia[0].toLowerCase() + g.analogia.slice(1))}</dd></div>`).join('')}
    </dl>
  </section>
</main>
<div class="dica" id="dica" role="tooltip"></div>

<script>
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const raiz = document.documentElement;
if (location.hash === '#imagem') raiz.classList.add('imagem');

// Dica flutuante: o texto vem do próprio glossário da página.
const dica = $('#dica');
let dono = null, espera, fixa = false;
function abrir(t) {
  clearTimeout(espera);
  if (dono && dono !== t) soltar();
  dono = t;
  const [curto, analogia] = $$('#g-' + t.dataset.termo + ' dd').map((d) => d.textContent);
  const nome = document.createElement('strong'), p1 = document.createElement('p'), p2 = document.createElement('p');
  nome.textContent = $('#g-' + t.dataset.termo + ' dt').textContent; p1.textContent = curto; p2.textContent = analogia;
  dica.replaceChildren(nome, p1, p2);
  const r = t.getClientRects()[0], w = dica.offsetWidth, h = dica.offsetHeight;
  const x = Math.min(Math.max(16, r.left), raiz.clientWidth - w - 16);
  const y = r.top - h - 8 >= 8 ? r.top - h - 8 : t.getBoundingClientRect().bottom + 8;
  dica.style.left = Math.round(x) + 'px'; dica.style.top = Math.round(y) + 'px';
  dica.classList.add('aberta');
  t.setAttribute('aria-expanded', 'true'); t.setAttribute('aria-describedby', 'dica');
}
function soltar() { dono?.removeAttribute('aria-expanded'); dono?.removeAttribute('aria-describedby'); dono = null; fixa = false; }
function fechar() { clearTimeout(espera); dica.classList.remove('aberta'); soltar(); }
const depois = (f, ms) => { clearTimeout(espera); espera = setTimeout(f, ms); };
for (const t of $$('[data-termo]')) {
  t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && dono !== t) depois(() => abrir(t), 90); });
  t.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') fixa ? clearTimeout(espera) : depois(fechar, 160); });
  t.addEventListener('focus', () => { if (t.matches(':focus-visible')) abrir(t); });
  t.addEventListener('blur', fechar);
  t.addEventListener('click', () => { if (dono === t && fixa) fechar(); else { abrir(t); fixa = true; } });
}
dica.addEventListener('pointerenter', () => clearTimeout(espera));
dica.addEventListener('pointerleave', () => { if (!fixa) depois(fechar, 160); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
addEventListener('pointerdown', (e) => { if (dono && !dono.contains(e.target) && !dica.contains(e.target)) fechar(); });
addEventListener('scroll', () => { if (dono) fechar(); }, { passive: true });

// Copiar
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {}
  const a = document.createElement('textarea');
  a.value = texto; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.append(a); a.select();
  const ok = document.execCommand('copy'); a.remove(); return ok;
}
for (const b of $$('.copiar')) b.addEventListener('click', async () => {
  const ok = await copiar($('p', b.parentElement).textContent), s = $('span', b);
  s.textContent = ok ? 'Copiado' : 'Falhou'; b.classList.toggle('feito', ok); b.setAttribute('aria-label', ok ? 'Frase copiada' : 'Não foi possível copiar');
  clearTimeout(b.volta);
  b.volta = setTimeout(() => { s.textContent = 'Copiar'; b.classList.remove('feito'); b.setAttribute('aria-label', 'Copiar frase'); }, 1600);
});

// Comandos
const chave = $('.chave');
const mostrar = (sim) => { raiz.classList.toggle('com-comandos', sim); chave.setAttribute('aria-checked', sim); };
try { mostrar(localStorage.getItem('colinha-comandos') === '1'); } catch {}
chave.addEventListener('click', () => {
  const sim = chave.getAttribute('aria-checked') !== 'true'; mostrar(sim);
  try { localStorage.setItem('colinha-comandos', sim ? '1' : '0'); } catch {}
});

// Busca: todas as palavras, sem ligar para acento
const limpo = (s) => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
const grupos = $$('.grupo');
const pares = $$('[data-busca]').map((e) => [e, limpo(e.dataset.busca)]);
$('.barra input').addEventListener('input', (e) => {
  const palavras = limpo(e.target.value).split(/\\s+/).filter(Boolean);
  for (const [el, texto] of pares) el.hidden = !palavras.every((p) => texto.includes(p));
  for (const g of grupos) {
    const vivos = $$('[data-busca]:not([hidden])', g);
    g.hidden = !vivos.length;
    for (const p of $$('[data-busca]', g)) { p.classList.toggle('primeiro', p === vivos[0]); p.classList.toggle('ultimo', p === vivos.at(-1)); }
  }
  $('.vazio').hidden = grupos.some((g) => !g.hidden);
});

// Momento atual na barra
const marcar = () => {
  const atual = grupos.filter((g) => !g.hidden && g.getBoundingClientRect().top <= 140).at(-1);
  for (const a of $$('.barra nav a')) a.hash === '#' + atual?.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
};
addEventListener('scroll', marcar, { passive: true }); marcar();
</script>
</body>
</html>
`;

if (erros.length) { console.error('Não gerei o index.html:\n- ' + erros.join('\n- ')); process.exit(1); }
writeFileSync(aqui('index.html'), html);
console.log(`index.html gerado: ${c.desejos.length} desejos, ${Object.keys(c.glossario).length} verbetes, ${Math.round(html.length / 1024)} KB`);
