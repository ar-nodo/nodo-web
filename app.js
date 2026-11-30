/* nodo — interacciones (sin dependencias) */
(function () {
  'use strict';

  /* ===== PLAN WEB — completar con los datos reales =====
     precioMes: número en pesos por mes (ej. 25000) — solo para mostrar en la página
     mesesInicio: meses que se pagan por adelantado al contratar
     whopPlanId: ID del plan en Whop (ej. "plan_AbC123") — activa el pago incrustado */
  var PLAN = { precioMes: 29.99, mesesInicio: 3, whopPlanId: 'plan_FFIAYpJzwgm8Z' };
  var WA = '5493512107095';

  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function ars(n) { return 'US$ ' + (Math.round(n * 100) / 100).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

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
  function leadMsg(d) {
    var l = ['Hola Nodo! Quiero el Plan Web.', '', '— MIS DATOS', 'Nombre: ' + d.nombre, 'Correo: ' + d.mail, '', '— MI NEGOCIO', 'Negocio: ' + d.negocio, 'Rubro: ' + d.rubro, 'Ciudad: ' + d.ciudad];
    if (d.instagram) l.push('Instagram: ' + d.instagram);
    if (d.material) l.push('Carta/catálogo/web actual: ' + d.material);
    if (d.cuenta) l.push('Sobre el negocio: ' + d.cuenta);
    l.push('Dominio: ' + d.dominio, '', '— CONTACTO', 'WhatsApp: ' + d.whatsapp);
    if (d.wapedidos) l.push('WhatsApp de pedidos: ' + d.wapedidos);
    l.push('', 'Acepté los términos del plan y la política de privacidad.');
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n'));
  }
  function loadWhop() {
    if (document.querySelector('script[src*="js.whop.com"]')) return;
    var sc = document.createElement('script'); sc.async = true; sc.src = 'https://js.whop.com/static/checkout/loader.js'; document.head.appendChild(sc);
  }
  function submitPlan(e) {
    e.preventDefault();
    var f = e.target, err = $('#pf-err'), d = {};
    ['nombre', 'mail', 'negocio', 'rubro', 'ciudad', 'instagram', 'material', 'cuenta', 'dominio', 'whatsapp', 'wapedidos'].forEach(function (k) { if (f[k]) d[k] = clean(f[k].value); });
    if (!d.nombre || !d.mail || !d.negocio || !d.rubro || !d.ciudad || !d.whatsapp) { err.textContent = 'Completá los campos obligatorios.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.mail)) { err.textContent = 'Revisá el correo.'; return; }
    if (d.whatsapp.replace(/\D/g, '').length < 8) { err.textContent = 'Revisá tu WhatsApp.'; return; }
    if (!f.tyc.checked) { err.textContent = 'Tenés que aceptar los términos del plan.'; return; }
    err.textContent = '';
    var wa = leadMsg(d);
    try { sessionStorage.setItem('nodo-lead', wa); } catch (x) {}
    f.hidden = true;
    var step = $('#pf-pay-step'); step.hidden = false;
    $('#pf-email').textContent = d.mail;
    var box = $('#whop-box'); box.innerHTML = '';
    if (PLAN.whopPlanId) {
      $('#pf-nopay').hidden = true;
      var el = document.createElement('div');
      el.setAttribute('data-whop-checkout-plan-id', PLAN.whopPlanId);
      el.setAttribute('data-whop-checkout-theme', 'light');
      el.setAttribute('data-whop-checkout-prefill-email', d.mail);
      el.setAttribute('data-whop-checkout-prefill-name', d.nombre);
      el.setAttribute('data-whop-checkout-return-url', location.origin + location.pathname + '?pago=ok#pedir');
      box.appendChild(el); loadWhop();
    } else {
      $('#pf-nopay').hidden = false; $('#pf-wa').href = wa;
    }
    $('#pedir').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function paidReturn() {
    if (!/[?&]pago=ok/.test(location.search)) return;
    var f = $('#plan-form'); if (!f) return;
    var wa = null; try { wa = sessionStorage.getItem('nodo-lead'); } catch (x) {}
    f.hidden = true; var step = $('#pf-pay-step'); step.hidden = false;
    step.innerHTML = '<div class="nopay"><b>¡Pago recibido! 🎉</b><p>Gracias. Mandanos tus datos por WhatsApp y agendamos la reunión de inicio.</p>' + (wa ? '<a class="co-btn" href="' + wa.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener noreferrer">Enviar mis datos por WhatsApp ↗</a>' : '<a class="co-btn" href="https://wa.me/' + WA + '" target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp ↗</a>') + '</div>';
  }

  function init() {
    renderPlan();
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var b = t.closest('.mside-i[data-pane]'); if (b) { showPane(b.dataset.pane); return; }
      if (t.closest('[data-edit]')) { var pf2 = $('#plan-form'); pf2.hidden = false; $('#pf-pay-step').hidden = true; $('#whop-box').innerHTML = ''; return; }
      if (t.closest('[data-back]')) { var mac = $('#mac'); if (mac) mac.dataset.view = 'list'; return; }
      var c = t.closest('.copy');
      if (c && navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 1800); });
    });
    var pf = $('#plan-form'); if (pf) pf.addEventListener('submit', submitPlan);
    paidReturn();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
