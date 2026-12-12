# Publicación y recuperación de WrBycker

## Origen y rutas

En `Grupo-de-trabajo-Wrbycker`, GitHub Pages publica la raíz de `main` mediante el proceso automático **pages build and deployment**. El flujo adicional **Deploy Wrbycker Site** queda como respaldo manual desde `main`. Publica las mismas rutas web. Antes ambos procesos competían al integrar cambios y uno de ellos publicaba solo `docs/`, por lo que el orden podía dejar rutas distintas en producción.

Las entradas de la raíz conservan direcciones históricas. La Puerta redirige a `docs/puerta/`. La ruta instalada `app/` no redirige. Sirve su propio HTML y manifest, y carga los recursos compartidos de `docs/app/`. Mantener `docs/app/` para instalaciones anteriores. No publicar solo `docs/` ni mover las rutas. La raíz del repositorio es pública, incluidos los archivos de desarrollo. Excluir siempre datos de usuario, credenciales y archivos de entorno del control de versiones.

En `wrbycker-universe`, **Deploy Universe to GitHub Pages** valida cada solicitud a `main`. Solo publica al integrar en `main` o al lanzar manualmente desde esa rama. El paquete contiene la portada, el manifest, el worker y los recursos de Universe.

## Antes de integrar

1. Registrar el SHA vigente de cada `main` y trabajar en una rama independiente.
2. Desde la raíz del primer repositorio ejecutar lo siguiente.

   ```sh
   python3 -m unittest discover -s tests -v
   node --test tests/test_app_logic.cjs
   for file in docs/main.js docs/app/*.js app/sw.js; do node --check "$file" || exit 1; done
   ```

3. En Universe ejecutar `node --test tests/site.cjs`, `node --check assets/app.js` y `node --check sw.js`.
4. Servir los dos sitios por HTTPS bajo sus nombres de proyecto. Probar ambas direcciones de Control Center, navegación de ida y vuelta desde la Puerta, las cuatro secciones de Universe y las [pruebas móviles](app/QA.md). Usar datos de prueba en un perfil aislado.
5. Revisar el diff, comprobar las ejecuciones del SHA propuesto e integrar por solicitud. Si la base avanzó, revisar la diferencia y repetir la validación.

## Verificación posterior

Esperar a que Pages confirme el commit integrado. Comprobar el documento final, los recursos, el manifest, los iconos y los enlaces, además del código HTTP. Comparar los archivos servidos con el árbol integrado. Comprobar los tres destinos de [Ecosistema](ECOSYSTEM.md), el retorno, «Más» y el arranque sin conexión. Los workers deben actualizarse con internet. Si se cambia el contenido precargado, revisar la versión de caché y su comprobación en la interfaz.

## Recuperación

Antes de la consolidación del 12 de diciembre de 2026 se creó `recuperacion/pre-consolidacion-20261212` en ambos repositorios.

| Repositorio | Commit previo |
| --- | --- |
| Grupo-de-trabajo-Wrbycker | `a5add03f006bc19ee471fe5bd31681cb5fae2757` |
| wrbycker-universe | `9c195d8352c0a9f1d5290ea397a43e2790a55f37` |

Si un despliegue falla, recuperar solo el repositorio afectado. Crear una rama desde la versión actual de `main` y revertir el merge de consolidación conservando el primer padre. Sustituir la variable por el SHA del merge que muestra la solicitud integrada.

```sh
git fetch origin
git switch -c revertir-consolidacion origin/main
git revert -m 1 "$SHA_DEL_MERGE"
git diff --stat origin/recuperacion/pre-consolidacion-20261212 HEAD
```

Si hubo cambios posteriores, preservar esos cambios y revisar los conflictos. Ejecutar las pruebas disponibles de la revisión recuperada y verificar las rutas antes de enviar la rama e integrar la reversión. Una reversión completa del primer sitio también recupera la configuración anterior de dos despliegues. Vigilar ambas ejecuciones y comprobar el artefacto final. Nunca forzar `main`, borrar el historial ni desinstalar las PWA.

Git recupera código y archivos públicos. Los datos locales no están en Git. No limpiar almacenamiento. Una restauración JSON requiere respaldo previo y confirmación del propietario porque reemplaza las colecciones locales.
