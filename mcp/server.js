// MCP stdio mínimo: expone el estado de entrega como herramientas.
// Sin dependencias: JSON-RPC por líneas (initialize, tools/list, tools/call).
'use strict';
const readline = require('readline');
const H = require('../server/handlers.js');
const store = H.createStore();

const TOOLS = [
  { name: 'delivery_health', description: 'Estado del backend de entrega (demo)', inputSchema: { type: 'object', properties: {} } },
  { name: 'delivery_catalogs', description: 'Catálogos ficticios de la demo', inputSchema: { type: 'object', properties: {} } },
  { name: 'delivery_stats', description: 'Estadísticas del panel del operador', inputSchema: { type: 'object', properties: {} } },
  { name: 'delivery_chat', description: 'Pregunta al agente de entrega por reglas', inputSchema: { type: 'object', properties: { message: { type: 'string' }, businessId: { type: 'string' } }, required: ['message'] } }
];

function callTool(name, args) {
  args = args || {};
  if (name === 'delivery_health') return H.health().body;
  if (name === 'delivery_catalogs') return { ids: H.CATALOGS.map((c) => c.id) };
  if (name === 'delivery_stats') return H.listDeliveries(store).body.stats;
  if (name === 'delivery_chat') return H.chat(store, args).body;
  throw new Error('unknown tool: ' + name);
}

function handle(msg) {
  if (msg.method === 'initialize') {
    return { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'entrega-especialista-digital', version: '1.0.0' } };
  }
  if (msg.method === 'tools/list') return { tools: TOOLS };
  if (msg.method === 'tools/call') {
    const result = callTool(msg.params.name, msg.params.arguments);
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  }
  throw new Error('unknown method: ' + msg.method);
}

if (require.main === module) {
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch (e) { return; }
    try {
      const result = handle(msg);
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n');
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: err.message } }) + '\n');
    }
  });
}
module.exports = { TOOLS, callTool, handle };
