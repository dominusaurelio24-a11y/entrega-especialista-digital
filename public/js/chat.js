// Frontend: chat + onboarding + checklist. Backend opcional vía
// window.BACKEND_URL (Render); sin backend, agente por reglas local.
(function () {
  'use strict';
  var catalogs = [window.CATALOG_ACADEMIA, window.CATALOG_CLINICA];
  var state = { lang: 'es', catalog: catalogs[0], delivery: null };
  try {
    var saved = JSON.parse(localStorage.getItem('entrega-demo') || 'null');
    if (saved && saved.delivery) {
      state.delivery = saved.delivery;
      state.catalog = catalogs.filter(function (c) { return c.id === saved.delivery.businessId; })[0] || catalogs[0];
      state.lang = saved.lang || 'es';
    }
  } catch (e) { /* demo sin persistencia */ }

  function $(id) { return document.getElementById(id); }
  function t(key) { return window.I18N.t(key, state.lang); }
  function persist() {
    try { localStorage.setItem('entrega-demo', JSON.stringify({ delivery: state.delivery, lang: state.lang })); } catch (e) {}
  }

  function addMsg(text, who) {
    var div = document.createElement('div');
    div.className = 'msg ' + who;
    div.textContent = text;
    $('chat-log').appendChild(div);
    $('chat-log').scrollTop = $('chat-log').scrollHeight;
  }

  function renderChecklist() {
    var list = $('checklist');
    list.innerHTML = '';
    var pct = state.delivery ? window.DELIVERY.progressPercent(state.delivery) : 0;
    $('progress-value').textContent = pct + '%';
    $('progress-bar').style.width = pct + '%';
    if (!state.delivery) {
      var li = document.createElement('li');
      li.textContent = state.lang === 'en'
        ? 'Complete onboarding to create your delivery checklist.'
        : 'Completa el onboarding para crear tu checklist de entrega.';
      list.appendChild(li);
      $('closure-box').innerHTML = '';
      return;
    }
    state.delivery.checklist.forEach(function (m) {
      var li = document.createElement('li');
      var title = m.title[state.lang] || m.title.es;
      li.innerHTML = '';
      var head = document.createElement('div');
      head.innerHTML = '<b></b> · <span class="status ' + m.status + '">' + m.status + '</span>';
      head.querySelector('b').textContent = title + ' — ' + m.date;
      li.appendChild(head);
      var qa = document.createElement('ul');
      m.qa.forEach(function (q) {
        var item = document.createElement('li');
        item.textContent = (q.done ? '✓ ' : '○ ') + (q.label[state.lang] || q.label.es);
        qa.appendChild(item);
      });
      li.appendChild(qa);
      if (m.status === 'pending') {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = t('complete');
        btn.addEventListener('click', function () {
          try { window.DELIVERY.completeMilestone(state.delivery, m.id); } catch (err) { addMsg(err.message, 'agent'); }
          persist(); renderChecklist();
        });
        li.appendChild(btn);
      }
      if (m.status === 'done') {
        var qaBtn = document.createElement('button');
        qaBtn.type = 'button'; qaBtn.textContent = t('approveQa');
        qaBtn.addEventListener('click', function () {
          try { window.DELIVERY.approveQa(state.delivery, m.id, 'operadora-demo'); } catch (err) { addMsg(err.message, 'agent'); }
          persist(); renderChecklist();
        });
        li.appendChild(qaBtn);
      }
      list.appendChild(li);
    });
    renderClosure();
  }

  function renderClosure() {
    var box = $('closure-box');
    box.innerHTML = '';
    if (!state.delivery) return;
    if (state.delivery.status === 'closed') {
      var p = document.createElement('p');
      p.textContent = (state.lang === 'en' ? 'Closed. Summary: ' : 'Cerrado. Resumen: ') + state.delivery.closureSummary;
      box.appendChild(p);
      if (!state.delivery.testimonial) {
        var form = document.createElement('form');
        form.className = 'onboarding';
        form.innerHTML = '<input type="number" min="1" max="5" required aria-label="1-5">' +
          '<input type="text" required aria-label="testimonial">' +
          '<button type="submit"></button>';
        form.querySelector('button').textContent = state.lang === 'en' ? 'Record testimonial' : 'Registrar testimonio';
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          try {
            window.DELIVERY.recordTestimonial(state.delivery, Number(form.children[0].value), form.children[1].value);
          } catch (err) { addMsg(err.message, 'agent'); }
          persist(); renderChecklist();
        });
        box.appendChild(form);
      } else {
        var tp = document.createElement('p');
        tp.textContent = '★'.repeat(state.delivery.testimonial.rating) + ' ' + state.delivery.testimonial.text;
        box.appendChild(tp);
      }
      return;
    }
    if (window.DELIVERY.isReadyToClose(state.delivery)) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = state.lang === 'en' ? 'Close delivery' : 'Cerrar entrega';
      btn.addEventListener('click', function () {
        window.DELIVERY.closeDelivery(state.delivery, null, state.lang);
        addMsg(window.TEMPLATES.renderTemplate('cierre', state.lang, {
          name: state.delivery.client.name, business: state.catalog.name,
          package: state.catalog.package.name[state.lang], summary: state.delivery.closureSummary
        }), 'agent');
        persist(); renderChecklist();
      });
      box.appendChild(btn);
    }
  }

  function renderTexts() {
    document.documentElement.lang = state.lang;
    $('demo-badge').textContent = t('demoBadge');
    $('business-name').textContent = state.catalog.name + ' · ' + state.catalog.city;
    $('tagline').textContent = t('tagline');
    $('package-line').textContent = (state.catalog.package.name[state.lang] || '') + ' · ' + state.catalog.package.priceLabel;
    $('business-toggle').textContent = t('switchBusiness');
    $('panel-link').textContent = t('panel');
    $('chat-h').textContent = t('chatTitle');
    $('chat-input').placeholder = t('chatPlaceholder');
    $('chat-send').textContent = t('send');
    $('whatsapp-note').textContent = t('whatsappDemo');
    $('f-name').placeholder = t('yourName');
    $('f-goal').placeholder = t('yourGoal');
    $('f-availability').placeholder = t('availability');
    $('start-btn').textContent = t('startDelivery');
    $('check-h').textContent = t('checklist');
    $('progress-label').textContent = t('progress');
    $('price-note').textContent = t('priceNote');
    renderChecklist();
  }

  function sendChat() {
    var input = $('chat-input');
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMsg(text, 'user');
    var backend = window.BACKEND_URL;
    if (backend) {
      fetch(backend.replace(/\/$/, '') + '/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, businessId: state.catalog.id, lang: state.lang, deliveryId: state.delivery && state.delivery.id })
      }).then(function (r) { return r.json(); })
        .then(function (data) { addMsg(data.reply || '…', 'agent'); })
        .catch(function () {
          addMsg(window.AGENT.respond(text, { catalog: state.catalog, delivery: state.delivery, lang: state.lang }).reply, 'agent');
        });
    } else {
      addMsg(window.AGENT.respond(text, { catalog: state.catalog, delivery: state.delivery, lang: state.lang }).reply, 'agent');
    }
  }

  $('chat-send').addEventListener('click', sendChat);
  $('chat-input').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') sendChat(); });
  $('lang-toggle').addEventListener('click', function () {
    state.lang = state.lang === 'es' ? 'en' : 'es'; persist(); renderTexts();
  });
  $('business-toggle').addEventListener('click', function () {
    state.catalog = state.catalog.id === catalogs[0].id ? catalogs[1] : catalogs[0];
    state.delivery = null; persist(); renderTexts();
    addMsg(window.AGENT.respond('hola', { catalog: state.catalog, lang: state.lang }).reply, 'agent');
  });
  $('onboarding-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    try {
      state.delivery = window.DELIVERY.createDelivery(state.catalog, {
        name: $('f-name').value, goal: $('f-goal').value,
        availability: $('f-availability').value, channel: $('f-channel').value
      }, new Date().toISOString().slice(0, 10));
      var next = window.DELIVERY.nextMilestone(state.delivery);
      addMsg(window.TEMPLATES.renderTemplate('onboarding', state.lang, {
        name: state.delivery.client.name, business: state.catalog.name,
        package: state.catalog.package.name[state.lang],
        milestone: next.title[state.lang], date: next.date
      }), 'agent');
      $('onboarding-result').textContent = '';
    } catch (err) {
      $('onboarding-result').textContent = err.message;
    }
    persist(); renderChecklist();
  });

  renderTexts();
  addMsg(window.AGENT.respond('hola', { catalog: state.catalog, delivery: state.delivery, lang: state.lang }).reply, 'agent');
})();
