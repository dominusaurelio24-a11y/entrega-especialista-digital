# Requirements — Especialista de Entrega (#3)

1. Recibir al cliente que ya compró y ponerlo en marcha por chat (EN/ES).
2. Onboarding: nombre, objetivo, disponibilidad y canal preferido; sin esos
   datos no se crea la ficha.
3. Checklist de entrega con hitos, fechas (offset desde el inicio) y
   responsable por hito.
4. Hitos en orden; cada hito pasa QA (qué se revisa, quién aprueba) antes de
   contar como entregado.
5. Cierre solo con todos los hitos QA-aprobados, con resumen de lo entregado.
6. Testimonio solo tras el cierre, registrado tal cual (rating 1–5 + texto).
7. Panel del operador: entregas en curso, hitos pendientes, QA pendiente,
   cierres y testimonios.
8. Catálogo como dato puro: segundo negocio cambiando solo el catálogo.
9. 5 plantillas EN/ES: onboarding, recordatorio, QA, cierre, testimonio.
10. IA real Gemini vía backend (clave en env, nunca en el repo); agente por
    reglas como respaldo si el backend cae.
11. Datos simulados: sin pagos reales, WhatsApp simulado «demo», precios
    «demo price», especialista «a confirmar por David», sin testimonios
    inventados ni datos de negocios reales.
12. Tests automatizados ≥100 en verde; vídeo demo <3 min (guion listo).
