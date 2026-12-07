'use strict';
const test = require('node:test');
const assert = require('node:assert');
const A = require('../public/js/agent.js');
const D = require('../public/js/delivery.js');
const ACADEMIA = require('../public/js/catalog.js');
const CLINICA = require('../public/js/catalog-clinica.js');

const CASES = [
  ['hola', 'greeting'], ['hello there', 'greeting'], ['buenas tardes', 'greeting'],
  ['acabo de comprar el paquete', 'bought'], ['I just bought the package', 'bought'],
  ['quiero empezar el onboarding', 'bought'], ['ya pagué, ¿cómo sigo?', 'bought'],
  ['¿qué sigue?', 'status'], ['what is next?', 'status'], ['muéstrame el checklist', 'status'],
  ['¿cuál es mi avance?', 'status'], ['show my milestones', 'status'],
  ['ya terminé, marcar completado', 'complete'], ['mark it done', 'complete'],
  ['¿qué revisa el control de calidad?', 'qa'], ['what does QA check?', 'qa'],
  ['quiero el cierre y el resumen final', 'close'], ['final summary please', 'close'],
  ['quiero dejar una reseña', 'testimonial'], ['leave a review', 'testimonial'],
  ['¿cuánto cuesta?', 'price'], ['what is the price?', 'price'],
  ['gracias', 'thanks'], ['thank you', 'thanks'],
  ['xyzzy plover', 'unknown']
];
for (const [text, intent] of CASES) {
  test(`intent "${text}" -> ${intent}`, () => {
    assert.strictEqual(A.detectIntent(text), intent);
  });
}

test('detectLang español e inglés', () => {
  assert.strictEqual(A.detectLang('acabo de comprar el paquete'), 'es');
  assert.strictEqual(A.detectLang('I just bought the package'), 'en');
});
test('normalize quita acentos', () => {
  assert.strictEqual(A.normalize('¿Qué sigue, señor?'), '¿que sigue, senor?');
});

test('respuesta bought sin entrega pide datos de onboarding', () => {
  const r = A.respond('acabo de comprar el paquete', { catalog: ACADEMIA });
  assert.strictEqual(r.source, 'rules');
  assert.ok(r.reply.includes('nombre'));
  assert.ok(r.reply.includes('Academia Focus English'));
});
test('respuesta bought en inglés', () => {
  const r = A.respond('I just bought the package', { catalog: ACADEMIA, lang: 'en' });
  assert.ok(r.reply.includes('your name'));
});
test('precio nunca inventado', () => {
  for (const catalog of [ACADEMIA, CLINICA]) {
    const r = A.respond('¿cuánto cuesta?', { catalog });
    assert.ok(r.reply.includes('demo price'));
    assert.ok(r.reply.includes('a confirmar por David'));
    assert.ok(!/US\$|\$\d/.test(r.reply));
  }
});
test('status con entrega muestra avance y siguiente hito', () => {
  const d = D.createDelivery(ACADEMIA, { name: 'Ana', goal: 'x', availability: 'y', channel: 'chat' }, '2026-12-06');
  const r = A.respond('¿qué sigue?', { catalog: ACADEMIA, delivery: d });
  assert.ok(r.reply.includes('0%'));
  assert.ok(r.reply.includes('Onboarding'));
});
test('status sin entrega invita al onboarding', () => {
  const r = A.respond('¿qué sigue?', { catalog: CLINICA });
  assert.ok(r.reply.includes('onboarding'));
});
test('qa lista el checklist de revisión', () => {
  const d = D.createDelivery(ACADEMIA, { name: 'Ana', goal: 'x', availability: 'y', channel: 'chat' }, '2026-12-06');
  const r = A.respond('control de calidad', { catalog: ACADEMIA, delivery: d });
  assert.ok(r.reply.includes('Objetivo del estudiante registrado'));
});
test('cierre bloqueado hasta completar QA', () => {
  const d = D.createDelivery(ACADEMIA, { name: 'Ana', goal: 'x', availability: 'y', channel: 'chat' }, '2026-12-06');
  const r = A.respond('quiero el cierre', { catalog: ACADEMIA, delivery: d });
  assert.ok(r.reply.includes('Todavía no'));
});
test('testimonio solo tras cierre, con plantilla', () => {
  const d = D.createDelivery(CLINICA, { name: 'Ana', goal: 'x', availability: 'y', channel: 'chat' }, '2026-12-06');
  assert.ok(A.respond('reseña', { catalog: CLINICA, delivery: d }).reply.includes('al cerrar'));
  d.checklist.forEach((m) => { D.completeMilestone(d, m.id); D.approveQa(d, m.id, 'op'); });
  D.closeDelivery(d);
  const r = A.respond('quiero dejar una reseña', { catalog: CLINICA, delivery: d });
  assert.ok(r.reply.includes('Ana'));
  assert.ok(r.reply.includes('1 a 5'));
});
test('unknown ofrece ayuda sin inventar', () => {
  const r = A.respond('xyzzy', { catalog: ACADEMIA });
  assert.strictEqual(r.intent, 'unknown');
  assert.ok(r.reply.includes('demo'));
});
test('mismo agente atiende el segundo negocio', () => {
  const r = A.respond('hola', { catalog: CLINICA });
  assert.ok(r.reply.includes('Clínica Estética Bella Piel'));
});
