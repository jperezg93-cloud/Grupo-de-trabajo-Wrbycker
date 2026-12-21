# Puerta Principal WrBycker · V3

[Entrada oficial](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/puerta/) · [Arquitectura](../ECOSYSTEM.md) · [Despliegue y recuperación](../DEPLOY.md)

La entrada pública conserva la redirección a `docs/puerta/`. El prototipo aprobado el 15 de diciembre de 2026 es `WRBYCKER_PUERTA_V3_NITIDEZ.html`. La revisión histórica de noviembre permanece en el laboratorio y tiene otros destinos.

La fotografía de 1410 × 890 se extrajo del prototipo sin recodificar. El encabezado reutiliza `../brand/wrbycker.jpg`. La página utiliza fuentes del sistema y recursos locales. Sin JavaScript se leen misión y visión juntas y siguen disponibles los enlaces. Puerta no registra un worker ni gestiona los datos de las aplicaciones.

## Verificación

1. Desde la raíz, ejecutar `python -m unittest discover -s tests -v`, `node --check docs/puerta/puerta.js` y `node --test tests/test_app_logic.cjs`.
2. Probar `/puerta/` y `/docs/puerta/` en móvil y escritorio. Revisar la foto y el titular, el desplazamiento con la barra visible y el foco por teclado. Alternar Misión y Visión y probar los extremos del control El umbral.
3. Verificar los tres enlaces internos, los dos repositorios y ambos accesos a cada aplicación. Comprobar el regreso a Puerta y el arranque sin conexión de las PWA después de su primera carga en línea.

Para recuperar la versión previa, partir de `976069c1f4c960c8b87493a469fad0c5cbb95362` como referencia. Revertir los cambios de Puerta y sus pruebas mediante una nueva rama y PR, sin restablecer la rama principal ni borrar datos locales.

---

![WrBycker · Filosofía de creación. Creamos desde ambos lados de la experiencia. Construimos como desarrolladores, experimentamos como usuarios y perfeccionamos hasta encontrar el equilibrio entre intención, funcionalidad y satisfacción. Una filosofía. Múltiples formas de crear. Created by Jael · WrBycker](../brand/firma-wrbycker.svg)
