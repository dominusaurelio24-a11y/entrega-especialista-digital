// Backend Node + Express (Render free). IA real Gemini si el entorno
// trae GEMINI_API_KEY y GEMINI_MODEL; si no, agente por reglas.
// La clave nunca va en el repo: solo en el env de Render.
'use strict';
const express = require('express');
const path = require('path');
const H = require('./handlers.js');

const app = express();
const store = H.createStore();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.static(path.join(__dirname, '..', 'public')));

function send(res, result) { res.status(result.status).json(result.body); }

app.get('/health', (req, res) => send(res, H.health()));
app.get('/api/catalogs', (req, res) => send(res, H.listCatalogs()));
app.get('/api/templates', (req, res) => send(res, H.listTemplates()));
app.get('/api/deliveries', (req, res) => send(res, H.listDeliveries(store)));
app.post('/api/deliveries', (req, res) => send(res, H.createDelivery(store, req.body)));
app.get('/api/deliveries/:id', (req, res) => send(res, H.getDelivery(store, req.params.id)));
app.post('/api/deliveries/:id/complete', (req, res) => send(res, H.completeMilestone(store, req.params.id, req.body)));
app.post('/api/deliveries/:id/qa', (req, res) => send(res, H.approveQa(store, req.params.id, req.body)));
app.post('/api/deliveries/:id/close', (req, res) => send(res, H.closeDelivery(store, req.params.id, req.body)));
app.post('/api/deliveries/:id/testimonial', (req, res) => send(res, H.recordTestimonial(store, req.params.id, req.body)));

async function geminiReply(body) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) return null;
  const catalog = H.catalogById(body.businessId);
  const delivery = body.deliveryId
    ? store.deliveries.find((d) => d.id === body.deliveryId) || null
    : null;
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(model) + ':generateContent';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: H.geminiPrompt(catalog, delivery, body.lang) }] },
      contents: [{ role: 'user', parts: [{ text: String(body.message) }] }]
    })
  });
  if (!res.ok) return null;
  const data = await res.json();
  const text = data && data.candidates && data.candidates[0] &&
    data.candidates[0].content && data.candidates[0].content.parts &&
    data.candidates[0].content.parts.map((p) => p.text || '').join('').trim();
  return text || null;
}

app.post('/api/chat', async (req, res) => {
  const body = req.body || {};
  if (!body.message) return send(res, { status: 400, body: { error: 'message required' } });
  try {
    const reply = await geminiReply(body);
    if (reply) return res.json({ reply, source: 'gemini', lang: body.lang || 'es' });
  } catch (err) { /* respaldo por reglas */ }
  send(res, H.chat(store, body));
});

const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, () => console.log('entrega-especialista-digital en :' + port));
}
module.exports = app;
