'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../public/js/templates.js');
const I18N = require('../public/js/i18n.js');

test('hay exactamente 5 plantillas', () => {
  assert.strictEqual(T.TEMPLATES.length, 5);
  assert.deepStrictEqual(T.TEMPLATES.map((t) => t.id),
    ['onboarding', 'recordatorio', 'qa', 'cierre', 'testimonio']);
});
for (const tpl of T.TEMPLATES) {
  for (const lang of ['es', 'en']) {
    test(`plantilla ${tpl.id} en ${lang} renderiza variables`, () => {
      const out = T.renderTemplate(tpl.id, lang, {
        name: 'Ana', business: 'Academia Focus English',
        package: 'Paquete demo', milestone: 'Onboarding', date: '2026-12-06', summary: 'todo'
      });
      assert.ok(out.includes('Ana'));
      assert.ok(!out.includes('{{name}}'));
    });
    test(`plantilla ${tpl.id} tiene título en ${lang}`, () => {
      assert.ok(tpl.title[lang].length > 0);
    });
  }
  test(`plantilla ${tpl.id} canal declarado`, () => {
    assert.ok(['chat', 'email', 'whatsapp-demo'].includes(tpl.channel));
  });
}
test('whatsapp solo simulado demo', () => {
  for (const tpl of T.TEMPLATES) {
    if (tpl.channel.includes('whatsapp')) assert.strictEqual(tpl.channel, 'whatsapp-demo');
  }
});
test('renderTemplate deja variables faltantes visibles', () => {
  assert.ok(T.renderTemplate('onboarding', 'es', {}).includes('{{name}}'));
});
test('plantilla desconocida lanza error', () => {
  assert.throws(() => T.renderTemplate('no-existe', 'es', {}));
  assert.strictEqual(T.getTemplate('no-existe'), null);
});

const esKeys = Object.keys(I18N.STRINGS.es).sort();
const enKeys = Object.keys(I18N.STRINGS.en).sort();
test('i18n: mismas claves ES y EN', () => {
  assert.deepStrictEqual(esKeys, enKeys);
});
for (const key of esKeys) {
  test(`i18n clave ${key} en ambos idiomas`, () => {
    assert.ok(I18N.t(key, 'es').length > 0);
    assert.ok(I18N.t(key, 'en').length > 0);
    assert.notStrictEqual(I18N.t(key, 'es'), key);
  });
}
test('i18n precio a confirmar, sin cifras', () => {
  assert.ok(I18N.t('priceNote', 'es').includes('a confirmar por David'));
  assert.ok(!/US\$|\$\d/.test(I18N.t('priceNote', 'es')));
  assert.ok(!/US\$|\$\d/.test(I18N.t('priceNote', 'en')));
});
test('i18n fallback a español', () => {
  assert.strictEqual(I18N.t('send', 'fr'), I18N.t('send', 'es'));
});
