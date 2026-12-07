// Catálogo como dato puro: negocio principal ficticio (demo).
// Cambiar de negocio = cambiar este archivo; el agente no cambia.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CATALOG_ACADEMIA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    id: 'academia-focus-english',
    fictional: true,
    name: 'Academia Focus English',
    city: 'Miami',
    sector: { es: 'academia de idiomas', en: 'language academy' },
    package: {
      id: 'ingles-12-semanas',
      name: { es: 'Paquete de inglés de 12 semanas', en: '12-week English package' },
      units: 12,
      unitLabel: { es: 'semanas', en: 'weeks' },
      priceLabel: 'demo price'
    },
    channels: ['chat', 'email', 'whatsapp-demo'],
    milestones: [
      { id: 'onboarding', offsetDays: 0, owner: 'entrega',
        title: { es: 'Onboarding y ficha del estudiante', en: 'Onboarding and student record' },
        qa: [
          { es: 'Objetivo del estudiante registrado', en: 'Student goal recorded' },
          { es: 'Disponibilidad y canal preferido confirmados', en: 'Availability and preferred channel confirmed' }
        ] },
      { id: 'nivel', offsetDays: 2, owner: 'academia',
        title: { es: 'Prueba de nivel y plan de estudio', en: 'Placement test and study plan' },
        qa: [
          { es: 'Nivel asignado con evidencia de la prueba', en: 'Level assigned with test evidence' },
          { es: 'Plan de 12 semanas entregado al estudiante', en: '12-week plan delivered to the student' }
        ] },
      { id: 'materiales', offsetDays: 4, owner: 'entrega',
        title: { es: 'Materiales y acceso a la plataforma', en: 'Materials and platform access' },
        qa: [
          { es: 'Acceso probado con el estudiante', en: 'Access tested with the student' },
          { es: 'Materiales de la primera unidad entregados', en: 'First-unit materials delivered' }
        ] },
      { id: 'primera-clase', offsetDays: 7, owner: 'academia',
        title: { es: 'Primera clase en vivo', en: 'First live class' },
        qa: [
          { es: 'Asistencia confirmada', en: 'Attendance confirmed' },
          { es: 'Tarea de la primera semana asignada', en: 'First-week homework assigned' }
        ] },
      { id: 'revision-mitad', offsetDays: 42, owner: 'entrega',
        title: { es: 'Revisión de mitad de paquete (semana 6)', en: 'Mid-package review (week 6)' },
        qa: [
          { es: 'Avance medido contra el objetivo', en: 'Progress measured against the goal' },
          { es: 'Ajustes del plan acordados', en: 'Plan adjustments agreed' }
        ] },
      { id: 'cierre', offsetDays: 84, owner: 'entrega',
        title: { es: 'Evaluación final y cierre del paquete', en: 'Final assessment and package closure' },
        qa: [
          { es: 'Evaluación final registrada', en: 'Final assessment recorded' },
          { es: 'Resumen de lo entregado enviado', en: 'Delivery summary sent' }
        ] }
    ]
  };
});
