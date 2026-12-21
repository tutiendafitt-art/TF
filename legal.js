/* ==========================================================================
   TIENDA FIT — DATOS DE CONTACTO DE LOS DOCUMENTOS LEGALES
   --------------------------------------------------------------------------
   Los datos de abajo se reflejan automáticamente en los cinco documentos
   legales. No se publica ningún nombre personal ni RFC.

   domicilio: si tienes una dirección de NEGOCIO (no tu casa), puedes
   ponerla aquí. Si no, se muestra solo la ciudad.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    domicilio:  'Tijuana, Baja California, México',
    correo:     'tu.tiendafitt@gmail.com',
    telefono:   '663 402 2969',
    whatsapp:   '526634022969',
    fecha:      '17 de diciembre de 2026'
  };

  /* ----------------------- no es necesario editar abajo ------------------- */
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function fill() {
    var host = window.location.hostname || '[DOMINIO DEL SITIO]';

    document.querySelectorAll('[data-legal]').forEach(function (el) {
      var key = el.getAttribute('data-legal');
      var value = key === 'sitio' ? host : CONFIG[key];
      if (typeof value !== 'string' || !value) return;
      el.textContent = value;
      if (value.indexOf('[') !== -1) el.classList.add('pending');
    });

    document.querySelectorAll('[data-legal-link]').forEach(function (a) {
      var key = a.getAttribute('data-legal-link');
      if (key === 'correo') {
        if (isEmail(CONFIG.correo)) a.setAttribute('href', 'mailto:' + CONFIG.correo);
        else a.removeAttribute('href');
      } else if (key === 'whatsapp') {
        var digits = String(CONFIG.whatsapp || '').replace(/\D/g, '');
        if (digits) a.setAttribute('href', 'https://wa.me/' + digits);
      } else if (key === 'sitio') {
        a.setAttribute('href', window.location.origin + '/');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill);
  else fill();
})();
