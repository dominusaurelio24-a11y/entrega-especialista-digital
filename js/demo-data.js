// Datos demo ficticios para el panel. Sin testimonios inventados:
// los testimonios solo existen si un usuario los registra tras el cierre.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./delivery.js'), require('./catalog.js'), require('./catalog-clinica.js'));
  } else {
    root.DEMO_DATA = factory(root.DELIVERY, root.CATALOG_ACADEMIA, root.CATALOG_CLINICA);
  }
})(typeof self !== 'undefined' ? self : this, function (DELIVERY, ACADEMIA, CLINICA) {
  function buildDemoDeliveries() {
    var a = DELIVERY.createDelivery(ACADEMIA,
      { name: 'Cliente Demo 1', goal: 'Inglés para el trabajo (demo)', availability: 'Tardes (demo)', channel: 'chat' },
      '2026-12-01');
    DELIVERY.completeMilestone(a, 'onboarding', '2026-12-01');
    DELIVERY.approveQa(a, 'onboarding', 'operadora-demo', '2026-12-01');
    DELIVERY.completeMilestone(a, 'nivel', '2026-12-03');

    var b = DELIVERY.createDelivery(CLINICA,
      { name: 'Clienta Demo 2', goal: 'Tratamiento completo (demo)', availability: 'Mañanas (demo)', channel: 'email' },
      '2026-12-02');

    var c = DELIVERY.createDelivery(ACADEMIA,
      { name: 'Cliente Demo 3', goal: 'Inglés para viajar (demo)', availability: 'Fines de semana (demo)', channel: 'whatsapp-demo' },
      '2026-10-01');
    c.checklist.forEach(function (m) {
      DELIVERY.completeMilestone(c, m.id, m.date);
      DELIVERY.approveQa(c, m.id, 'operadora-demo', m.date);
    });
    DELIVERY.closeDelivery(c, '2026-12-05', 'es');
    // Sin testimonio: se registra solo si la persona lo escribe.

    return [a, b, c];
  }
  return { buildDemoDeliveries: buildDemoDeliveries };
});
