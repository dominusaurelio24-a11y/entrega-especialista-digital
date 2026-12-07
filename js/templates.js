// 5 plantillas EN/ES: onboarding, recordatorio, QA, cierre, testimonio.
// Canal WhatsApp solo simulado y etiquetado «demo»; nunca envío real.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TEMPLATES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var TEMPLATES = [
    { id: 'onboarding', channel: 'whatsapp-demo',
      title: { es: 'Onboarding', en: 'Onboarding' },
      body: {
        es: 'Hola {{name}}, bienvenido/a a {{business}}. Tu {{package}} ya está en marcha. Primer paso: {{milestone}} ({{date}}). Cuéntanos tu objetivo y tu disponibilidad para completar tu ficha.',
        en: 'Hi {{name}}, welcome to {{business}}. Your {{package}} is now underway. First step: {{milestone}} ({{date}}). Tell us your goal and availability so we can complete your record.'
      } },
    { id: 'recordatorio', channel: 'whatsapp-demo',
      title: { es: 'Recordatorio de hito', en: 'Milestone reminder' },
      body: {
        es: 'Hola {{name}}, recordatorio de {{business}}: sigue {{milestone}} el {{date}}. Si necesitas cambiarlo, respóndenos por este canal (demo).',
        en: 'Hi {{name}}, reminder from {{business}}: next is {{milestone}} on {{date}}. If you need to change it, reply on this channel (demo).'
      } },
    { id: 'qa', channel: 'email',
      title: { es: 'Control de calidad', en: 'Quality check' },
      body: {
        es: 'Hola {{name}}, en {{business}} revisamos {{milestone}} antes de darlo por entregado. ¿Todo quedó como esperabas? Confírmanos o dinos qué ajustar.',
        en: 'Hi {{name}}, at {{business}} we review {{milestone}} before marking it delivered. Did everything meet your expectations? Please confirm or tell us what to adjust.'
      } },
    { id: 'cierre', channel: 'email',
      title: { es: 'Cierre de entrega', en: 'Delivery closure' },
      body: {
        es: 'Hola {{name}}, tu {{package}} en {{business}} quedó entregado completo: {{summary}}. Gracias por confiar en nosotros.',
        en: 'Hi {{name}}, your {{package}} at {{business}} is fully delivered: {{summary}}. Thank you for trusting us.'
      } },
    { id: 'testimonio', channel: 'whatsapp-demo',
      title: { es: 'Petición de testimonio', en: 'Testimonial request' },
      body: {
        es: 'Hola {{name}}, ¿cómo fue tu experiencia con {{business}}? Si quieres, déjanos una reseña breve y una puntuación de 1 a 5; la registramos tal cual la escribas.',
        en: 'Hi {{name}}, how was your experience with {{business}}? If you like, leave a short review and a rating from 1 to 5; we record it exactly as you write it.'
      } }
  ];

  function getTemplate(id) {
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i];
    return null;
  }

  function renderTemplate(id, lang, vars) {
    var tpl = getTemplate(id);
    if (!tpl) throw new Error('unknown template: ' + id);
    var text = tpl.body[lang] || tpl.body.es;
    vars = vars || {};
    return text.replace(/\{\{(\w+)\}\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : m;
    });
  }

  return { TEMPLATES: TEMPLATES, getTemplate: getTemplate, renderTemplate: renderTemplate };
});
