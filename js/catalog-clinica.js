// Segundo negocio ficticio: mismo agente, otro catálogo (dato puro).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CATALOG_CLINICA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'clinica-bella-piel',
    fictional: true,
    name: 'Clínica Estética Bella Piel',
    city: 'Miami',
    sector: { es: 'clínica estética', en: 'aesthetic clinic' },
    package: {
      id: 'tratamiento-5-sesiones',
      name: { es: 'Paquete de tratamiento de 5 sesiones', en: '5-session treatment package' },
      units: 5,
      unitLabel: { es: 'sesiones', en: 'sessions' },
      priceLabel: 'demo price'
    },
    channels: ['chat', 'email', 'whatsapp-demo'],
    milestones: [
      { id: 'onboarding', offsetDays: 0, owner: 'entrega',
        title: { es: 'Onboarding y ficha de la clienta', en: 'Onboarding and client record' },
        qa: [
          { es: 'Objetivo y antecedentes registrados', en: 'Goal and background recorded' },
          { es: 'Disponibilidad y canal preferido confirmados', en: 'Availability and preferred channel confirmed' }
        ] },
      { id: 'evaluacion', offsetDays: 3, owner: 'clinica',
        title: { es: 'Evaluación inicial y plan de sesiones', en: 'Initial assessment and session plan' },
        qa: [
          { es: 'Plan de 5 sesiones entregado', en: '5-session plan delivered' },
          { es: 'Cuidados previos explicados', en: 'Pre-care explained' }
        ] },
      { id: 'sesion-1', offsetDays: 7, owner: 'clinica',
        title: { es: 'Sesión 1 de 5', en: 'Session 1 of 5' },
        qa: [
          { es: 'Sesión registrada en la ficha', en: 'Session recorded in the file' },
          { es: 'Cuidados posteriores entregados', en: 'After-care delivered' }
        ] },
      { id: 'sesiones-2-4', offsetDays: 28, owner: 'clinica',
        title: { es: 'Sesiones 2 a 4 de 5', en: 'Sessions 2 to 4 of 5' },
        qa: [
          { es: 'Avance revisado contra el objetivo', en: 'Progress reviewed against the goal' },
          { es: 'Citas restantes confirmadas', en: 'Remaining appointments confirmed' }
        ] },
      { id: 'sesion-5-cierre', offsetDays: 42, owner: 'entrega',
        title: { es: 'Sesión 5 y cierre del paquete', en: 'Session 5 and package closure' },
        qa: [
          { es: 'Resultado final registrado', en: 'Final result recorded' },
          { es: 'Resumen de lo entregado enviado', en: 'Delivery summary sent' }
        ] }
    ]
  };
});
