// Bilingüe EN/ES para chat y panel.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.I18N = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var STRINGS = {
    es: {
      demoBadge: 'Demo con datos ficticios',
      specialist: 'Especialista de Entrega',
      tagline: 'Recibe al cliente que ya compró y lo pone en marcha: onboarding, hitos, QA, cierre y testimonio.',
      chatTitle: 'Chat de entrega',
      chatPlaceholder: 'Escribe… ej.: «Acabo de comprar el paquete»',
      send: 'Enviar',
      checklist: 'Checklist de entrega',
      panel: 'Panel del operador',
      inProgress: 'Entregas en curso',
      pendingMilestones: 'Hitos pendientes',
      qaPending: 'QA pendiente',
      closures: 'Cierres',
      testimonials: 'Testimonios registrados',
      complete: 'Marcar completado',
      approveQa: 'Aprobar QA',
      next: 'Siguiente hito',
      progress: 'Avance',
      priceNote: 'Precio del Especialista de Entrega: a confirmar por David. Paquetes de la demo: demo price.',
      whatsappDemo: 'WhatsApp simulado (demo): no se envía nada real.',
      switchBusiness: 'Cambiar de negocio (mismo agente, otro catálogo)',
      startDelivery: 'Iniciar mi entrega',
      yourName: 'Tu nombre', yourGoal: 'Tu objetivo', availability: 'Disponibilidad', channel: 'Canal preferido'
    },
    en: {
      demoBadge: 'Demo with fictional data',
      specialist: 'Delivery Specialist',
      tagline: 'Receives the customer who already bought and gets them started: onboarding, milestones, QA, closure and testimonial.',
      chatTitle: 'Delivery chat',
      chatPlaceholder: 'Type… e.g. "I just bought the package"',
      send: 'Send',
      checklist: 'Delivery checklist',
      panel: 'Operator panel',
      inProgress: 'Deliveries in progress',
      pendingMilestones: 'Pending milestones',
      qaPending: 'QA pending',
      closures: 'Closures',
      testimonials: 'Recorded testimonials',
      complete: 'Mark completed',
      approveQa: 'Approve QA',
      next: 'Next milestone',
      progress: 'Progress',
      priceNote: 'Delivery Specialist price: to be confirmed by David. Demo packages: demo price.',
      whatsappDemo: 'Simulated WhatsApp (demo): nothing real is sent.',
      switchBusiness: 'Switch business (same agent, another catalog)',
      startDelivery: 'Start my delivery',
      yourName: 'Your name', yourGoal: 'Your goal', availability: 'Availability', channel: 'Preferred channel'
    }
  };
  function t(key, lang) {
    var dict = STRINGS[lang] || STRINGS.es;
    return dict[key] || STRINGS.es[key] || key;
  }
  return { STRINGS: STRINGS, t: t, langs: ['es', 'en'] };
});
