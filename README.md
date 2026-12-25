<p align="center"><img src="./assets/cover-control-center.png" alt="Control Center. Guía, plantillas y orden local en tu navegador" width="100%"></p>

# wrbycker Control Center

<p align="center">
  <a href="https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/">Abrir Control Center</a> ·
  <a href="#inicio-rápido">Inicio rápido</a> ·
  <a href="https://sites.google.com/view/wrbycker">Puerta principal</a> ·
  <a href="#english">English</a>
</p>

[Licencia MIT](./LICENSE) · Código abierto

**La ayuda, la guía y las herramientas para que cualquier persona pueda empezar sola: organiza tareas e ideas, crea prompts y fichas de personajes y respalda tus datos.** Proyecto independiente y gratuito de Jael · WrBycker.

Control Center está pensado para quien quiere empezar. No necesitas cuenta, servidor ni conocimientos técnicos: la única inversión es querer hacerlo.

## Inicio rápido

1. Abre [Control Center](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/) en tu navegador.
2. Crea tu primera tarea o anota una idea.
3. Usa Prompt Studio para armar tus prompts y Personajes para crear tus fichas.
4. Exporta un respaldo JSON desde Configuración y guárdalo.

Si tu navegador lo permite, puedes instalarlo como aplicación (PWA).

## Qué incluye

- **Tareas e ideas**: crea, organiza, filtra y busca.
- **Prompt Studio**: plantillas y variables para construir prompts y copiarlos o exportarlos.
- **Personajes**: fichas maestras con personalidad, apariencia, rol y escenario, exportables en Markdown.
- **Workflows manuales**: convierte ideas en tareas, o tareas en ideas, con reglas que tú controlas.
- **Archivos**: analiza archivos de texto en tu propio dispositivo, sin subirlos a ningún servidor.
- **Respaldos JSON**: exporta y restaura tus datos cuando quieras.

## Privacidad

Tus datos se guardan solo en tu navegador. No hay cuentas, pagos ni seguimiento. Como no hay sincronización entre dispositivos, exporta respaldos con regularidad.

## English

wrbycker Control Center is a free, local-first web app by WrBycker. It gives you the help, guidance and tools to get started on your own: tasks, ideas, Prompt Studio, character sheets, manual workflows and JSON backups. Your data stays in your browser, with no account required.

## Desarrollo

```bash
node --test tests/test_app_logic.cjs
python -m unittest discover -s tests -v
```

---

<p align="center"><img src="./assets/wrbycker-filosofia-footer.png" alt="WrBycker · Filosofía de creación. Creamos desde ambos lados de la experiencia. Una filosofía. Múltiples formas de crear. Created by Jael · WrBycker" width="100%"></p>
