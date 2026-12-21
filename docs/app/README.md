# WrBycker Control Center V2

Aplicación web estática, instalable como PWA en navegadores compatibles, diseñada para ser **gratuita y local-first**. Se abre desde [Wrbycker Agent Lab](../index.html) y se publica con GitHub Pages en `/app/`.

## Módulos reales

- **Resumen:** métricas de tareas, ideas, prompts y personajes; búsqueda global local por los cinco módulos.
- **Tareas:** crear, cambiar estado, filtrar y eliminar.
- **Ideas:** almacenar, buscar y eliminar ideas.
- **Prompt Studio:** plantillas libres y tres ejemplos; combinación de variables, copia y exportación de texto.
- **Plantillas** permite consultar las plantillas guardadas y abrirlas en el mismo editor de Prompt Studio. No se duplica la colección.
- **Personajes:** ficha maestra con personalidad, apariencia, rol y escenario; edición y exportación Markdown.
- **Workflows:** dos reglas manuales para convertir el último registro de ideas en tarea o viceversa. No hay agente autónomo ni ejecución en segundo plano.
- **Archivos:** análisis de tamaño, líneas, palabras y vista previa de un archivo de texto de hasta 256 KB, sin subirlo a servidores.
- **Configuración:** respaldos JSON con validación, vista previa de las cantidades por módulo antes de confirmar su restauración y borrado local con doble confirmación. Restaurar **reemplaza** los datos, no los fusiona.
- **PWA:** recursos estáticos para uso sin conexión tras una primera visita en línea; requiere HTTPS y navegador compatible.

## Privacidad y límites

Datos guardados con `localStorage` únicamente en el navegador/dispositivo, no sincronizados. No hay login, pagos, cuentas, seguimiento ni llamadas a OpenAI desde esta aplicación. Borrar el almacenamiento del sitio o cambiar de dispositivo puede perder datos: **exporta respaldos regularmente**. No almacenes información confidencial en equipos compartidos. Importaciones JSON limitadas a 1 MB, con máximo de 300 registros por sección.

La app no ejecuta el código Python ni ofrece MCP, AG-UI, modelos generativos ni tareas automáticas persistentes. Para operaciones de IA mediante API usa separadamente la CLI Python (puede generar cargos).

[Lista de comprobación para Android y criterios de la Etapa 6](QA.md)

## Desarrollo y pruebas

No hay dependencias npm. Abre `index.html` localmente para probar la interfaz; para probar instalación PWA, usa GitHub Pages o un servidor HTTPS.

```bash
node --test tests/test_app_logic.cjs
node --check docs/app/app.js
node --check docs/app/logic.js
node --check docs/app/sw.js
python -m unittest discover -s tests -v
```

Los tests JavaScript se encuentran en `tests/` de la raíz del repositorio.

## Arquitectura

`logic.js` concentra validación, modelos de datos, plantillas y reglas y también puede ejecutarse con Node para pruebas. `app.js` solo controla formularios, interfaz y almacenamiento. `sw.js` almacena los recursos estáticos de la aplicación para uso sin conexión, sin ejecutar tareas programadas. `manifest.webmanifest` habilita el modo instalable.

## Interfaz V2 y caché v18

La bienvenida aparece al abrir la raíz sin datos guardados ni un destino explícito. «Comenzar a trabajar» lleva a `#overview`. Si aún no se ha guardado nada, la bienvenida puede reaparecer en una visita nueva a la raíz. Configuración permite volver a abrirla. No se escribe una preferencia al iniciar.

El botón ◐ y Configuración permiten alternar entre rojo y violeta. La preferencia se guarda por separado en el navegador. Los accesos de inicio a Exportar e Importar utilizan los controles de respaldo existentes.

La barra inferior ofrece Inicio, Tareas, Ideas y Más. Los ocho destinos están en Más. El progreso muestra tareas terminadas entre el total. «Buscar y ver resumen» conserva la búsqueda global, los contadores y la actividad reciente. El logotipo abre la Puerta.

Tras guardar una conversión manual, el mismo flujo y origen quedan bloqueados durante 1,6 segundos. «Repetir» solicita confirmación explícita. El bloqueo vive en la pestaña y se libera al cambiar de origen. La aplicación conserva la detección de modificaciones simultáneas entre pestañas.

Las dos rutas usan los mismos scripts y estilos. La revisión de CSS y JS evita que el worker v17 entregue esos archivos antiguos junto con HTML V2. El worker v18 guarda el logotipo oficial y los recursos necesarios antes de activarse. El identificador, el alcance, la ruta de inicio y los iconos de instalación se conservan.

Con Playwright para Python y Chromium disponibles, `python tests/control_center_browser.py` comprueba las dos rutas en perfiles aislados de un servidor local temporal. Se puede indicar el ejecutable mediante `CHROMIUM_BIN`. Esta prueba adicional es independiente de las pruebas de Node y de la matriz de Python.

La clave `wrbycker.control-center.v1` y el esquema JSON 1 se conservan. Si otra pestaña modificó los registros, vuelve a abrir la vista antes de editar. Un contenido local ilegible se protege frente a escrituras normales. La aplicación evita que una colección crezca más allá del límite de importación de 1 MB. Si una colección anterior ya lo supera, se puede consultar y exportar, pero el importador mantiene su límite. Conserva ese archivo y comprueba su tamaño antes de plantear una restauración.

[Separación de responsabilidades y límites del almacenamiento](../ECOSYSTEM.md).

---

![WrBycker · Filosofía de creación. Creamos desde ambos lados de la experiencia. Construimos como desarrolladores, experimentamos como usuarios y perfeccionamos hasta encontrar el equilibrio entre intención, funcionalidad y satisfacción. Una filosofía. Múltiples formas de crear. Created by Jael · WrBycker](../brand/firma-wrbycker.svg)
