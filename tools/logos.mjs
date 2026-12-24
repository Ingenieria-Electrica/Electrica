// Los SVG de la marca, trazados a partir del logo de Ingeniería Eléctrica. Uso: node tools/logos.mjs y luego npm run marca
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ruta = (r) => fileURLToPath(new URL(r, new URL('..', import.meta.url)));
const [NOCHE, MARINO, AZUL, AMARILLO, CLARO] = ['#061a3f', '#0a2f6e', '#1f5bc4', '#f3c300', '#ffd93b'];

// Trazado sobre el logo original (cuadro de 1024): el omega con la onda de la señal detrás
const ONDAS = 'M276 418Q312 380 352 413M668 396Q724 386 757 446M402 512C436 586 462 632 498 632C546 632 586 558 615 458';
const OMEGA = 'M349 645H430C378 611 342 560 342 496C342 403 417 328 509 328C601 328 675 403 675 496C675 560 640 611 588 645H675V686H562C546 686 538 676 538 658C538 642 545 632 560 624C608 597 636 552 636 497C636 426 579 371 509 371C439 371 382 426 382 497C382 552 413 597 463 624C478 632 486 642 486 658C486 676 478 686 462 686H349Z';
const centro = `<circle cx="512" cy="512" r="276" fill="${AMARILLO}"/><circle cx="512" cy="512" r="254" fill="${CLARO}"/>`
  + `<path fill="none" stroke="${AZUL}" stroke-width="19" stroke-linecap="round" d="${ONDAS}"/><path fill="${MARINO}" d="${OMEGA}"/>`;
const fondo = `<circle cx="512" cy="512" r="510" fill="${AMARILLO}"/><circle cx="512" cy="512" r="478" fill="${MARINO}"/>`;
const puntos = `<circle cx="512" cy="512" r="450" fill="none" stroke="${AMARILLO}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 14.04"/><g fill="${AMARILLO}"><circle cx="100" cy="512" r="13"/><circle cx="924" cy="512" r="13"/></g>`;
// El símbolo (barra, favicon) no lleva las letras: el centro crece para que se lea en chico
const SIMBOLO = fondo + `<g transform="translate(512 512) scale(1.55) translate(-512 -512)">${centro}</g>`;

const fuente = (peso) => {
  const b = readFileSync(ruta(`node_modules/@fontsource/montserrat/files/montserrat-latin-${peso}-normal.woff`));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = fuente(800);
// Texto convertido a trazos: el SVG no depende de ninguna letra instalada
const letras = (texto, x, y, cuerpo, color) => `<path fill="${color}" d="${F.getPath(texto, x, y, cuerpo).toPathData(1)}"/>`;
const ancho = (texto, cuerpo) => F.getAdvanceWidth(texto, cuerpo);
const svg = (caja, w, h, dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}" width="${w}" height="${h}">${dentro}</svg>\n`;
const simbolo = (x, y, lado) => `<g transform="translate(${x} ${y}) scale(${(lado / 1024).toFixed(5)})">${SIMBOLO}</g>`;

const horizontal = (arriba, abajo) => {
  const w = Math.ceil(236 + Math.max(ancho('Ingeniería', 74), ancho('Eléctrica', 92)) + 8);
  return svg(`0 0 ${w} 208`, w * 3, 624, simbolo(4, 4, 200) + letras('Ingeniería', 236, 88, 74, arriba) + letras('Eléctrica', 236, 178, 92, abajo));
};
// Texto en arco, letra por letra y convertido a trazos. abre: grados que ocupa; abajo: se lee derecho en la base
const enArco = (texto, cuerpo, radio, abre, color, abajo = false) => {
  const letrasT = [...texto];
  const anchos = letrasT.map((l) => ancho(l, cuerpo));
  const extra = ((abre * Math.PI / 180) * radio - anchos.reduce((s, x) => s + x, 0)) / (letrasT.length - 1);
  const largo = anchos.reduce((s, x) => s + x, 0) + extra * (letrasT.length - 1);
  let x = 0;
  return letrasT.map((l, i) => {
    const medio = x + anchos[i] / 2 - largo / 2;
    x += anchos[i] + extra;
    if (l === ' ') return '';
    const giro = (medio / radio) * (180 / Math.PI) * (abajo ? -1 : 1);
    return `<path fill="${color}" transform="translate(512 512) rotate(${giro.toFixed(2)}) translate(${(-anchos[i] / 2).toFixed(1)} ${abajo ? radio : -radio})" d="${F.getPath(l, 0, 0, cuerpo).toPathData(1)}"/>`;
  }).join('');
};
const sello = svg('0 0 1024 1024', 1024, 1024, fondo + puntos + centro
  + enArco('INGENIERÍA ELÉCTRICA', 68, 346, 142, '#fff') + enArco('UNAL · MEDELLÍN', 64, 400, 94, AMARILLO, true));
const icono = svg('0 0 1024 1024', 1024, 1024, `<rect width="1024" height="1024" fill="#fff"/>${simbolo(92, 92, 840)}`);

const escribir = (r, t) => writeFileSync(ruta(r), t);
escribir('public/img/marca/simbolo.svg', svg('0 0 1024 1024', 500, 500, SIMBOLO));
escribir('public/favicon.svg', svg('0 0 1024 1024', 64, 64, SIMBOLO));
escribir('public/img/marca/horizontal.svg', horizontal(NOCHE, MARINO));
escribir('public/img/marca/negativo.svg', horizontal('#fff', CLARO));
escribir('public/img/marca/principal-sello.svg', sello);
escribir('public/img/marca/icono-app.svg', icono);
console.log('marca lista');
