// Panel del operador: datos demo + entrega guardada en localStorage.
(function () {
  'use strict';
  var lang = 'es';
  function $(id) { return document.getElementById(id); }
  function t(key) { return window.I18N.t(key, lang); }

  function deliveries() {
    var list = window.DEMO_DATA.buildDemoDeliveries();
    try {
      var saved = JSON.parse(localStorage.getItem('entrega-demo') || 'null');
      if (saved && saved.delivery) list.push(saved.delivery);
    } catch (e) { /* solo demo */ }
    return list;
  }

  function render() {
    var list = deliveries();
    var stats = window.DELIVERY.operatorStats(list);
    var cards = [
      [t('inProgress'), stats.inProgress],
      [t('pendingMilestones'), stats.pendingMilestones],
      [t('qaPending'), stats.qaPending],
      [t('closures'), stats.closed],
      [t('testimonials'), stats.testimonials]
    ];
    $('stats').innerHTML = cards.map(function (c) {
      return '<div class="stat"><b>' + c[1] + '</b>' + c[0] + '</div>';
    }).join('');
    $('panel-title').textContent = t('panel');
    $('deliveries-body').innerHTML = list.map(function (d) {
      var next = window.DELIVERY.nextMilestone(d);
      return '<tr><td>' + d.client.name + '</td><td>' + d.businessName + '</td><td>' +
        window.DELIVERY.progressPercent(d) + '%</td><td>' +
        (next ? (next.title[lang] || next.title.es) + ' · ' + next.date : '—') +
        '</td><td>' + d.status + '</td></tr>';
    }).join('');
    $('templates-list').innerHTML = window.TEMPLATES.TEMPLATES.map(function (tpl) {
      return '<li><b>' + (tpl.title[lang] || tpl.title.es) + '</b> (' + tpl.channel + '): ' +
        (tpl.body[lang] || tpl.body.es) + '</li>';
    }).join('');
  }

  $('lang-toggle').addEventListener('click', function () {
    lang = lang === 'es' ? 'en' : 'es';
    document.documentElement.lang = lang;
    render();
  });
  render();
})();
