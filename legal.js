/* ==========================================================================
   TIENDA FIT — DATOS DE LOS DOCUMENTOS LEGALES
   --------------------------------------------------------------------------
   Edita SOLO este bloque. Los valores se reflejan automáticamente en:
   Aviso de Privacidad, Términos y Condiciones, Aviso Legal, Política de
   Cookies y Política de Envíos y Devoluciones.

   Mientras un valor siga entre corchetes [ ] se verá resaltado en amarillo.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    titular:    '[NOMBRE COMPLETO DEL TITULAR O RAZÓN SOCIAL]',
    rfc:        '[RFC DEL TITULAR]',
    domicilio:  '[CALLE, NÚMERO, COLONIA, C.P. — TIJUANA, BAJA CALIFORNIA, MÉXICO]',
    correo:     '[CORREO ELECTRÓNICO DE CONTACTO]',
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
