# Wrbycker UX Core — guía de interacción V2

## Identidad y filosofía
«No porque se haga igual, va a ser igual». Las guías no son plantillas para copiar. Conservar la identidad oficial wb y la diferencia entre software gratuito y afiliación. No convertir Control Center en una interfaz bancaria, no incluir anuncios y no representar IA generativa que la aplicación no ejecuta.

## Ley I: contraste funcional
Fondo profundo y superficies neutras de intensidad baja; acento violeta para el módulo protagonista y acción principal, menta para información funcional. La jerarquía también utiliza tamaño, etiquetas y posición; nunca solo color. Mantener contraste legible y señales de foco.

## Ley II: geometría orgánica
Radios compartidos por familia de componentes (botones, tarjetas, paneles) y tamaños táctiles adecuados. La regla geométrica de referencia es 0 ≤ r ≤ min(ancho, alto)/2. No asumir que más redondeo reduce la carga cognitiva en todas las circunstancias.

## Ley III: navegación al alcance
La barra inferior ofrece Inicio, Tareas, Ideas y Más en todos los tamaños. Más abre las ocho herramientas en un diálogo. Se puede cerrar con el control superior, Escape o un toque en el fondo. La barra deja espacio al final de la firma y respeta el área segura.

## Implementación V2
- El indicador circular usa las tareas terminadas y el total de registros. Sin tareas marca 0 %.
- Workflows y Plantillas tienen entradas independientes. La búsqueda y el resumen conservan las cinco colecciones.
- Los avisos se anuncian en la parte superior del panel activo.
- No modificar esquema JSON (versión 1), `localStorage` `wrbycker.control-center.v1`, `start_url`, `scope` o `id` de la PWA.
- Mantener ocho módulos y el funcionamiento fuera de línea mediante precaché estática.
- Prohibido borrar automáticamente datos del navegador, restaurar JSON o reiniciar almacenamiento para forzar actualización.
- Probar Android con conexión y modo avión tras revisar indicador de caché; no dar por completada la validación móvil sin evidencia real.
