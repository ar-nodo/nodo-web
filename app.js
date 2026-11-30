/* nodo — interacciones de la web (sin dependencias) */
(function () {
  'use strict';

  /* ===== CONFIGURACIÓN DEL PLAN — completar con los datos reales =====
     precioARS: número en pesos (ej. 25000) · precioUSD: número en dólares (opcional, solo referencia)
     mpLink: link del plan de suscripción de Mercado Pago (https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=...)
     incluye: lista de lo que incluye el plan · nota: texto chico debajo (mínimo de meses, dominio aparte, etc.) */
  var PLAN = {
    precioARS: null,
    precioUSD: null,
    mpLink: null,
    incluye: [],
    nota: ''
  };
  var WA = '5493512107095';

  function $(q, r) { return (r || document).querySelector(q); }
  function fmt(n, cur) {
    return cur === 'USD'
      ? 'US$ ' + n.toLocaleString('es-AR', { maximumFractionDigits: 2 })
      : '$ ' + n.toLocaleString('es-AR', { maximumFractionDigits: 0 });
  }

  /* ----- plan ----- */
  function renderPlan(cur) {
    var price = $('#pl-price'), per = $('#pl-per'), alt = $('#pl-alt'), inc = $('#pl-inc'), note = $('#pl-note'), sw = $('#pl-cur');
    if (!price) return;
    var hasARS = typeof PLAN.precioARS === 'number', hasUSD = typeof PLAN.precioUSD === 'number';
    if (!hasARS && !hasUSD) {
      price.textContent = 'Precio a confirmar'; price.className = 'tbd'; per.textContent = ''; alt.textContent = '';
    } else {
      cur = cur || (hasARS ? 'ARS' : 'USD');
      price.className = '';
      price.textContent = fmt(cur === 'USD' ? PLAN.precioUSD : PLAN.precioARS, cur);
      per.textContent = '/ mes';
      alt.textContent = '';
      if (cur === 'USD' && hasARS) alt.textContent = 'Se cobra ' + fmt(PLAN.precioARS, 'ARS') + ' por mes con Mercado Pago.';
      if (cur === 'USD' && !hasARS) usdToArs(PLAN.precioUSD, function (ars) { alt.textContent = '≈ ' + fmt(ars, 'ARS') + ' al dólar oficial de hoy.'; });
      sw.hidden = !(hasARS && hasUSD);
      Array.prototype.forEach.call(sw.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.cur === cur)); });
    }
    inc.innerHTML = '';
    var items = PLAN.incluye.length ? PLAN.incluye : ['Lo que incluye el plan — a confirmar'];
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; if (!PLAN.incluye.length) li.className = 'tbd'; inc.appendChild(li); });
    note.textContent = PLAN.nota || '';
  }
  function usdToArs(usd, cb) {
    fetch('https://dolarapi.com/v1/dolares/oficial').then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.venta) cb(Math.round(usd * d.venta)); }).catch(function () {});
  }

  /* ----- checkout ----- */
  var lead = null;
  function openCo() {
    var co = $('#checkout'); if (!co) return;
    co.hidden = false; document.documentElement.style.overflow = 'hidden';
    step(1); setTimeout(function () { var i = $('#co-form input'); if (i) i.focus(); }, 300);
  }
  function closeCo() { var co = $('#checkout'); if (!co) return; co.hidden = true; document.documentElement.style.overflow = ''; }
  function step(n) { Array.prototype.forEach.call(document.querySelectorAll('.co-step'), function (s) { s.hidden = s.dataset.step !== String(n); }); }
  function clean(v) { return String(v || '').replace(/[<>]/g, '').trim().slice(0, 120); }
  function submitCo(e) {
    e.preventDefault();
    var f = e.target, err = $('#co-err');
    var d = { nombre: clean(f.nombre.value), negocio: clean(f.negocio.value), rubro: clean(f.rubro.value), whatsapp: clean(f.whatsapp.value), mail: clean(f.mail.value) };
    if (!d.nombre || !d.negocio || !d.rubro || !d.whatsapp || !d.mail) { err.textContent = 'Completá todos los datos.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.mail)) { err.textContent = 'Revisá el mail.'; return; }
    if (d.whatsapp.replace(/\D/g, '').length < 8) { err.textContent = 'Revisá el número de WhatsApp.'; return; }
    if (!f.tyc.checked) { err.textContent = 'Tenés que aceptar los términos para continuar.'; return; }
    err.textContent = ''; lead = d;
    var msg = 'Hola Nodo! Quiero el Plan Web Básica.\n\nNombre: ' + d.nombre + '\nNegocio: ' + d.negocio + '\nRubro: ' + d.rubro + '\nWhatsApp: ' + d.whatsapp + '\nMail: ' + d.mail + '\n\nAcepté los términos y condiciones.';
    $('#co-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    var pay = $('#co-pay');
    if (PLAN.mpLink) {
      pay.href = PLAN.mpLink; pay.hidden = false; $('#co-mini').hidden = false;
      $('#co-sum').textContent = d.negocio + ' · ' + ($('#pl-price').textContent) + ' por mes. Usá el mail ' + d.mail + ' al pagar.';
    } else {
      pay.hidden = true; $('#co-mini').hidden = true;
      $('#co-sum').textContent = 'El pago online se habilita en breve. Mandanos tus datos por WhatsApp y te pasamos el link de pago.';
    }
    step(2);
  }

  /* ----- header claro/oscuro según la portada ----- */
  function watchHeader() {
    var hdr = document.getElementById('hdr'), top = document.getElementById('top');
    if (!hdr || !top) return false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { hdr.classList.toggle('on-dark', es[0].isIntersecting); }, { rootMargin: '-60px 0px -100% 0px' }).observe(top);
    }
    return true;
  }

  function init() {
    renderPlan();
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : e.target.parentElement;
      if (!t) return;
      if (t.closest('[data-open="checkout"]')) { e.preventDefault(); openCo(); return; }
      if (t.closest('[data-close]')) { closeCo(); return; }
      var c = t.closest('.copy');
      if (c) { navigator.clipboard && navigator.clipboard.writeText(c.dataset.copy).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 1800); }); return; }
      var cb = t.closest('#pl-cur button'); if (cb) renderPlan(cb.dataset.cur);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCo(); });
    var form = $('#co-form'); if (form) form.addEventListener('submit', submitCo);
    var tries = 0; (function w() { if (!watchHeader() && tries++ < 60) setTimeout(w, 100); })();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
