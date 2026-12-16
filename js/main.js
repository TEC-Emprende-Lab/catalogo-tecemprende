/* Catálogo de servicios · TEC Emprende Lab
   Búsqueda, filtros, ventana de detalle y contacto rápido.
   Sin dependencias. Con JavaScript desactivado la página se ve completa. */

'use strict';

(function () {
  var root = document.documentElement;
  /* Entrada con el logo: sale en cada carga. Se salta con clic o tecla, y no se muestra al abrir un servicio directo (#id) */
  var intro = document.querySelector('.entrada');
  function saltarIntro() { root.classList.add('sin-entrada'); }
  if (intro) {
    var destino = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (destino && destino.classList.contains('card')) saltarIntro();
    intro.addEventListener('click', saltarIntro);
    document.addEventListener('keydown', function () { if (getComputedStyle(intro).visibility !== 'hidden') saltarIntro(); });
  }
  root.classList.add('js');

  /* Las fotos de las tarjetas y de Contacto se descargan cuando están por verse */
  var conFoto = Array.prototype.slice.call(document.querySelectorAll('.card, .contact-media'));
  if ('IntersectionObserver' in window) {
    var porVer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (!en.isIntersecting) return;
        /* Con las tarjetas vecinas: en celular se deslizan de lado y deben llegar con su foto */
        var grupo = en.target.classList.contains('card') ? en.target.parentNode.querySelectorAll('.card') : [en.target];
        Array.prototype.forEach.call(grupo, function (el) { el.classList.add('ver'); porVer.unobserve(el); });
      });
    }, { rootMargin: '500px 0px' });
    conFoto.forEach(function (el) { porVer.observe(el); });
  } else {
    conFoto.forEach(function (el) { el.classList.add('ver'); });
  }

  /* Tema navideño: control para detener la nieve y las luces */
  var portadaNevada = document.querySelector('.hero > .nieve');
  if (portadaNevada) {
    var adornos = document.createElement('button');
    adornos.type = 'button';
    adornos.className = 'pausa-adornos';
    adornos.textContent = 'Detener nieve y luces';
    adornos.addEventListener('click', function () {
      adornos.textContent = root.classList.toggle('quieto') ? 'Reanudar nieve y luces' : 'Detener nieve y luces';
    });
    portadaNevada.parentNode.appendChild(adornos);
  }

  /* Botón flotante: se cierra al elegir una opción, al tocar afuera o con Esc */
  var flotante = document.querySelector('.flotante');
  if (flotante) {
    document.addEventListener('click', function (e) {
      var enlace = flotante.contains(e.target) && e.target.closest('a');
      if (flotante.open && (!flotante.contains(e.target) || enlace)) flotante.open = false;
      /* Si un filtro o la búsqueda tienen oculta esa sección, se muestra todo antes de ir */
      var destino = enlace && document.querySelector(enlace.getAttribute('href'));
      if (destino && destino.hidden) { state.area = 'todos'; state.q = ''; input.value = ''; applyFilters(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && flotante.open) { flotante.open = false; flotante.querySelector('summary').focus(); }
    });
    /* En celular no aparece mientras se ven los botones de la portada, para no taparlos */
    var botonesPortada = document.querySelector('.hero-actions');
    if (botonesPortada && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        flotante.classList.toggle('espera', entries[0].isIntersecting);
      }).observe(botonesPortada);
    }
  }

  /* El botón de WhatsApp se une a su tarjeta en Contacto: viaja siguiéndola, se convierte en el círculo
     del ícono y encaja encima. Al alejarse, sale de ahí y vuelve a su esquina */
  var waFlotante = document.querySelector('.wa-flotante');
  var waTarjeta = document.querySelector('.contact-item.wa');
  if (waFlotante && waTarjeta && 'IntersectionObserver' in window) {
    var waTexto = waFlotante.querySelector('span');
    var waDibujo = waFlotante.querySelector('svg');
    var waDestino = waTarjeta.querySelector('.ico');
    var casa = null;
    var anchoTexto = 0;
    var meta = 0;
    var avance = 0;
    var cuadro = 0;
    var antes = 0;
    var mezcla = function (a, b, p) { return a + (b - a) * p; };
    var reposo = function () {
      [waFlotante, waTexto, waDibujo].forEach(function (el) { el.removeAttribute('style'); });
    };
    /* La posición del destino se lee en cada cuadro, así sigue a la tarjeta aunque se siga deslizando */
    var pintar = function (p) {
      var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(2 - 2 * p, 3) / 2;
      var d = waDestino.getBoundingClientRect();
      var marca = waDestino.querySelector('svg').getBoundingClientRect().width;
      var dy = Math.max(-d.height, Math.min(window.innerHeight, d.top));
      var ancho = mezcla(casa.width, d.width, e);
      var alto = mezcla(casa.height, d.height, e);
      var s = waFlotante.style;
      s.right = s.bottom = 'auto';
      s.left = mezcla(casa.left + casa.width / 2, d.left + d.width / 2, e) - ancho / 2 + 'px';
      s.top = mezcla(casa.top + casa.height / 2, dy + d.height / 2, e) - alto / 2 + 'px';
      s.width = ancho + 'px';
      s.height = alto + 'px';
      s.minHeight = s.padding = '0';
      s.justifyContent = 'center';
      s.gap = 8 * (1 - e) + 'px';
      s.borderWidth = 2 * (1 - e) + 'px';
      s.boxShadow = '0 6px 20px rgba(26, 22, 18, ' + .3 * (1 - e) + ')';
      waTexto.style.maxWidth = anchoTexto * (1 - e) + 'px';
      waTexto.style.opacity = Math.max(0, 1 - 2 * e);
      waDibujo.style.width = waDibujo.style.height = mezcla(26, marca, e) + 'px';
    };
    var llegar = function () {
      waFlotante.classList.toggle('espera', meta === 1);
      waTarjeta.classList.toggle('unido', meta === 1);
      if (!meta) reposo();
    };
    var paso = function (ahora) {
      var delta = antes ? ahora - antes : 16;
      antes = ahora;
      avance = Math.max(0, Math.min(1, avance + (meta ? delta : -delta) / 700));
      pintar(avance);
      if (avance !== meta) { cuadro = requestAnimationFrame(paso); return; }
      cuadro = 0;
      llegar();
    };
    new IntersectionObserver(function (entries) {
      var nueva = entries[entries.length - 1].intersectionRatio >= .6 ? 1 : 0;
      if (nueva === meta) return;
      meta = nueva;
      if (flotante) flotante.classList.toggle('unido', meta === 1);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { avance = meta; llegar(); return; }
      if (!cuadro) {
        reposo();
        casa = waFlotante.getBoundingClientRect();
        anchoTexto = waTexto.offsetWidth;
        antes = 0;
        cuadro = requestAnimationFrame(paso);
      }
      waFlotante.classList.remove('espera');
      waTarjeta.classList.remove('unido');
      pintar(avance);
    }, { threshold: [0, .6], rootMargin: '-60px 0px 0px 0px' }).observe(waTarjeta);
  }

  /* El logo pasa al centro del encabezado al bajar de la portada a los servicios; el menú se acomoda dos a cada lado */
  var cabecera = document.querySelector('.site-header');
  var marca = cabecera && cabecera.querySelector('.brand');
  var portada = document.querySelector('.hero');
  if (marca && portada && 'IntersectionObserver' in window) {
    var medirLogo = function () {
      var enlaces = cabecera.querySelectorAll('.top-nav a');
      var logoX = cabecera.clientWidth / 2 - (marca.offsetLeft + marca.offsetWidth / 2);
      var izqX = 0;
      var derX = 0;
      var cabe = true;
      /* Dos enlaces a cada lado del logo, a la misma distancia */
      if (enlaces.length === 4 && enlaces[0].offsetWidth) {
        var mitad = cabecera.clientWidth / 2;
        var hueco = marca.offsetWidth / 2 + 28;
        izqX = mitad - hueco - (enlaces[1].offsetLeft + enlaces[1].offsetWidth);
        derX = mitad + hueco - enlaces[2].offsetLeft;
        cabe = enlaces[0].offsetLeft + izqX >= 8 && enlaces[3].offsetLeft + enlaces[3].offsetWidth + derX <= cabecera.clientWidth - 8;
      }
      cabecera.style.setProperty('--logo-x', logoX + 'px');
      cabecera.style.setProperty('--izq-x', izqX + 'px');
      cabecera.style.setProperty('--der-x', derX + 'px');
      cabecera.classList.toggle('sin-menu', !cabe);
    };
    medirLogo();
    window.addEventListener('resize', medirLogo);
    window.addEventListener('load', medirLogo);
    new IntersectionObserver(function (entries) {
      medirLogo();
      cabecera.classList.toggle('centrado', !entries[0].isIntersecting);
    }, { rootMargin: '-' + (cabecera.offsetHeight + 40) + 'px 0px 0px 0px' }).observe(portada);
  }

  var input = document.getElementById('buscador');
  var counter = document.getElementById('contador');
  var emptyBox = document.getElementById('sin-resultados');
  var pills = Array.prototype.slice.call(document.querySelectorAll('.pill'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var groupEls = Array.prototype.slice.call(document.querySelectorAll('.svc'));
  var dlg = document.getElementById('detalle');
  var toast = document.getElementById('toast');
  var state = { area: 'todos', q: '', touched: false };
  var current = null;

  function norm(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  var index = cards.map(function (c) {
    return norm([
      c.querySelector('h3').textContent,
      c.querySelector('.sub').textContent,
      c.querySelector('.desc').textContent,
      (c.querySelector('.incluye') || {}).textContent,
      c.querySelector('.facts').textContent,
      c.querySelector('.detail').textContent,
      c.getAttribute('data-area-label'),
      (c.querySelector('.ribbon') || {}).textContent,
      (c.querySelector('.mat') || {}).textContent,
      c.getAttribute('data-palabras')
    ].join(' '));
  });

  function visibleCards() { return cards.filter(function (c) { return !c.hidden; }); }

  function applyFilters() {
    var terms = state.q ? state.q.split(/\s+/) : [];
    var shown = 0;
    var wasHidden = cards.map(function (c) { return c.hidden; });
    cards.forEach(function (c, i) {
      var okArea = state.area === 'todos' || c.getAttribute('data-area') === state.area;
      var okText = terms.every(function (t) { return index[i].indexOf(t) !== -1; });
      c.hidden = !(okArea && okText);
      if (!c.hidden) shown++;
    });
    groupEls.forEach(function (g) { g.hidden = !g.querySelector('.card:not([hidden])'); g.querySelector('.grid').scrollLeft = 0; });
    pills.forEach(function (p) {
      p.setAttribute('aria-pressed', String(p.getAttribute('data-filter') === state.area));
    });
    counter.textContent = shown === 0 ? 'No hay servicios con esa búsqueda.' : 'La lista de servicios se actualizó.';
    emptyBox.classList.toggle('show', shown === 0);
    if (ready && !reduce) {
      var n = 0;
      cards.forEach(function (c, i) {
        if (c.hidden || c.classList.contains('reveal')) return;
        if (wasHidden[i] || state.touched) { c.style.setProperty('--pd', (n * 25) + 'ms'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); n++; }
      });
    }
  }
  var ready = false;

  input.addEventListener('input', function () { state.q = norm(input.value.trim()); state.touched = true; applyFilters(); });
  pills.forEach(function (p) {
    p.addEventListener('click', function () { state.area = p.getAttribute('data-filter'); state.touched = true; applyFilters(); });
  });
  document.getElementById('limpiar').addEventListener('click', function () {
    state.area = 'todos'; state.q = ''; input.value = ''; applyFilters(); input.focus();
  });

  /* Botón para pausar la luz del Técnico (lo pide la accesibilidad en animaciones que no terminan) */
  Array.prototype.forEach.call(document.querySelectorAll('.svc-tec .card'), function (card) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pausa';
    function pintar() {
      var quieta = card.classList.contains('pausado');
      b.textContent = quieta ? 'Reanudar luz' : 'Detener luz';
    }
    b.addEventListener('click', function (e) { e.stopPropagation(); card.classList.toggle('pausado'); pintar(); });
    pintar();
    card.querySelector('.card-actions').appendChild(b);
  });

  /* Aparición suave al desplazarse */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = cards;
  cards.forEach(function (c, i) { c.style.setProperty('--d', '0ms'); });
  revealEls.forEach(function (el) {
    el.addEventListener('animationend', function (e) {
      if (e.target === el && el.classList.contains('reveal')) { el.classList.remove('reveal', 'in'); }
      else if (e.target === el && el.classList.contains('pop')) { el.classList.remove('pop'); }
    });
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        /* Toda la fila a la vez: en celular las vecinas están a un lado, fuera de la pantalla */
        Array.prototype.forEach.call(en.target.parentNode.querySelectorAll('.card.reveal'), function (c) { c.classList.add('in'); io.unobserve(c); });
      });
    }, { rootMargin: '0px 0px -20px 0px' });
    revealEls.forEach(function (c) { io.observe(c); });
  } else {
    revealEls.forEach(function (c) { c.classList.add('in'); });
  }

  /* Mosaico de fotos: aparecen al desplazarse (igual que las tarjetas), y visor para
     ver cada foto completa (flechas del teclado y Esc). */
  (function () {
    var fotos = Array.prototype.slice.call(document.querySelectorAll('.m-foto'));
    var items = fotos.map(function (f) { return f.parentNode; });
    items.forEach(function (it, i) { it.style.setProperty('--d', ((i % 3) * 90) + 'ms'); });
    if ('IntersectionObserver' in window && !reduce) {
      var mo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); mo.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -40px 0px' });
      items.forEach(function (it) { mo.observe(it); });
    } else {
      items.forEach(function (it) { it.classList.add('in'); });
    }
    var visor = document.getElementById('visor');
    if (!visor || !visor.showModal) return;
    var img = document.getElementById('visor-img');
    var texto = document.getElementById('visor-texto');
    var cur = 0, serie = fotos;
    /* dir: 1 siguiente, -1 anterior, 0 al abrir. La foto nueva aparece con un zoom
       suave cuando ya cargó, para que no se vea un salto. */
    function ver(i, dir) {
      cur = (i + serie.length) % serie.length;
      var url = serie[cur].getAttribute('href');
      var desc = serie[cur].querySelector('img').alt;
      texto.textContent = desc;
      function pintar() {
        img.src = url;
        img.alt = desc;
        if (dir && !reduce && img.animate) {
          img.animate(
            [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: 550, easing: 'cubic-bezier(.22, .61, .36, 1)' }
          );
        }
      }
      if (!dir) { pintar(); return; }
      var previa = new Image();
      previa.onload = previa.onerror = function () { if (serie[cur].getAttribute('href') === url) pintar(); };
      previa.src = url;
    }
    /* Delegado en el documento: la ventana de detalle copia las fotos al abrirse.
       La serie son las fotos de la misma lista (galería general o fotos del espacio). */
    document.addEventListener('click', function (e) {
      var f = e.target.closest && e.target.closest('a[data-visor]');
      if (!f) return;
      e.preventDefault();
      serie = Array.prototype.slice.call(f.closest('ul').querySelectorAll('a[data-visor]'));
      ver(serie.indexOf(f)); visor.showModal(); root.classList.add('lock');
    });
    document.getElementById('visor-ant').addEventListener('click', function () { ver(cur - 1, -1); });
    document.getElementById('visor-sig').addEventListener('click', function () { ver(cur + 1, 1); });
    /* En celular: deslizar el dedo sobre la foto */
    var tx = 0, ty = 0;
    visor.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    visor.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dy) < 60) ver(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
    document.getElementById('visor-cerrar').addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener('close', function () { if (!dlg.open) root.classList.remove('lock'); });
    visor.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ver(cur + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); ver(cur - 1, -1); }
    });
  })();

  /* Encabezado con sombra al desplazarse */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', (window.pageYOffset || root.scrollTop) > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Aviso breve */
  var toastTimer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  function copyText(text, msg) {
    function done() { say(msg); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (err) { say('No se pudo copiar'); }
      document.body.removeChild(ta);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.copy'), function (b) {
    b.addEventListener('click', function () {
      copyText(b.getAttribute('data-copy'), b.getAttribute('data-label'));
      var tn = b.lastChild, orig = tn.textContent;
      b.classList.add('done'); tn.textContent = '¡Listo!';
      setTimeout(function () { b.classList.remove('done'); tn.textContent = orig; }, 1400);
    });
  });

  /* Ventana de detalle */
  function fill(card) {
    current = card;
    dlg.setAttribute('data-img', card.getAttribute('data-img'));
    dlg.style.setProperty('--img', card.style.getPropertyValue('--img'));
    dlg.style.setProperty('--pos', card.style.getPropertyValue('--pos'));
    document.getElementById('dlg-badges').innerHTML = card.querySelector('.badges').innerHTML;
    document.getElementById('dlg-titulo').textContent = card.querySelector('h3').textContent;
    document.getElementById('dlg-sub').textContent = card.querySelector('.sub').textContent;
    document.getElementById('dlg-desc').textContent = card.querySelector('.desc').textContent;
    var inc = card.querySelector('.incluye');
    document.getElementById('dlg-incluye').innerHTML = inc ? inc.innerHTML : '';
    document.getElementById('dlg-facts').innerHTML = card.querySelector('.facts').outerHTML;
    document.getElementById('dlg-detail').innerHTML = card.querySelector('.detail').outerHTML;
    /* En la ventana el título es h2: los apartados pasan a h3 para no saltar niveles */
    Array.prototype.forEach.call(document.querySelectorAll('#dlg-detail h4'), function (h) {
      var n = document.createElement('h3'); n.innerHTML = h.innerHTML; h.parentNode.replaceChild(n, h);
    });
    var cta = card.querySelector('.cta'), dcta = document.getElementById('dlg-cta'), dcal = document.getElementById('dlg-cal');
    dcta.setAttribute('href', cta.getAttribute('href'));
    var hasCal = !!card.querySelector('.cal');
    dcal.hidden = !hasCal;
    if (hasCal) dcal.setAttribute('href', card.querySelector('.cal').getAttribute('href'));
    var mat = card.querySelector('.mat'), dmat = document.getElementById('dlg-mat');
    dmat.hidden = !mat;
    if (mat) dmat.setAttribute('href', mat.getAttribute('href'));
    dcta.classList.toggle('btn-primary', !hasCal && !mat);
    var vis = visibleCards(), i = vis.indexOf(card);
    document.getElementById('dlg-prev').disabled = i <= 0;
    document.getElementById('dlg-next').disabled = i === -1 || i >= vis.length - 1;
    dlg.scrollTop = 0;
    if (!reduce) {
      ['dlg-body'].forEach(function (cls) {
        var el = dlg.querySelector('.' + cls); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
      });
    }
  }
  function unlock() {
    root.classList.remove('lock');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  function closeDlg() {
    if (!dlg.open) return;
    if (reduce) { dlg.close(); unlock(); return; }
    dlg.classList.add('closing');
    var done = false;
    function fin() { if (done) return; done = true; dlg.classList.remove('closing'); dlg.close(); unlock(); }
    dlg.addEventListener('animationend', function h(e) { if (e.target === dlg) { dlg.removeEventListener('animationend', h); fin(); } });
    setTimeout(fin, 350);
  }
  function openCard(card) {
    if (card.hidden) { state.area = 'todos'; state.q = ''; input.value = ''; applyFilters(); }
    fill(card);
    if (!dlg.open) { dlg.showModal(); root.classList.add('lock'); }
    try { history.replaceState(null, '', '#' + card.id); } catch (e) {}
  }
  function step(dir) {
    var vis = visibleCards(), i = vis.indexOf(current) + dir;
    if (i >= 0 && i < vis.length) openCard(vis[i]);
  }
  cards.forEach(function (c) {
    c.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      openCard(c);
    });
  });
  document.getElementById('dlg-cerrar').addEventListener('click', closeDlg);
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeDlg(); });
  document.getElementById('dlg-prev').addEventListener('click', function () { step(-1); });
  document.getElementById('dlg-next').addEventListener('click', function () { step(1); });
  /* Compartir: usa el menú del teléfono; si no existe o está bloqueado (iframe), copia el enlace */
  function compartir(url, titulo) {
    function copiar() { copyText(url, 'Enlace copiado'); }
    if (!navigator.share) { copiar(); return; }
    navigator.share({ title: titulo, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copiar(); });
  }
  document.getElementById('dlg-link').addEventListener('click', function () {
    compartir(location.href.split('#')[0] + '#' + current.id, current.getAttribute('data-subject') + ' | TEC Emprende Lab');
  });
  document.getElementById('compartir-sitio').addEventListener('click', function () {
    compartir(location.href.split('#')[0], document.title);
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', function () {
    root.classList.remove('lock');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  });

  /* Contacto rápido */
  var qc = document.getElementById('contacto-rapido');
  function openQuick(subject, mailHref) {
    document.getElementById('qc-sub').textContent = 'Consulta sobre: ' + subject;
    document.getElementById('qc-mail').setAttribute('href', mailHref);
    if (!qc.open) qc.showModal();
  }
  document.getElementById('qc-cerrar').addEventListener('click', function () { qc.close(); });
  qc.addEventListener('click', function (e) { if (e.target === qc) qc.close(); });
  /* «Consultar» abre WhatsApp directo; desde el detalle se puede elegir correo o teléfono */
  document.getElementById('dlg-otras').addEventListener('click', function () {
    var cta = current && current.querySelector('.cta');
    if (cta) openQuick(current.getAttribute('data-subject'), cta.getAttribute('data-correo'));
  });

  var sx = 0, sy = 0;
  dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 40) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  function fromHash() {
    var id = location.hash.slice(1);
    var card = id && document.getElementById(id);
    if (card && card.classList.contains('card')) openCard(card);
  }
  window.addEventListener('hashchange', fromHash);

  applyFilters();
  ready = true;
  fromHash();
})();
