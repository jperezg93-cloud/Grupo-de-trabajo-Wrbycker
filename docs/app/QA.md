# wrbycker Control Center · Aceptación

## Prueba de actualización en perfil aislado

1. En v1.2.0, crear una tarea, una idea, una plantilla, un personaje y una regla manual. Exportar JSON y conservar la copia fuera del navegador.
2. Abrir V2 en el mismo origen y perfil. Comprobar que se muestra Inicio, que las cinco colecciones permanecen y que una nueva exportación coincide con la anterior. Probar por separado `/app/` y `/docs/app/`.
3. En un perfil nuevo, revisar los siete apartados de ayuda, comenzar y volver a la bienvenida desde Configuración. Verificar que la barra deje visible la firma al terminar el desplazamiento.
4. En Más, recorrer las herramientas con teclado. Comprobar el foco, Escape, el cierre por toque exterior y el retorno al botón de apertura. Abrir `#templates` y comprobar que llega a Prompt Studio con las plantillas guardadas.
5. Ejecutar una conversión y pulsar varias veces seguidas. Debe aparecer un solo registro con el aviso arriba del panel. Esperar a que se habilite Repetir. Cancelar, verificar los contadores y luego confirmar una repetición. Cambiar el registro de origen y repetir en sentido inverso.
6. En el perfil de prueba, intentar importar un archivo inválido. Cancelar la vista previa de un respaldo anterior y comprobar que no haya escrituras. Confirmar el reemplazo solo con datos de laboratorio y comparar la exportación.
7. Comprobar el estado sin conexión en Configuración. Cerrar, cortar la red y volver a abrir. Verificar logo, datos, edición y respaldo. No limpiar almacenamiento para actualizar.
8. En Android físico queda por comprobar la instalación o actualización desde el navegador, el arranque desde el icono en modo avión, el teclado virtual, los gestos, las áreas seguras y TalkBack.

La prueba opcional de navegador se describe en [README.md](README.md). Los resultados históricos que siguen corresponden a versiones anteriores.

# wrbycker Control Center — verificación de la versión 1.2.0

## Alcance gratuito

La versión 1.0 fue la base verificada en Android. La versión 1.1 añade búsqueda global y vista previa comparativa de respaldos. Es una aplicación web estática en `/app/`. Incluye ocho áreas operativas: resumen, tareas, ideas, Prompt Studio, personajes, workflows manuales, archivos y configuración. **No incorpora IA en la web** ni requiere dominio propio, servidor, API key, cuenta nueva o suscripción.

Los datos viven en `localStorage` del navegador de ese dispositivo. No se sincronizan automáticamente. Si se borran los datos del sitio o se cambia de navegador, pueden perderse; existe exportación e importación JSON validada para respaldos.

## Qué validan las pruebas automáticas

- Python `unittest`: herramientas del agente local, autorización para notas, límites de rutas y auditoría.
- Node `node --test`: modelos de datos, importación segura, formatos de prompts, fichas de personajes, reglas locales, manifest, iconos y ausencia de scripts externos en la app.
- Comprobación de sintaxis del JavaScript y validación de web en GitHub Actions.
- Validación de las entradas de Pages, los recursos compartidos y los dos scopes en HTTPS.

Las pruebas automáticas **no equivalen** a una auditoría de seguridad externa ni sustituyen las pruebas de uso en un celular real.

## Pruebas de aceptación en Android (manuales)

1. Abre la URL pública `https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/` en Chrome.
2. Añade dos tareas, cambia su estado y prueba los filtros.
3. Guarda una idea, búscala y verifica que aparezca en el resumen.
4. Crea una plantilla de Prompt Studio, rellena variables y prueba copiar y descargar .txt.
5. Crea una ficha de personaje, edítala y exporta Markdown.
6. Registra un workflow `Idea → Tarea`, ejecútalo y confirma el nuevo registro.
7. Selecciona un archivo `.txt` pequeño desde tu dispositivo y comprueba el informe local.
8. Exporta un respaldo JSON. Si no quieres perder datos reales, usa un navegador de prueba o perfil separado para validar restauración y borrado.
9. Cierra y abre el navegador: comprueba que tareas, ideas, plantillas, personajes y flujos persisten.
10. Si Chrome lo ofrece, elige «Instalar aplicación» o «Agregar a pantalla principal». Ábrela instalada.
11. Tras una primera visita en línea y carga completa de recursos, activa modo avión y revisa que el panel pueda abrirse desde su icono. La disponibilidad sin conexión depende del navegador y de que el servicio de caché se haya instalado correctamente.
12. Comprueba visualización vertical, orientación horizontal, teclado y controles táctiles.

## Criterios para considerar la Etapa 6 cerrada

