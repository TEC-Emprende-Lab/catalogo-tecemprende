/* Arma index.html a partir de src/plantilla.html y los datos de content/.
   Módulo puro (sin Node ni navegador): lo usa tools/build.mjs en Vercel
   y se puede probar en el navegador. No agrega dependencias.

   Marcas de la plantilla:
     {{ ruta.al.dato }}   texto escapado
     {{{ bloque }}}       HTML ya armado (solo bloques que genera este módulo) */

const AREAS_CLASE = {
  tecnico: 'svc-tec', cursos: 'svc-cursos', incubacion: 'svc-inc',
  asesorias: 'svc-ase', charlas: 'svc-cha', alquiler: 'svc-alq'
};

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* url() para estilos en línea: solo rutas del sitio o https, sin comillas ni paréntesis */
function cssUrl(ruta) {
  const r = String(ruta || '').trim();
  if (!/^(\/|https:\/\/)[^"'()\s\\<>]+$/.test(r)) return '';
  return `url("${r}")`;
}
function cssPos(pos) {
  const p = String(pos || '').trim();
  return /^[a-z0-9 .%-]{1,40}$/i.test(p) ? p : 'center 50%';
}
const soloDigitos = s => String(s || '').replace(/\D/g, '');
/* Una línea en blanco dentro de un texto separa párrafos */
const parrafos = (texto, sangria) => String(texto || '').split(/\n\s*\n/)
  .map(t => t.trim()).filter(Boolean)
  .map(t => `${sangria}<p>${esc(t)}</p>`).join('\n');

/* ---------- Validación: los errores detienen la publicación ---------- */
export function validar({ sitio, secciones, servicios }) {
  const errores = [];
  const falta = (cond, msg) => { if (!cond) errores.push(msg); };
  const areas = new Set((secciones?.secciones || []).map(s => s.id));
  falta(areas.size > 0, 'content/secciones.json: no hay secciones.');
  for (const s of secciones?.secciones || []) {
    falta(/^[a-z0-9-]+$/.test(s.id || ''), `Sección "${s.titulo}": el identificador solo puede tener minúsculas, números y guiones.`);
    for (const k of ['titulo', 'filtro', 'etiqueta']) falta(s[k], `Sección "${s.id}": falta "${k}".`);
  }
  const c = sitio?.contacto || {};
  falta(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.correo || ''), 'Contacto: el correo no es válido.');
  falta(soloDigitos(c.telefono).length === 8, 'Contacto: el teléfono debe tener 8 dígitos.');
  falta(soloDigitos(c.whatsapp).length === 8, 'Contacto: el WhatsApp debe tener 8 dígitos.');
  const ids = new Set();
  for (const s of servicios) {
    const n = `Servicio "${s.titulo || s.id}"`;
    falta(/^[a-z0-9-]+$/.test(s.id), `${n}: el nombre del archivo solo puede tener minúsculas, números y guiones.`);
    falta(!ids.has(s.id), `${n}: identificador repetido.`); ids.add(s.id);
    for (const k of ['titulo', 'nombre_completo', 'subtitulo', 'descripcion', 'etiqueta']) falta(s[k], `${n}: falta "${k}".`);
    falta(areas.has(s.area), `${n}: la sección "${s.area}" no existe.`);
    falta(cssUrl(s.imagen), `${n}: falta la foto o la ruta no es válida.`);
    if (s.calendly) falta(/^https:\/\//.test(s.calendly), `${n}: el enlace de agenda debe empezar con https://.`);
    if (s.matricula) falta(/^https:\/\//.test(s.matricula), `${n}: el enlace de matrícula debe empezar con https://.`);
  }
  return errores;
}

/* ---------- Bloques ---------- */
function detalleHtml(bloques = []) {
  const out = [];
  let ultimoTitulo = null;
  for (const b of bloques) {
    if (b.titulo && b.titulo !== ultimoTitulo) out.push(`                <h4>${esc(b.titulo)}</h4>`);
    ultimoTitulo = b.titulo;
    if (b.type === 'parrafo') out.push(parrafos(b.texto, '                '));
    else if (b.type === 'lista') {
      out.push('                <ul>');
      for (const p of b.puntos || []) out.push(`                  <li>${esc(p)}</li>`);
      out.push('                </ul>');
    }
  }
  return out.join('\n');
}

function tarjetaHtml(s, seccion, correo, ligera, wa) {
  const datos = s.datos || [];
  const conPrecio = datos.some(d => d.precio);
  const asunto = encodeURIComponent('Consulta sobre: ' + s.nombre_completo);
  const estilo = `--pos: ${cssPos(s.posicion_imagen)}; --img: ${cssUrl(s.imagen)}`;
  const accion = s.calendly
    ? `<a target="_blank" rel="noopener" class="btn more cal" href="${esc(s.calendly)}" aria-label="Agendar reunión: ${esc(s.titulo)}">Agendar reunión</a>`
    : `<button type="button" class="btn more" aria-haspopup="dialog" aria-label="Ver detalles: ${esc(s.titulo)}">Ver detalles</button>`;
  /* Fotos propias del servicio (por ejemplo, del espacio en alquiler): se ven en «Ver detalles» */
  const fotos = (s.galeria || []).filter(f => cssUrl(f.imagen));
  const espacio = fotos.length
    ? `                <div class="espacio"><h4>Así es el espacio</h4><ul class="espacio-fotos">${fotos.map(f =>
      `<li><a class="e-foto" data-visor="${esc(s.id)}" href="${esc(f.imagen)}"><img src="${esc(ligera(f.imagen))}" alt="${esc(f.descripcion)}" loading="lazy" decoding="async"></a></li>`).join('')}</ul></div>\n`
    : '';
  return `          <article class="card reveal" id="${esc(s.id)}" data-img="${esc(s.id)}" data-area="${esc(s.area)}" data-area-label="${esc(seccion.etiqueta)}" data-subject="${esc(s.nombre_completo)}"${s.palabras ? ` data-palabras="${esc(s.palabras)}"` : ''} style="${esc(estilo)}">
            <figure class="card-media"><div class="thumb" aria-hidden="true"></div><figcaption>${esc(s.pie_foto)}</figcaption></figure>
            <div class="card-body${conPrecio ? ' has-price' : ''}">
              <div class="badges"><span class="badge badge-type">${esc(s.etiqueta)}</span></div>
${s.cinta ? `              <p class="ribbon">${esc(s.cinta)}</p>\n` : ''}              <h3>${esc(s.titulo)}</h3>
              <p class="sub">${esc(s.subtitulo)}</p>
              <p class="desc">${esc(s.descripcion)}</p>
              <ul class="facts">${datos.map(d => `<li${d.precio ? ' class="price"' : ''}>${esc(d.texto)}</li>`).join('')}</ul>
${s.incluye ? `              <p class="incluye"><strong>Incluye:</strong> ${esc(s.incluye)}</p>` : ''}
${s.beca_titulo || s.beca_texto ? `              <p class="beca"><strong>${esc(s.beca_titulo)}</strong> ${esc(s.beca_texto)}</p>\n` : ''}              <div class="detail">
${espacio}${detalleHtml(s.detalle)}
              </div>
              <div class="card-actions">
${s.matricula ? `                <a target="_blank" rel="noopener" class="btn mat" href="${esc(s.matricula)}" aria-label="Matricular en la tienda de FUNDATEC: ${esc(s.titulo)}">Matricular</a>\n` : ''}                ${accion}
                <a target="_blank" rel="noopener" class="btn cta" href="${esc(wa + '?text=' + encodeURIComponent('Hola, quisiera información sobre: ' + s.nombre_completo))}" data-correo="mailto:${esc(correo)}?subject=${asunto}" aria-label="Consultar por WhatsApp: ${esc(s.titulo)}"><svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>Consultar</a>${s.calendly ? `
                <button type="button" class="como" aria-haspopup="dialog" aria-label="Cómo funciona: ${esc(s.titulo)}">Cómo funciona</button>` : ''}
              </div>
            </div>
          </article>`;
}

/* ---------- Página completa ---------- */
export function renderizar({ plantilla, sitio, secciones, servicios, ligeras = {} }) {
  /* Versión liviana de una foto, si existe (content/ligeras.json); si no, la original */
  const ligera = ruta => cssUrl(ligeras[ruta]) ? ligeras[ruta] : ruta;
  const portadaMovil = ligeras[String(sitio.portada.imagen || '').trim()];
  const visibles = servicios.filter(s => s.visible !== false)
    .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999) || a.id.localeCompare(b.id));
  const correo = sitio.contacto.correo;
  const waEnlace = 'https://wa.me/506' + soloDigitos(sitio.contacto.whatsapp);
  const usadas = (secciones.secciones || []).filter(sec => visibles.some(s => s.area === sec.id));

  /* Datos del Lab para buscadores (schema.org): salen de content/sitio.json */
  const SITIO = 'https://catalogo-tecemprende.vercel.app/';
  const organizacion = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TEC Emprende Lab',
    url: SITIO,
    logo: SITIO + 'assets/logo-tec-emprende-lab.svg',
    email: correo,
    telephone: '+506' + soloDigitos(sitio.contacto.telefono),
    address: { '@type': 'PostalAddress', streetAddress: sitio.contacto.direccion, addressCountry: 'CR' },
    parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Instituto Tecnológico de Costa Rica' },
    sameAs: [sitio.pie.sitio_web, sitio.pie.instagram].filter(Boolean)
  };
  const portada = String(sitio.portada.imagen || '').trim();

  const navidad = sitio.navidad === true;

  const bloques = {
    guirnalda: navidad ? '<div class="guirnalda" aria-hidden="true"></div>' : '',
    nieve: navidad ? '<div class="nieve" aria-hidden="true"></div>' : '',
    datos_estructurados: `<script type="application/ld+json">${JSON.stringify(organizacion).replace(/</g, '\\u003c')}</script>`,
    precarga_portada: !cssUrl(portada) ? '' : !cssUrl(portadaMovil) ? `<link rel="preload" href="${esc(portada)}" as="image">`
      : `<link rel="preload" href="${esc(portadaMovil)}" as="image" media="(max-width: 599px)">\n  <link rel="preload" href="${esc(portada)}" as="image" media="(min-width: 600px)">`,
    flotante_secciones: usadas.map(sec =>
      `      <li><a href="#g-${esc(sec.id)}">${esc(sec.filtro)}</a></li>`).join('\n'),
    filtros: usadas.map(sec =>
      `        <button type="button" class="pill" data-filter="${esc(sec.id)}" aria-pressed="false">${esc(sec.filtro)}</button>`).join('\n'),
    secciones: usadas.map(sec => `        <section class="svc ${AREAS_CLASE[sec.id] || 'svc-' + esc(sec.id)}" id="g-${esc(sec.id)}" aria-labelledby="t-g-${esc(sec.id)}">
          <div class="svc-head">
            <h2 id="t-g-${esc(sec.id)}">${esc(sec.titulo)}</h2>
            <p>${esc(sec.texto)}</p>
          </div>
          <div class="grid">

${visibles.filter(s => s.area === sec.id).map(s => tarjetaHtml(s, sec, correo, ligera, waEnlace)).join('\n\n')}

          </div>
        </section>`).join('\n\n'),
    fotos: (sitio.galeria.fotos || []).filter(f => cssUrl(f.imagen)).map(f =>
      `          <li class="m-item"><a class="m-foto" data-visor="galeria" href="${esc(f.imagen)}"><img src="${esc(ligera(f.imagen))}" alt="${esc(f.descripcion)}" loading="lazy" decoding="async"></a></li>`
    ).join('\n'),
    indice: visibles.map(s => `            <li><a href="#${esc(s.id)}">${esc(s.nombre_completo)}</a></li>`).join('\n'),
    catalogo_texto: parrafos(sitio.catalogo.texto, '        '),
    portada_estilo: esc(sitio.portada.imagen ? '--img-hero: ' + cssUrl(sitio.portada.imagen) + (cssUrl(portadaMovil) ? '; --img-hero-movil: ' + cssUrl(portadaMovil) : '') : ''),
    contacto_estilo: esc(sitio.contacto.imagen ? '--img-contacto: ' + cssUrl(sitio.contacto.imagen) : '')
  };
  const datos = {
    ...sitio,
    tel_enlace: '+506' + soloDigitos(sitio.contacto.telefono),
    wa_enlace: waEnlace
  };

  return plantilla
    .replace(/\{\{\{\s*([\w]+)\s*\}\}\}/g, (_, k) => {
      if (!(k in bloques)) throw new Error(`Bloque desconocido en la plantilla: ${k}`);
      return bloques[k];
    })
    .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, ruta) => {
      const v = ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), datos);
      if (v == null) throw new Error(`Dato faltante en la plantilla: ${ruta}`);
      return esc(v);
    });
}
