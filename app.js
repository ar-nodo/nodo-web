/* nodo — interacciones (sin dependencias) */
(function () {
  'use strict';

  /* ===== PLAN WEB — completar con los datos reales =====
     precioMes: número en pesos por mes (ej. 25000)
     mesesInicio: meses que se pagan por adelantado al contratar (Rayyan usa 3)
     linkPago: link de Mercado Pago para el primer pago (meses por adelantado)
     linkSuscripcion: link del plan de suscripción de Mercado Pago (cobro mensual desde el mes siguiente) */
  var PLAN = { precioMes: null, mesesInicio: 3, linkPago: null, linkSuscripcion: null };
  var WA = '5493512107095';

  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function ars(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }

  /* ----- ventana de servicios (Mac / iPhone) ----- */
  function showPane(id) {
    var mac = $('#mac'); if (!mac) return;
    $$('.mside-i[data-pane]', mac).forEach(function (b) { b.classList.toggle('on', b.dataset.pane === id); });
    $$('.mpane', mac).forEach(function (p) { p.classList.toggle('on', p.id === 'pane-' + id); });
    if (window.matchMedia('(max-width: 820px)').matches) {
      mac.dataset.view = 'detail';
      var top = mac.getBoundingClientRect().top + window.scrollY - 70;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  /* ----- plan web (web.html) ----- */
  function renderPlan() {
    var has = typeof PLAN.precioMes === 'number';
    $$('[data-plan="mes"]').forEach(function (el) { el.textContent = has ? ars(PLAN.precioMes) : '$ —'; });
    $$('[data-plan="inicio"]').forEach(function (el) { el.textContent = has ? ars(PLAN.precioMes * PLAN.mesesInicio) : '$ —'; });
    $$('[data-plan="meses"]').forEach(function (el) { el.textContent = PLAN.mesesInicio; });
    $$('[data-plan="desde"]').forEach(function (el) { el.textContent = PLAN.mesesInicio + 1; });
  }
  function clean(v) { return String(v || '').replace(/[<>]/g, '').trim().slice(0, 300); }
  function submitPlan(e) {
    e.preventDefault();
    var f = e.target, err = $('#pf-err'), d = {};
    ['nombre', 'mail', 'negocio', 'rubro', 'ciudad', 'instagram', 'material', 'cuenta', 'dominio', 'whatsapp', 'wapedidos'].forEach(function (k) { if (f[k]) d[k] = clean(f[k].value); });
    if (!d.nombre || !d.mail || !d.negocio || !d.rubro || !d.ciudad || !d.whatsapp || !d.dominio) { err.textContent = 'Completá los campos obligatorios.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.mail)) { err.textContent = 'Revisá el correo.'; return; }
    if (d.whatsapp.replace(/\D/g, '').length < 8) { err.textContent = 'Revisá tu WhatsApp.'; return; }
    if (!f.tyc.checked) { err.textContent = 'Tenés que aceptar los términos del plan.'; return; }
    err.textContent = '';
    var lines = ['Hola Nodo! Quiero el Plan Web.', '', '— MIS DATOS', 'Nombre: ' + d.nombre, 'Correo: ' + d.mail, '', '— MI NEGOCIO', 'Negocio: ' + d.negocio, 'Rubro: ' + d.rubro, 'Ciudad: ' + d.ciudad];
    if (d.instagram) lines.push('Instagram: ' + d.instagram);
    if (d.material) lines.push('Carta/catálogo/web actual: ' + d.material);
    if (d.cuenta) lines.push('Sobre el negocio: ' + d.cuenta);
    lines.push('Dominio: ' + d.dominio, '', '— CONTACTO', 'WhatsApp: ' + d.whatsapp);
    if (d.wapedidos) lines.push('WhatsApp de pedidos: ' + d.wapedidos);
    lines.push('', 'Acepto los términos del plan y la política de privacidad.');
    var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var box = $('#pf-done'); f.hidden = true; box.hidden = false;
    $('#pf-wa').href = wa;
    var pay = $('#pf-pay');
    if (PLAN.linkPago) { pay.href = PLAN.linkPago; pay.hidden = false; $('#pf-msg').textContent = 'Pagá tus primeros ' + PLAN.mesesInicio + ' meses con Mercado Pago. Usá el correo ' + d.mail + '. Después mandanos tus datos por WhatsApp y agendamos la reunión de inicio.'; }
    else { pay.hidden = true; $('#pf-msg').textContent = 'Mandanos tus datos por WhatsApp y te respondemos con el link de pago de Mercado Pago para tus primeros ' + PLAN.mesesInicio + ' meses.'; }
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function init() {
    renderPlan();
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var b = t.closest('.mside-i[data-pane]'); if (b) { showPane(b.dataset.pane); return; }
      if (t.closest('[data-back]')) { var mac = $('#mac'); if (mac) mac.dataset.view = 'list'; return; }
      var c = t.closest('.copy');
      if (c && navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 1800); });
    });
    var pf = $('#plan-form'); if (pf) pf.addEventListener('submit', submitPlan);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
