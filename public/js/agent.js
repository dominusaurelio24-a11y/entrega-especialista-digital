// Agente de entrega por reglas (respaldo). Con backend + Gemini real,
// el servidor responde con IA en vivo; sin backend, este agente responde.
// Nunca inventa precios: paquete «demo price», especialista «a confirmar».
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./delivery.js'), require('./templates.js'));
  } else {
    root.AGENT = factory(root.DELIVERY, root.TEMPLATES);
  }
})(typeof self !== 'undefined' ? self : this, function (DELIVERY, TEMPLATES) {
  'use strict';

  function normalize(text) {
    return String(text || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function detectLang(text) {
    var t = ' ' + normalize(text) + ' ';
    var en = [' the ', ' i ', ' bought ', ' package ', ' what ', ' next ', ' price ', ' hello ', ' thanks ', ' review '];
    var es = [' el ', ' la ', ' compre ', ' paquete ', ' que ', ' sigue ', ' precio ', ' hola ', ' gracias ', ' resena '];
    var enScore = en.filter(function (w) { return t.indexOf(w) !== -1; }).length;
    var esScore = es.filter(function (w) { return t.indexOf(w) !== -1; }).length;
    return enScore > esScore ? 'en' : 'es';
  }

  var INTENTS = [
    ['testimonial', ['testimonio', 'resena', 'review', 'testimonial', 'opinion']],
    ['close', ['cierre', 'cerrar', 'closure', 'close', 'resumen final', 'final summary']],
    ['status', ['estado', 'status', 'que sigue', 'whats next', 'what is next', 'siguiente', 'next step', 'hitos', 'milestones', 'checklist', 'avance', 'progress']],
    ['qa', ['calidad', 'qa', 'revision', 'quality', 'revisar', 'check']],
    ['complete', ['completado', 'complete', 'termine', 'finished', 'hecho', 'done', 'marcar']],
    ['price', ['precio', 'price', 'cuesta', 'cost', 'cuanto']],
    ['bought', ['compre', 'comprar', 'comprado', 'bought', 'purchased', 'ya pague', 'already paid', 'onboarding', 'empezar', 'get started', 'start']],
    ['thanks', ['gracias', 'thanks', 'thank you']],
    ['greeting', ['hola', 'hello', 'hi', 'buenas']]
  ];

  function detectIntent(text) {
    var t = normalize(text);
    for (var i = 0; i < INTENTS.length; i++) {
      var words = INTENTS[i][1];
      for (var j = 0; j < words.length; j++) {
        if (t.indexOf(words[j]) !== -1) return INTENTS[i][0];
      }
    }
    return 'unknown';
  }

  function milestoneLine(m, lang) {
    if (!m) return lang === 'en' ? 'No pending milestones.' : 'Sin hitos pendientes.';
    var title = m.title[lang] || m.title.es;
    return lang === 'en'
      ? title + ' — ' + m.date + ' (owner: ' + m.owner + ', status: ' + m.status + ')'
      : title + ' — ' + m.date + ' (responsable: ' + m.owner + ', estado: ' + m.status + ')';
  }

  // ctx: { catalog, delivery|null, lang }
  function respond(text, ctx) {
    ctx = ctx || {};
    var lang = ctx.lang || detectLang(text);
    var intent = detectIntent(text);
    var catalog = ctx.catalog;
    var delivery = ctx.delivery || null;
    var pkg = catalog ? (catalog.package.name[lang] || catalog.package.name.es) : '';
    var biz = catalog ? catalog.name : '';

    function say(es, en) { return { intent: intent, lang: lang, reply: lang === 'en' ? en : es, source: 'rules' }; }

    switch (intent) {
      case 'greeting':
        return say('Hola, soy el Especialista de Entrega de ' + biz + ' (demo). Si ya compraste tu paquete, dime «acabo de comprar» y empezamos tu onboarding.',
          'Hi, I am the Delivery Specialist for ' + biz + ' (demo). If you already bought your package, say "I just bought it" and we start your onboarding.');
      case 'bought':
        if (delivery) {
          return say('Tu entrega ya está en curso. Siguiente hito: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang),
            'Your delivery is already underway. Next milestone: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang));
        }
        return say('Perfecto, pongamos en marcha tu ' + pkg + ' en ' + biz + '. Para tu ficha necesito: tu nombre, tu objetivo, tu disponibilidad y tu canal preferido (chat, email o WhatsApp simulado demo).',
          'Great, let us get your ' + pkg + ' at ' + biz + ' started. For your record I need: your name, your goal, your availability and your preferred channel (chat, email or simulated WhatsApp demo).');
      case 'status':
        if (!delivery) return say('Aún no hay una entrega creada en esta demo. Di «acabo de comprar» y hacemos el onboarding.',
          'No delivery has been created in this demo yet. Say "I just bought it" and we do the onboarding.');
        return say('Avance: ' + DELIVERY.progressPercent(delivery) + '%. Siguiente hito: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang),
          'Progress: ' + DELIVERY.progressPercent(delivery) + '%. Next milestone: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang));
      case 'complete':
        if (!delivery) return say('Primero crea tu entrega con el onboarding; luego marcas hitos como completados.',
          'First create your delivery with onboarding; then you mark milestones as completed.');
        return say('Marca el hito como completado en el checklist y luego pasa el control de calidad (QA) antes de darlo por entregado. Siguiente: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang),
          'Mark the milestone as completed in the checklist, then it goes through quality check (QA) before it counts as delivered. Next: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang));
      case 'qa':
        if (!delivery) return say('El QA revisa cada hito antes de darlo por entregado: qué se revisa y quién aprueba queda en el checklist.',
          'QA reviews each milestone before it counts as delivered: what is checked and who approves is in the checklist.');
        var next = DELIVERY.nextMilestone(delivery);
        var qaList = next ? next.qa.map(function (q) { return '• ' + (q.label[lang] || q.label.es); }).join('\n') : '';
        return say('QA del siguiente hito (' + milestoneLine(next, lang) + '):\n' + qaList,
          'QA for the next milestone (' + milestoneLine(next, lang) + '):\n' + qaList);
      case 'close':
        if (!delivery) return say('El cierre llega cuando todos los hitos están completados y con QA aprobado; ahí te entrego el resumen completo.',
          'Closure comes when every milestone is completed and QA-approved; then I give you the full summary.');
        if (delivery.status === 'closed') return say('Tu entrega ya está cerrada. Resumen: ' + delivery.closureSummary,
          'Your delivery is already closed. Summary: ' + delivery.closureSummary);
        return say('Todavía no se puede cerrar: avance ' + DELIVERY.progressPercent(delivery) + '%. Siguiente hito: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang),
          'It cannot close yet: progress ' + DELIVERY.progressPercent(delivery) + '%. Next milestone: ' + milestoneLine(DELIVERY.nextMilestone(delivery), lang));
      case 'testimonial':
        if (delivery && delivery.status === 'closed') {
          return say(TEMPLATES.renderTemplate('testimonio', lang, { name: delivery.client.name, business: biz }),
            TEMPLATES.renderTemplate('testimonio', lang, { name: delivery.client.name, business: biz }));
        }
        return say('El testimonio se pide al cerrar la entrega completa; lo registramos tal cual lo escribas, sin inventarlo.',
          'The testimonial is requested once the delivery is fully closed; we record it exactly as you write it, never inventing it.');
      case 'price':
        return say('En esta demo el paquete lleva «demo price» (precio de demostración, no real). El precio del Especialista de Entrega está a confirmar por David; no te invento una cifra.',
          'In this demo the package shows "demo price" (a demonstration price, not a real one). The Delivery Specialist price is to be confirmed by David; I will not invent a figure.');
      case 'thanks':
        return say('Con gusto. Tu entrega sigue en el checklist; pregúntame «qué sigue» cuando quieras.',
          'You are welcome. Your delivery stays in the checklist; ask me "what is next" anytime.');
      default:
        return say('Puedo ayudarte con: onboarding («acabo de comprar»), estado («qué sigue»), QA, cierre y testimonio. Esto es una demo con datos ficticios de ' + biz + '.',
          'I can help with: onboarding ("I just bought it"), status ("what is next"), QA, closure and testimonial. This is a demo with fictional data for ' + biz + '.');
    }
  }

  return { normalize: normalize, detectLang: detectLang, detectIntent: detectIntent, respond: respond, milestoneLine: milestoneLine };
});
