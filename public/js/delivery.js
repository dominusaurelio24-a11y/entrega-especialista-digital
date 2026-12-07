// Motor de entrega: onboarding → hitos → QA → cierre → testimonio.
// Lógica pura, sin red ni pagos; datos simulados (in-memory / localStorage).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DELIVERY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function isNonEmptyString(v) { return typeof v === 'string' && v.trim().length > 0; }

  function validateCatalog(catalog) {
    var errors = [];
    if (!catalog || typeof catalog !== 'object') return ['catalog missing'];
    if (!isNonEmptyString(catalog.id)) errors.push('id');
    if (!isNonEmptyString(catalog.name)) errors.push('name');
    if (catalog.fictional !== true) errors.push('fictional flag required for demo catalogs');
    if (!catalog.package || !isNonEmptyString(catalog.package.id)) errors.push('package.id');
    if (!catalog.package || catalog.package.priceLabel !== 'demo price') errors.push('package.priceLabel must be "demo price"');
    if (!Array.isArray(catalog.milestones) || catalog.milestones.length === 0) errors.push('milestones');
    else {
      var seen = {};
      catalog.milestones.forEach(function (m) {
        if (!isNonEmptyString(m.id) || seen[m.id]) errors.push('milestone id: ' + m.id);
        seen[m.id] = true;
        if (typeof m.offsetDays !== 'number' || m.offsetDays < 0) errors.push('offsetDays: ' + m.id);
        if (!m.title || !isNonEmptyString(m.title.es) || !isNonEmptyString(m.title.en)) errors.push('title: ' + m.id);
        if (!Array.isArray(m.qa) || m.qa.length === 0) errors.push('qa: ' + m.id);
      });
    }
    return errors;
  }

  function addDays(isoDate, days) {
    var d = new Date(isoDate + 'T00:00:00Z');
    if (isNaN(d.getTime())) throw new Error('invalid date: ' + isoDate);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function buildChecklist(catalog, startDate) {
    var errors = validateCatalog(catalog);
    if (errors.length) throw new Error('invalid catalog: ' + errors.join(', '));
    return catalog.milestones.map(function (m) {
      return {
        id: m.id, title: m.title, owner: m.owner,
        date: addDays(startDate, m.offsetDays),
        qa: m.qa.map(function (q) { return { label: q, done: false }; }),
        status: 'pending', // pending | done | qa-approved
        completedAt: null, qaApprovedAt: null, qaApprovedBy: null
      };
    });
  }

  var REQUIRED_ONBOARDING = ['name', 'goal', 'availability', 'channel'];

  function missingOnboardingFields(input, catalog) {
    input = input || {};
    var missing = REQUIRED_ONBOARDING.filter(function (f) { return !isNonEmptyString(input[f]); });
    if (isNonEmptyString(input.channel) && catalog && catalog.channels.indexOf(input.channel) === -1) {
      missing.push('channel-not-supported');
    }
    return missing;
  }

  var counter = 0;
  function createDelivery(catalog, input, startDate) {
    var missing = missingOnboardingFields(input, catalog);
    if (missing.length) {
      var err = new Error('onboarding incomplete: ' + missing.join(', '));
      err.missing = missing;
      throw err;
    }
    counter += 1;
    return {
      id: 'entrega-' + catalog.id + '-' + counter,
      businessId: catalog.id,
      businessName: catalog.name,
      packageId: catalog.package.id,
      client: {
        name: input.name.trim(), goal: input.goal.trim(),
        availability: input.availability.trim(), channel: input.channel.trim()
      },
      startDate: startDate,
      checklist: buildChecklist(catalog, startDate),
      status: 'in-progress', // in-progress | closed
      closedAt: null, closureSummary: null,
      testimonial: null,
      simulated: true
    };
  }

  function findMilestone(delivery, milestoneId) {
    for (var i = 0; i < delivery.checklist.length; i++) {
      if (delivery.checklist[i].id === milestoneId) return delivery.checklist[i];
    }
    return null;
  }

  function nextMilestone(delivery) {
    for (var i = 0; i < delivery.checklist.length; i++) {
      if (delivery.checklist[i].status !== 'qa-approved') return delivery.checklist[i];
    }
    return null;
  }

  function completeMilestone(delivery, milestoneId, atDate) {
    if (delivery.status === 'closed') throw new Error('delivery already closed');
    var m = findMilestone(delivery, milestoneId);
    if (!m) throw new Error('unknown milestone: ' + milestoneId);
    if (m.status !== 'pending') throw new Error('milestone not pending: ' + milestoneId);
    var next = nextMilestone(delivery);
    if (next && next.id !== milestoneId) throw new Error('complete milestones in order; next is ' + next.id);
    m.status = 'done';
    m.completedAt = atDate || null;
    return m;
  }

  function approveQa(delivery, milestoneId, approvedBy, atDate) {
    var m = findMilestone(delivery, milestoneId);
    if (!m) throw new Error('unknown milestone: ' + milestoneId);
    if (m.status !== 'done') throw new Error('QA requires a completed milestone: ' + milestoneId);
    if (!isNonEmptyString(approvedBy)) throw new Error('qa approver required');
    m.qa.forEach(function (q) { q.done = true; });
    m.status = 'qa-approved';
    m.qaApprovedBy = approvedBy.trim();
    m.qaApprovedAt = atDate || null;
    return m;
  }

  function progressPercent(delivery) {
    if (!delivery.checklist.length) return 0;
    var approved = delivery.checklist.filter(function (m) { return m.status === 'qa-approved'; }).length;
    return Math.round((approved / delivery.checklist.length) * 100);
  }

  function isReadyToClose(delivery) {
    return delivery.checklist.every(function (m) { return m.status === 'qa-approved'; });
  }

  function closureSummary(delivery, lang) {
    var titles = delivery.checklist.map(function (m) { return m.title[lang] || m.title.es; });
    return titles.join('; ');
  }

  function closeDelivery(delivery, atDate, lang) {
    if (delivery.status === 'closed') throw new Error('delivery already closed');
    if (!isReadyToClose(delivery)) throw new Error('cannot close: milestones or QA pending');
    delivery.status = 'closed';
    delivery.closedAt = atDate || null;
    delivery.closureSummary = closureSummary(delivery, lang || 'es');
    return delivery;
  }

  function recordTestimonial(delivery, rating, text) {
    if (delivery.status !== 'closed') throw new Error('testimonial only after closure');
    if (typeof rating !== 'number' || rating < 1 || rating > 5 || Math.round(rating) !== rating) {
      throw new Error('rating must be an integer 1-5');
    }
    if (!isNonEmptyString(text)) throw new Error('testimonial text required');
    delivery.testimonial = { rating: rating, text: text.trim(), recorded: true };
    return delivery.testimonial;
  }

  function operatorStats(deliveries) {
    var stats = { total: deliveries.length, inProgress: 0, closed: 0, pendingMilestones: 0, qaPending: 0, testimonials: 0 };
    deliveries.forEach(function (d) {
      if (d.status === 'closed') stats.closed += 1; else stats.inProgress += 1;
      d.checklist.forEach(function (m) {
        if (m.status === 'pending') stats.pendingMilestones += 1;
        if (m.status === 'done') stats.qaPending += 1;
      });
      if (d.testimonial) stats.testimonials += 1;
    });
    return stats;
  }

  return {
    validateCatalog: validateCatalog,
    addDays: addDays,
    buildChecklist: buildChecklist,
    missingOnboardingFields: missingOnboardingFields,
    createDelivery: createDelivery,
    findMilestone: findMilestone,
    nextMilestone: nextMilestone,
    completeMilestone: completeMilestone,
    approveQa: approveQa,
    progressPercent: progressPercent,
    isReadyToClose: isReadyToClose,
    closureSummary: closureSummary,
    closeDelivery: closeDelivery,
    recordTestimonial: recordTestimonial,
    operatorStats: operatorStats,
    REQUIRED_ONBOARDING: REQUIRED_ONBOARDING
  };
});