- [x] Código v1.0 implementado con almacenamiento local y sin dependencias comerciales.
- [x] Iconos PNG 192/512, manifest y caché offline para PWA.
- [x] Tests de modelos y políticas automatizados.
- [x] Documentación y enlaces desde sitio público.
- [x] Validación manual de las funciones principales en el Android del propietario (22 de octubre de 2026).
- [x] Confirmación de instalación y apertura de la PWA sin conexión en ese dispositivo (22 de octubre de 2026).

**Alcance exacto de la validación manual:** se verificaron mediante capturas reales: creación y persistencia de una tarea pendiente, creación de una idea, plantilla de prompt y exportación .txt, creación y exportación Markdown de una ficha, ejecución manual de Idea → Tarea (aumentó el número de tareas de 1 a 2), importación y restauración de un respaldo JSON, instalación de PWA y apertura con modo avión mostrando datos guardados, y análisis de un archivo .txt (137 bytes, 1 línea, 18 palabras, 134 caracteres). La aplicación indicó «Acceso sin conexión preparado ✓» y «Respaldo restaurado correctamente».

**Cobertura pendiente, no bloqueante para la aceptación funcional principal:** completar tareas y probar todos sus filtros, comprobar búsqueda de ideas, edición de fichas, restauración de respaldos con datos conflictivos, borrado destructivo, pruebas en orientación horizontal y otros dispositivos/navegadores. La aceptación de funciones observadas **no** implica auditoría de seguridad, sincronización entre equipos ni disponibilidad de servicios remotos.

## Futuro, fuera del presupuesto cero

La conexión con modelos comerciales de IA, la operación permanente de agentes remotos, una base de datos sincronizada entre dispositivos y una plataforma SaaS con usuarios requieren evaluar servicios/recursos y sus límites. El servidor MCP local y la CLI Python son componentes técnicos distintos, no funciones ejecutables dentro de GitHub Pages.

**GitHub Pages es un alojamiento de archivos estáticos, no un servidor Python.**


## Fallo observado y corrección offline (v1.0.1)

**Observación en Android:** con modo avión activo, el icono de la PWA se quedó en la pantalla de inicio. Instalar la aplicación no confirma que los archivos se hayan guardado para funcionar sin conexión.

**Corrección implementada:** ambos destinos de GitHub Pages, `/app/` y `/docs/app/`, ahora incluyen una aplicación completa con su propio service worker. El arranque `index.html` ya no depende de una redirección en el modo de publicación desde la raíz. El worker precarga HTML, CSS, JavaScript y manifest **antes de activarse**, y responde a la navegación con ese HTML cacheado. Se incorporaron pruebas de arranque simulado sin red.

**Cómo probar sin arriesgar datos:**

1. Vuelve a activar Wi‑Fi y abre la app instalada al menos una vez mientras hay conexión.
2. Entra a **Configuración → Estado del producto** y comprueba el mensaje **«Acceso sin conexión preparado ✓»**. Si no aparece, no continúes con la prueba offline.
3. En Configuración, exporta un respaldo JSON. No borres datos ni reinstales para probar.
4. Cierra por completo la app, activa modo avión sin Wi‑Fi y vuelve a abrirla desde su icono.
5. Comprueba que la tarea de prueba y las demás funciones siguen visibles.

Si el icono sigue mostrando únicamente la pantalla de arranque, abre con conexión la dirección explícita `https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/index.html`. Evita borrar los datos del sitio o desinstalar sin un respaldo: las notas, tareas y personajes solo están en el almacenamiento local.

Una prueba de Node simula el service worker con red deshabilitada para ambas estructuras de publicación. No reemplaza la aceptación final con un Android real.

## Regresión de la consolidación

El propietario confirmó «Más» en la versión anterior con caché v16. Esa confirmación corresponde a la instalación previa. En la consolidación se probó con Chromium y perfiles de prueba independientes.

1. Abrir Resumen en móvil. Probar «Abrir Prompt Studio» y volver a Inicio.
2. Abrir y cerrar «Más» por toque externo y Escape. Entrar en Prompt Studio, Workflows, Análisis de texto y Configuración. Verificar que el menú se cierre en cada destino.
3. Revisar Tareas, Ideas y Personajes. En escritorio recorrer las ocho secciones desde la barra lateral.
4. Con datos ficticios, comprobar guardado, búsqueda global, análisis de un archivo de prueba y exportación de las cinco colecciones. Verificar la persistencia al actualizar y recargar sin conexión.
5. Con internet, abrir la Puerta desde Resumen en móvil y desde la barra superior en escritorio. Verificar el acceso a Universe sin transferencia de registros.

Queda pendiente la comprobación en el teléfono físico tras esta publicación. Para conservar los datos, no borrar el almacenamiento ni restaurar archivos durante la verificación.
