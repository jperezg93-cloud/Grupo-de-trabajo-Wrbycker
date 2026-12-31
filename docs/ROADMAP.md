# Hoja de ruta de wrbycker

Agent Lab y Control Center viven en este repositorio. wrbycker OS y PixelBoard Studio tienen el suyo y aquí solo se registra su estado público.

## Estado vigente — diciembre de 2026

| Proyecto | Versión pública |
| --- | --- |
| Control Center | Interfaz v2.0, caché v24 en ambas entradas |
| Agent Lab | v0.2 |
| wrbycker OS | [v2.3](https://github.com/jperezg93-cloud/Wrbycker-Os-Launcher/releases/tag/v2.3) |
| PixelBoard Studio | [85 temas](https://jperezg93-cloud.github.io/Wrbycker---PixelBoard-Theme-Creador/): 50 estándar, 15 Premium y 20 Exclusivos |

Las secciones siguientes son el historial. Los números de caché que aparecen en ellas corresponden a cada etapa.

## v0.1 — prototipo educativo (completado)
- [x] Lectura limitada a archivos dentro de un workspace
- [x] Creación de notas nuevas bajo aprobación humana
- [x] Auditoría básica encadenada con SHA-256 y verificación
- [x] Responses API opcional, con herramientas explícitas
- [x] Pruebas unitarias sin claves y CI de Python

## v0.2 — información y presentación (completado)
- [x] Informe de inventario local, gratuito y sin API, con exportación JSON
- [x] Carpeta de ejemplo de uso
- [x] Sitio estático adaptable a móviles, sin rastreadores
- [x] Publicación en GitHub Pages
- [x] Plantillas de incidencias y pull requests
- [x] Nuevas pruebas del informe y sitio estático

## Control Center 1.0 — aplicación gratuita (implementado en el navegador)
- [x] Dashboard responsive separado de la web de presentación
- [x] Gestión local de tareas e ideas
- [x] Prompt Studio con variables, plantillas y exportación .txt
- [x] Ficha maestra de personajes y exportación Markdown
- [x] Reglas de workflow manuales para convertir tareas e ideas
- [x] Análisis de archivos de texto seleccionados por el usuario, sin subirlos
- [x] Respaldos JSON, restauración validada y borrado local
- [x] PWA con iconos y caché para uso sin conexión tras primera visita
- [x] Suite JavaScript sin dependencias npm y despliegue por GitHub Pages
- [x] Verificación manual de instalación PWA y funcionamiento offline en el Android del propietario (22 de octubre de 2026; ver [QA](app/QA.md))

## Futuro — no implementado
- [ ] Integración completa con un servidor MCP certificado por pruebas
- [ ] Configuración avanzada de políticas y presupuestos de tokens
- [ ] Endurecimiento ante carreras de sistema de archivos (TOCTOU)
- [ ] Gestión de roles, identidad y auditoría remota
- [ ] Validación de integración con API real y presupuesto asignado
- [ ] Soporte opcional AG-UI tras validar su especificación

**No consideres la presencia en esta lista como una función existente hasta verla marcada como completada.** wrbycker es independiente del proyecto OpenBot de CopilotKit.

## Control Center 1.1 — mejoras gratuitas (implementación web)

- [x] Búsqueda global local de tareas, ideas, plantillas, fichas de personajes y workflows.
- [x] Vista previa comparativa de cantidades antes de restaurar JSON, con aviso de reemplazo.
- [x] Enlace de regreso al portafolio general desde Control Center.
- [x] Actualización del cache offline a v8 para ambas modalidades de GitHub Pages, sin cambiar el almacenamiento.
- [ ] Aceptación manual de la actualización v1.1 en Android del propietario.
- [ ] Etiquetas y filtros avanzados (requieren diseño de migración/compatibilidad con JSON v1).
- [ ] Adaptadores de ficha maestra por plataforma (Cycle, CraveU, Saylo), sin prometer compatibilidad automática con cambios de sus formularios.
- [ ] Importación con fusión y resolución de conflictos, siempre con exportación previa.

## Control Center 1.2 — experiencia móvil
- [x] Inicio Bento y protagonista visual creativo con contenido real del almacenamiento.
- [x] Navegación inferior en móvil y acceso a los ocho módulos.
- [x] Documentación UX Core y caché v16 en ambas entradas.
- [x] «Más» confirmado por el propietario en v16 antes de consolidar.
- [ ] Revisar la instalación física en Android tras la consolidación, incluida la apertura sin conexión.

## Control Center 2.0 — interfaz vigente
- [x] Paleta oficial v2.0 y barra inferior con Inicio, Tareas, Ideas y Más.
- [x] Bienvenida con ayuda, que se puede volver a abrir desde Configuración.
- [x] Repetición de workflows con confirmación explícita.
- [x] Caché v24 en ambas entradas, sin cambiar `wrbycker.control-center.v1` ni el esquema JSON 1.
- [ ] Probar la actualización instalada en Android físico, incluido el arranque en modo avión (ver [QA](app/QA.md)).
