# Design — Especialista de Entrega (#3)

Patrón Aura (M1–M8): chat widget bilingüe, agente (router + Gemini en vivo +
respaldo por reglas), backend Node/Express, lógica de seguimiento, panel de
operadora, catálogo como dato puro, plantilla de despliegue/calidad y
WhatsApp simulado «demo».

- `public/js/catalog.js` / `catalog-clinica.js`: dato puro (paquete, hitos
  con offsetDays/owner/QA). Validación exige `fictional: true` y
  `priceLabel: "demo price"`.
- `public/js/delivery.js`: motor puro (onboarding → hitos → QA → cierre →
  testimonio), usable en navegador y Node (UMD).
- `public/js/agent.js`: intenciones EN/ES + respuestas por reglas con
  guardarraíles de precio.
- `public/js/templates.js`: 5 plantillas EN/ES con variables `{{...}}`.
- `server/handlers.js`: handlers puros testeables; `server/server.js`:
  Express + Gemini (`GEMINI_API_KEY` + `GEMINI_MODEL` del env) con respaldo.
- `mcp/server.js`: MCP stdio mínimo sin dependencias.
- Estado simulado: in-memory en servidor, localStorage en navegador.
- Despliegue: repo público MIT, Pages (`public/`), Render free
  (`render.yaml`), vídeo según `docs/video-guion.md`. Lo ejecuta el
  Supervisor desde el Asus; nunca push desde la VM compartida.
