# Especialista de Entrega (#3) — demo con IA en vivo

Demo bilingüe (EN/ES) del **Especialista de Entrega** de DOMINUS, patrón Aura:
recibe al cliente que **ya compró** y lo pone en marcha — onboarding, checklist
de hitos con fechas, control de calidad (QA) por hito, cierre con resumen y
registro de testimonio. Que lo vendido llegue bien, a tiempo y medido.

> **Demo con datos ficticios.** Negocios inventados (Academia Focus English y
> Clínica Estética Bella Piel, Miami). Sin pagos reales, sin WhatsApp real
> (canal simulado etiquetado «demo»), sin testimonios inventados.
> Paquetes: **demo price**. Precio del Especialista de Entrega: **a confirmar
> por David**.

## Qué demuestra

1. El cliente escribe «Acabo de comprar el paquete» en el chat.
2. **Onboarding:** nombre, objetivo, disponibilidad y canal preferido → ficha.
3. **Checklist de entrega:** hitos con fecha y responsable.
4. **Seguimiento:** completar un hito presenta el siguiente.
5. **QA:** cada hito se revisa (qué se revisa, quién aprueba) antes de darlo
   por entregado.
6. **Cierre:** resumen de lo entregado cuando todo tiene QA aprobado.
7. **Testimonio:** se pide y se registra tal cual lo escribe la persona.
8. **Panel del operador** (`dashboard.html`): entregas en curso, hitos
   pendientes, QA pendiente, cierres y testimonios.
9. **Segundo negocio:** mismo agente, otro catálogo (botón de cambio).
10. **5 plantillas EN/ES:** onboarding, recordatorio, QA, cierre, testimonio.

## Estructura

- `public/` — frontend estático sin framework (GitHub Pages): web + chat +
  panel. Lógica pura en `public/js/` (catálogos como dato, motor de entrega,
  agente por reglas de respaldo, i18n, plantillas).
- `server/` — backend Node + Express (Render free): `POST /api/chat` con
  **Gemini real** si el entorno trae `GEMINI_API_KEY` y `GEMINI_MODEL`
  (nunca en el repo); sin clave responde el agente por reglas.
  Endpoints de entrega: onboarding → hitos → QA → cierre → testimonio.
- `mcp/` — servidor MCP stdio mínimo (health, catálogos, stats, chat).
- `tests/` — 149 tests con `node:test`, sin dependencias.
- `.kiro/` — spec (requirements/design/tasks), steering y hook de tests.
- `docs/video-guion.md` — guion del vídeo demo (<3 min).

## Correr en local

```bash
node --test "tests/*.test.js"     # 149/149
cd server && npm install && npm start   # http://localhost:3000
```

Sin backend, abre `public/index.html`: el chat responde por reglas y la
entrega se guarda en `localStorage`.

## Despliegue (lo hace el Supervisor)

1. Repo público `entrega-especialista-digital` (MIT) desde este bundle.
2. GitHub Pages sirviendo `public/`.
3. Render free con `render.yaml`; variables `GEMINI_API_KEY` y
   `GEMINI_MODEL` en el env de Render (nunca en el repo ni en el tablero).
4. En el frontend, `window.BACKEND_URL` apunta al backend de Render para la
   IA en vivo; si el backend cae, el agente por reglas sigue respondiendo.
5. Vídeo demo según `docs/video-guion.md`.

URLs de Pages/Render/vídeo: **pendientes de despliegue** (no se inventan).

## Licencia

MIT — ver `LICENSE`.
