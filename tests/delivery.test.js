'use strict';
const test = require('node:test');
const assert = require('node:assert');
const D = require('../public/js/delivery.js');
const ACADEMIA = require('../public/js/catalog.js');
const CLINICA = require('../public/js/catalog-clinica.js');

const CLIENT = { name: 'Ana Demo', goal: 'Inglés laboral', availability: 'Tardes', channel: 'chat' };

for (const catalog of [ACADEMIA, CLINICA]) {
  test(`catálogo válido: ${catalog.id}`, () => {
    assert.deepStrictEqual(D.validateCatalog(catalog), []);
  });
  test(`catálogo ficticio con demo price: ${catalog.id}`, () => {
    assert.strictEqual(catalog.fictional, true);
    assert.strictEqual(catalog.package.priceLabel, 'demo price');
  });
  for (const m of catalog.milestones) {
    test(`hito ${catalog.id}/${m.id} bilingüe con QA`, () => {
      assert.ok(m.title.es && m.title.en);
      assert.ok(m.qa.length >= 2);
      assert.ok(m.offsetDays >= 0);
      assert.ok(m.owner);
    });
  }
  test(`checklist con fechas crecientes: ${catalog.id}`, () => {
    const list = D.buildChecklist(catalog, '2026-12-06');
    assert.strictEqual(list.length, catalog.milestones.length);
    for (let i = 1; i < list.length; i++) assert.ok(list[i].date >= list[i - 1].date);
    assert.ok(list.every((m) => m.status === 'pending'));
  });
}

test('addDays suma días y cruza de mes', () => {
  assert.strictEqual(D.addDays('2026-12-06', 0), '2026-12-06');
  assert.strictEqual(D.addDays('2026-12-06', 7), '2026-12-13');
  assert.strictEqual(D.addDays('2026-12-30', 5), '2027-01-04');
});
test('addDays rechaza fecha inválida', () => {
  assert.throws(() => D.addDays('no-es-fecha', 1));
});
test('validateCatalog detecta precio inventado', () => {
  const bad = JSON.parse(JSON.stringify(ACADEMIA));
  bad.package.priceLabel = 'precio-inventado';
  assert.ok(D.validateCatalog(bad).length > 0);
});
test('validateCatalog exige flag ficticio', () => {
  const bad = JSON.parse(JSON.stringify(ACADEMIA));
  bad.fictional = false;
  assert.ok(D.validateCatalog(bad).length > 0);
});

for (const field of D.REQUIRED_ONBOARDING) {
  test(`onboarding exige ${field}`, () => {
    const input = Object.assign({}, CLIENT, { [field]: '  ' });
    assert.ok(D.missingOnboardingFields(input, ACADEMIA).includes(field));
    assert.throws(() => D.createDelivery(ACADEMIA, input, '2026-12-06'));
  });
}
test('onboarding rechaza canal no soportado', () => {
  const input = Object.assign({}, CLIENT, { channel: 'paloma-mensajera' });
  assert.ok(D.missingOnboardingFields(input, ACADEMIA).includes('channel-not-supported'));
});
for (const channel of ['chat', 'email', 'whatsapp-demo']) {
  test(`canal aceptado: ${channel}`, () => {
    const d = D.createDelivery(ACADEMIA, Object.assign({}, CLIENT, { channel }), '2026-12-06');
    assert.strictEqual(d.client.channel, channel);
    assert.strictEqual(d.simulated, true);
    assert.strictEqual(d.status, 'in-progress');
  });
}

test('flujo completo: hitos en orden, QA, cierre, testimonio', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  assert.strictEqual(D.progressPercent(d), 0);
  assert.strictEqual(D.isReadyToClose(d), false);
  assert.throws(() => D.closeDelivery(d));
  assert.throws(() => D.recordTestimonial(d, 5, 'Genial'));
  for (const m of d.checklist) {
    assert.strictEqual(D.nextMilestone(d).id, m.id);
    D.completeMilestone(d, m.id, m.date);
    assert.strictEqual(m.status, 'done');
    D.approveQa(d, m.id, 'operadora-demo', m.date);
    assert.strictEqual(m.status, 'qa-approved');
    assert.ok(m.qa.every((q) => q.done));
  }
  assert.strictEqual(D.progressPercent(d), 100);
  assert.strictEqual(D.nextMilestone(d), null);
  assert.strictEqual(D.isReadyToClose(d), true);
  D.closeDelivery(d, '2027-03-01', 'es');
  assert.strictEqual(d.status, 'closed');
  assert.ok(d.closureSummary.includes('Onboarding'));
  const t = D.recordTestimonial(d, 5, 'Muy bien (demo)');
  assert.strictEqual(t.rating, 5);
});
test('no se puede completar fuera de orden', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  assert.throws(() => D.completeMilestone(d, 'nivel'));
});
test('no se puede aprobar QA sin completar', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  assert.throws(() => D.approveQa(d, 'onboarding', 'operadora'));
});
test('QA exige aprobador', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  D.completeMilestone(d, 'onboarding');
  assert.throws(() => D.approveQa(d, 'onboarding', ' '));
});
test('hito desconocido lanza error', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  assert.throws(() => D.completeMilestone(d, 'no-existe'));
  assert.strictEqual(D.findMilestone(d, 'no-existe'), null);
});
for (const rating of [0, 6, 3.5, '5', null]) {
  test(`testimonio rechaza rating ${rating}`, () => {
    const d = D.createDelivery(CLINICA, CLIENT, '2026-12-06');
    d.checklist.forEach((m) => { D.completeMilestone(d, m.id); D.approveQa(d, m.id, 'op'); });
    D.closeDelivery(d);
    assert.throws(() => D.recordTestimonial(d, rating, 'texto'));
  });
}
test('segundo negocio: mismo motor, otro catálogo', () => {
  const d = D.createDelivery(CLINICA, CLIENT, '2026-12-06');
  assert.strictEqual(d.businessName, 'Clínica Estética Bella Piel');
  assert.strictEqual(d.checklist.length, 5);
  assert.strictEqual(D.nextMilestone(d).id, 'onboarding');
});
test('operatorStats cuenta estados', () => {
  const a = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  D.completeMilestone(a, 'onboarding');
  const b = D.createDelivery(CLINICA, CLIENT, '2026-12-06');
  const s = D.operatorStats([a, b]);
  assert.strictEqual(s.total, 2);
  assert.strictEqual(s.inProgress, 2);
  assert.strictEqual(s.qaPending, 1);
  assert.strictEqual(s.pendingMilestones, (ACADEMIA.milestones.length - 1) + CLINICA.milestones.length);
  assert.strictEqual(s.testimonials, 0);
});
test('closureSummary en inglés', () => {
  const d = D.createDelivery(ACADEMIA, CLIENT, '2026-12-06');
  assert.ok(D.closureSummary(d, 'en').includes('Onboarding and student record'));
});
