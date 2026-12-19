/* =============================================================
   TÍTULO ELÉCTRICO · inyecta los filtros de turbulencia que usa css/titulo-electrico.css.
   La semilla cambia a saltos (SMIL, sin JS por fotograma) y los bordes de las letras se
   deforman como un arco. Con movimiento reducido no hace nada.
   ============================================================= */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.querySelector('.letras-varsity, .hero-tesla__titulo')) return;
  const filtro = (id, freq, escala, semillas, dur) => `
    <filter id="${id}" x="-8%" y="-30%" width="116%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="1" result="ruido">
        <animate attributeName="seed" values="${semillas}" dur="${dur}" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="ruido" scale="${escala}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  document.body.insertAdjacentHTML('afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
      ${filtro('rayo-grueso', '0.03 0.1', 10, '1;6;3;9;2;7;4;8', '1.2s')}
      ${filtro('rayo-fino', '0.05 0.14', 6, '5;2;8;1;7;3;9;4', '0.8s')}
    </defs></svg>`);
  document.documentElement.classList.add('titulo-electrico-on');
})();
