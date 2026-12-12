# Ecosistema WrBycker

La [Puerta Principal](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/puerta/) es la entrada oficial. El [portafolio](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/marca.html), Agent Lab y la guía conservan direcciones propias.

| Componente | Responsabilidad | Fuente |
| --- | --- | --- |
| Puerta Principal | Presentación, acceso a los dos espacios y enlaces del creador | `Grupo-de-trabajo-Wrbycker/docs/puerta/` |
| [Universe](https://jperezg93-cloud.github.io/wrbycker-universe/) | Exploración pública de personajes, historias, skills y plataformas | [wrbycker-universe](https://github.com/jperezg93-cloud/wrbycker-universe) |
| [Control Center](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/) | Gestión en el dispositivo de tareas, ideas, plantillas, fichas y workflows | `docs/app/` y entrada compatible `app/` |

## Integración y datos

Los dos repositorios permiten publicar y revertir las aplicaciones por separado sin cambiar sus direcciones instaladas. Ambos espacios enlazan a la Puerta. Los tres mantienen el monograma aprobado. El tema claro de Universe y el oscuro de Control Center conservan sus estilos propios. Cada aplicación puede instalarse y abrirse sin conexión después de preparar su caché. Cambiar de sitio requiere conexión si el destino no está disponible localmente.

Control Center 1.2.0 utiliza la caché v16. La lógica de datos está en `docs/app/logic.js`, los formularios y la navegación en `docs/app/app.js` y la presentación en `docs/app/app.css`. El HTML y el manifest de cada ruta mantienen su contexto de instalación. El worker de `app/` importa la implementación de `docs/app/sw.js`. Los tests comparan las entradas y simulan el arranque de ambas. La navegación móvil tiene un solo controlador en `wireEvents()`.

El contenido público de Universe se mantiene en su repositorio. Control Center no publica ni sincroniza registros. Los enlaces entre sitios no transportan datos. Los dos proyectos comparten el origen `jperezg93-cloud.github.io`, por lo que el almacenamiento local puede ser leído por código del mismo origen. El scope de cada worker restringe las páginas que controla, pero no aísla el almacenamiento de otros proyectos. No guardar secretos ni añadir scripts de terceros.

La interfaz de Control Center es pública. La gestión es local y no existe autenticación, autorización por roles ni backend de administración. Ocultar un enlace no limitaría el acceso. Toda gestión centralizada futura requeriría definir identidad, permisos y aislamiento antes de conectar datos reales.

## Recursos separados

[Linktree](https://linktr.ee/wrbycker) conserva su función de enlaces y recomendaciones externas, con los avisos de afiliación o edad correspondientes. Los proyectos gratuitos funcionan sin afiliados. Agent Lab conserva su [arquitectura de CLI](ARCHITECTURE.md) independiente.

Ver [publicación, comprobaciones y recuperación](DEPLOY.md).
