'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('../server/handlers.js');
const MCP = require('../mcp/server.js');
const DEMO = require('../public/js/demo-data.js');
const D = require('../public/js/delivery.js');

const CLIENT = { name: 'Ana Demo', goal: 'Inglés', availability: 'Tardes', channel: 'chat' };

test('health sin clave: gemini false, ok true', () => {
  const r = H.health({});
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.ok, true);
  assert.strictEqual(r.body.gemini, false);
  assert.strictEqual(r.body.simulated, true);
});
test('health con clave y modelo: gemini true (sin exponer la clave)', () => {
  const r = H.health({ GEMINI_API_KEY: 'secreto-de-prueba', GEMINI_MODEL: 'modelo-x' });
  assert.strictEqual(r.body.gemini, true);
  assert.ok(!JSON.stringify(r.body).includes('secreto-de-prueba'));
});
test('catálogos: 2 negocios ficticios', () => {
  const r = H.listCatalogs();
  assert.strictEqual(r.body.catalogs.length, 2);
  assert.ok(r.body.catalogs.every((c) => c.fictional));
});
test('plantillas: 5', () => {
  assert.strictEqual(H.listTemplates().body.templates.length, 5);
});
test('crear entrega por API y listarla', () => {
  const store = H.createStore();
  const r = H.createDelivery(store, { businessId: 'academia-focus-english', client: CLIENT, startDate: '2026-12-06' });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(H.listDeliveries(store).body.deliveries.length, 1);
  assert.strictEqual(H.getDelivery(store, r.body.delivery.id).status, 200);
});
test('crear entrega incompleta: 400 con missing', () => {
  const store = H.createStore();
  const r = H.createDelivery(store, { client: { name: 'Ana' } });
  assert.strictEqual(r.status, 400);
  assert.ok(r.body.missing.includes('goal'));
});
test('entrega no encontrada: 404', () => {
  const store = H.createStore();
  assert.strictEqual(H.getDelivery(store, 'nope').status, 404);
  assert.strictEqual(H.completeMilestone(store, 'nope', {}).status, 404);
});
test('flujo API completo hasta testimonio', () => {
  const store = H.createStore();
  const { delivery } = H.createDelivery(store, { businessId: 'clinica-bella-piel', client: CLIENT, startDate: '2026-12-06' }).body;
  for (const m of delivery.checklist) {
    assert.strictEqual(H.completeMilestone(store, delivery.id, { milestoneId: m.id }).status, 200);
    assert.strictEqual(H.approveQa(store, delivery.id, { milestoneId: m.id, approvedBy: 'op' }).status, 200);
  }
  assert.strictEqual(H.closeDelivery(store, delivery.id, { date: '2027-01-20' }).status, 200);
  const t = H.recordTestimonial(store, delivery.id, { rating: 4, text: 'Bien (demo)' });
  assert.strictEqual(t.status, 200);
  assert.strictEqual(t.body.testimonial.rating, 4);
});
test('chat por reglas responde y exige mensaje', () => {
  const store = H.createStore();
  assert.strictEqual(H.chat(store, {}).status, 400);
  const r = H.chat(store, { message: 'acabo de comprar el paquete' });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.intent, 'bought');
});
test('prompt Gemini: guardarraíles de precio y demo', () => {
  const catalog = H.catalogById('academia-focus-english');
  const p = H.geminiPrompt(catalog, null, 'es');
  assert.ok(p.includes('demo price'));
  assert.ok(p.includes('a confirmar por David'));
  assert.ok(p.includes('ficticio'));
  assert.ok(!/US\$|\$\d/.test(p));
});
test('catalogById cae al principal si no existe', () => {
  assert.strictEqual(H.catalogById('nope').id, 'academia-focus-english');
});

test('MCP: initialize, tools/list, tools/call', () => {
  assert.strictEqual(MCP.handle({ method: 'initialize' }).serverInfo.name, 'entrega-especialista-digital');
  assert.strictEqual(MCP.handle({ method: 'tools/list' }).tools.length, 4);
  const health = MCP.callTool('delivery_health', {});
  assert.strictEqual(health.ok, true);
  assert.deepStrictEqual(MCP.callTool('delivery_catalogs', {}).ids,
    ['academia-focus-english', 'clinica-bella-piel']);
  assert.strictEqual(MCP.callTool('delivery_chat', { message: 'hola' }).intent, 'greeting');
  assert.throws(() => MCP.callTool('nope', {}));
  assert.throws(() => MCP.handle({ method: 'nope' }));
});

test('datos demo: 3 entregas, sin testimonios inventados', () => {
  const list = DEMO.buildDemoDeliveries();
  assert.strictEqual(list.length, 3);
  assert.ok(list.every((d) => d.testimonial === null));
  assert.ok(list.every((d) => d.simulated === true));
  const stats = D.operatorStats(list);
  assert.strictEqual(stats.closed, 1);
  assert.strictEqual(stats.inProgress, 2);
  assert.strictEqual(stats.qaPending, 1);
  assert.strictEqual(stats.testimonials, 0);
});
