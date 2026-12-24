// La bobina de Tesla de la portada. Los arcos salen del logo, persiguen el puntero y descargan al tocar.
// Se detiene cuando no se ve o la pestaña está oculta, y con «reducir movimiento» no arranca.
import { $, quieto } from './dom.js';

const caja = $('.bobina');
const lienzo = caja?.querySelector('canvas');

/** Puntos de un arco quebrado entre dos puntos; devuelve el tronco y sus ramas */
export function arco(x0, y0, x1, y1, pasos, aspereza, ramas, azar = Math.random) {
  const largo = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = -(y1 - y0) / largo, ny = (x1 - x0) / largo;
  const tronco = [[x0, y0]];
  const todos = [tronco];
  for (let i = 1; i < pasos; i += 1) {
    const f = i / pasos, desvio = (azar() - 0.5) * aspereza * (1 - f * 0.35);
    const x = x0 + (x1 - x0) * f + nx * desvio, y = y0 + (y1 - y0) * f + ny * desvio;
    tronco.push([x, y]);
    if (ramas && i < pasos - 2 && azar() < ramas) {
      const giro = Math.atan2(y1 - y0, x1 - x0) + (azar() > 0.5 ? 1 : -1) * (0.35 + azar() * 0.5);
      const l = largo * (1 - f) * (0.3 + azar() * 0.45);
      todos.push(...arco(x, y, x + Math.cos(giro) * l, y + Math.sin(giro) * l, 4, aspereza * 0.6, 0, azar));
    }
  }
  tronco.push([x1, y1]);
  return todos;
}

if (lienzo && !quieto()) {
  const ctx = lienzo.getContext('2d');
  const boton = caja.querySelector('.bobina__b');
  const zona = caja.closest('section');
  const color = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const CIAN = color('--electrico-vivo'), VOLT = color('--volt'), LUZ = color('--blanco');
  let ancho = 0, alto = 0, radio = 0, golpe = 0, cuadro = 0, puntero = null, visible = false, id = 0;

  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ({ clientWidth: ancho, clientHeight: alto } = lienzo);
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radio = boton.offsetWidth / 2;
  }).observe(caja);

  const trazar = (lineas, tono, grueso) => {
    for (const [estilo, ancha, brillo] of [[tono, grueso * 2.2, 14], [LUZ, grueso * 0.6, 0]]) {
      ctx.strokeStyle = estilo;
      ctx.lineWidth = ancha;
      ctx.shadowColor = tono;
      ctx.shadowBlur = brillo;
      ctx.beginPath();
      for (const linea of lineas) linea.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  };
  const enBorde = (a) => [ancho / 2 + Math.cos(a) * radio, alto / 2 + Math.sin(a) * radio];

  function pintar() {
    id = 0;
    cuadro += 1;
    ctx.clearRect(0, 0, ancho, alto);
    const cuantos = golpe > 0 ? 12 : 6;
    // A 20 cuadros por segundo el arco chispea sin marear
    for (let i = 0; i < cuantos; i += 1) {
      const a = (i / cuantos) * Math.PI * 2 + cuadro * 0.03 + Math.random() * 0.4;
      const largo = radio + 14 + Math.random() * 30 + golpe * 3;
      const [x0, y0] = enBorde(a);
      trazar(arco(x0, y0, ancho / 2 + Math.cos(a) * largo, alto / 2 + Math.sin(a) * largo, 6, 14, 0.25), i % 2 ? VOLT : CIAN, 1.1);
    }
    if (puntero) {
      const [px, py] = puntero;
      const d = Math.hypot(px - ancho / 2, py - alto / 2);
      if (d > radio + 6 && d < ancho * 0.9) {
        const [x0, y0] = enBorde(Math.atan2(py - alto / 2, px - ancho / 2));
        trazar(arco(x0, y0, px, py, Math.max(6, Math.min(22, d / 14)), Math.min(34, d * 0.18), 0.5), CIAN, 2);
        trazar(arco(x0, y0, px, py, 8, Math.min(26, d * 0.14), 0.2), VOLT, 1);
      }
    }
    if (golpe > 0) golpe -= 1;
    seguir();
  }
  function seguir() {
    if (visible && !document.hidden && !id) id = setTimeout(() => requestAnimationFrame(pintar), 50);
  }

  new IntersectionObserver(([v]) => {
    visible = v.isIntersecting;
    zona.querySelector('.portada__filtros')?.[visible ? 'unpauseAnimations' : 'pauseAnimations']();
    seguir();
  }).observe(caja);
  document.addEventListener('visibilitychange', seguir);
  const apuntar = (e) => {
    const r = lienzo.getBoundingClientRect();
    puntero = [e.clientX - r.left, e.clientY - r.top];
  };
  zona.addEventListener('pointermove', apuntar);
  zona.addEventListener('pointerdown', apuntar);
  for (const fin of ['pointerleave', 'pointerup', 'pointercancel']) zona.addEventListener(fin, (e) => { if (fin === 'pointerleave' || e.pointerType === 'touch') puntero = null; });
  boton.addEventListener('click', () => { golpe = 14; });
  caja.classList.add('bobina--viva');
}
