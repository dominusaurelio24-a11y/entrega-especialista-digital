// Handlers puros del backend (testeables sin Express).
// Estado simulado en memoria; sin pagos ni envíos reales.
'use strict';
const DELIVERY = require('../public/js/delivery.js');
const AGENT = require('../public/js/agent.js');
const TEMPLATES = require('../public/js/templates.js');
const CATALOGS = [require('../public/js/catalog.js'), require('../public/js/catalog-clinica.js')];

function createStore() { return { deliveries: [] }; }

function catalogById(id) {
  return CATALOGS.find((c) => c.id === id) || CATALOGS[0];
}
function findDelivery(store, id) {
  return store.deliveries.find((d) => d.id === id) || null;
}
function ok(body, status) { return { status: status || 200, body }; }
function fail(status, error, extra) {
  return { status, body: Object.assign({ error }, extra || {}) };
}

function health(env) {
  const e = env || process.env;
  return ok({ ok: true, service: 'entrega-especialista-digital', gemini: Boolean(e.GEMINI_API_KEY && e.GEMINI_MODEL), simulated: true });
}

function listCatalogs() { return ok({ catalogs: CATALOGS }); }
function listTemplates() { return ok({ templates: TEMPLATES.TEMPLATES }); }
function listDeliveries(store) {
  return ok({ deliveries: store.deliveries, stats: DELIVERY.operatorStats(store.deliveries) });
}

function createDelivery(store, body) {
  body = body || {};
  const catalog = catalogById(body.businessId);
  try {
    const delivery = DELIVERY.createDelivery(catalog, body.client || body, body.startDate || '2026-12-06');
    store.deliveries.push(delivery);
    return ok({ delivery }, 201);
  } catch (err) {
    return fail(400, err.message, { missing: err.missing || [] });
  }
}

function getDelivery(store, id) {
  const d = findDelivery(store, id);
  return d ? ok({ delivery: d }) : fail(404, 'delivery not found');
}

function withDelivery(store, id, fn) {
  const d = findDelivery(store, id);
  if (!d) return fail(404, 'delivery not found');
  try { return ok(fn(d)); } catch (err) { return fail(400, err.message); }
}

function completeMilestone(store, id, body) {
  return withDelivery(store, id, (d) => ({ milestone: DELIVERY.completeMilestone(d, (body || {}).milestoneId, (body || {}).date) }));
}
function approveQa(store, id, body) {
  body = body || {};
  return withDelivery(store, id, (d) => ({ milestone: DELIVERY.approveQa(d, body.milestoneId, body.approvedBy, body.date) }));
}
function closeDelivery(store, id, body) {
  body = body || {};
  return withDelivery(store, id, (d) => ({ delivery: DELIVERY.closeDelivery(d, body.date, body.lang) }));
}
function recordTestimonial(store, id, body) {
  body = body || {};
  return withDelivery(store, id, (d) => ({ testimonial: DELIVERY.recordTestimonial(d, body.rating, body.text) }));
}

// Chat por reglas (respaldo). server.js intenta Gemini real primero si
// hay GEMINI_API_KEY + GEMINI_MODEL en el entorno; nunca en el repo.
function chat(store, body) {
  body = body || {};
  if (!body.message || typeof body.message !== 'string') return fail(400, 'message required');
  const catalog = catalogById(body.businessId);
  const delivery = body.deliveryId ? findDelivery(store, body.deliveryId) : null;
  const result = AGENT.respond(body.message, { catalog, delivery, lang: body.lang });
  return ok(result);
}

function geminiPrompt(catalog, delivery, lang) {
  const next = delivery ? DELIVERY.nextMilestone(delivery) : null;
  return [
    'Eres el Especialista de Entrega (demo) de ' + catalog.name + ', negocio ficticio en ' + catalog.city + '.',
    'Recibes al cliente que ya compró y lo pones en marcha: onboarding, hitos, QA, cierre, testimonio.',
    'Responde en ' + (lang === 'en' ? 'English' : 'español') + ', breve y claro.',
    'Nunca inventes precios, enlaces ni testimonios. El paquete es "demo price"; el precio del especialista está a confirmar por David.',
    'WhatsApp es simulado (demo); no prometas envíos reales ni pagos.',
    delivery ? 'Entrega en curso: avance ' + DELIVERY.progressPercent(delivery) + '%, siguiente hito: ' + (next ? next.id + ' el ' + next.date : 'ninguno') + '.' : 'Aún no hay entrega creada: pide nombre, objetivo, disponibilidad y canal preferido.'
  ].join('\n');
}

module.exports = {
  createStore, catalogById, health, listCatalogs, listTemplates,
  listDeliveries, createDelivery, getDelivery, completeMilestone,
  approveQa, closeDelivery, recordTestimonial, chat, geminiPrompt, CATALOGS
};
