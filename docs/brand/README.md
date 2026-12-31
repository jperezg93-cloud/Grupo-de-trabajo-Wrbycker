# Identidad visual wrbycker — documento técnico

La referencia de marca vigente es [Identidad y dirección conceptual v2.0](manual-oficial.md). Este documento reúne los detalles de los archivos y se actualizó en diciembre de 2026.

**Aprobado por el creador el 22 de octubre de 2026:** un único monograma `wb` sobre el texto `wrbycker`, en minúsculas. El mismo diseño se utilizará para Agent Lab, Control Center y la marca paraguas. Cada proyecto puede añadir un descriptor secundario, pero no cambiar la geometría del símbolo.

## Paleta oficial

| Función | Valor | Uso |
|---|---|---|
| Negro OLED | `#000000` | Fondo principal |
| Noche | `#0B0E19` | Superficies e iconos |
| Violeta del monograma | `#7239FC` | Trazo de la w y acción principal |
| Blanco de la marca | `#FDFDFD` | Trazo de la b y nombre |
| Menta de acento | `#75EBCB` | Segmento superior de la b e información funcional |
| Bordes y reglas | `#9B75EF` | Contornos y separadores |

Los valores del monograma se aproximaron a partir de los colores dominantes del kit PNG aprobado; no son una especificación Pantone ni garantizan correspondencia de impresión. Para texto y controles pueden usarse tonos más claros de violeta o menta por motivos de contraste accesible sin cambiar los colores del logotipo.

## Activos y límites

- `wb-icon.svg` es un trazado automático **aproximado** a partir del PNG del icono aprobado, destinado a favicon, cabeceras y navegadores compatibles con iconos SVG. No sustituye al archivo maestro de diseño ni a un SVG producido manualmente con trazados verificados.
- El kit maestro PNG transparente y las versiones horizontal/monocromática aprobadas se conservan como referencia del proyecto de identidad. Esta actualización de web no intenta reconstruir el texto `wrbycker` con otra tipografía.
- Las dos rutas PWA ahora utilizan los iconos PNG oficiales `docs/app/wb-icon-192-v2.png` y `docs/app/wb-icon-512-v2.png`, optimizados a partir del isotipo aprobado. El manifest prioriza los PNG para Android; el SVG sigue como favicon y símbolo de las cabeceras. Algunos iconos ya instalados pueden tardar en actualizarse por la caché del navegador/sistema.
- Nunca reemplazar `localStorage`, `start_url`, `scope` ni las claves de datos de Control Center al actualizar recursos de marca.

## Aplicación coherente

- Proyecto software: la aplicación y el sitio muestran el monograma y sus propias denominaciones «Agent Lab» y «Control Center».
- Portada del ecosistema: comparte los colores y dirige a proyectos separados.
- Enlace de afiliados: se mantiene exclusivamente en Linktree, con sus avisos propios. La identidad visual común **no** significa integrar anuncios o datos de OurDream en la aplicación.
- Cualquier nueva variante comercial o comunitaria debe usar el mismo isotipo y añadir solo un subtítulo; no alterar el logo madre.

## Rutas de marca y aplicaciones instaladas

El JPG de la Puerta y de la revisión V3.1 reside en `brand/wrbycker.jpg`. Se extrajo sin recomprimir la imagen aprobada. Los iconos de los dos tamaños conservan las rutas versionadas del manifest. Los PNG sin sufijo tenían los mismos bytes y ya no se usan en el despliegue.

El navegador puede tardar en actualizar los iconos instalados. Nunca borres el almacenamiento ni desinstales la aplicación para actualizar su marca.
