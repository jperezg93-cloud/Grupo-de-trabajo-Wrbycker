"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const D = require("../docs/app/logic.js");

const shared = path.resolve(__dirname, "../docs/app");
const now = "2026-10-22T10:00:00.000Z";
const task = (id = "task-1") => ({ id, createdAt: now, title: "Probar app", detail: "en el móvil", status: "pending" });
const idea = (id = "idea-1") => ({ id, createdAt: now, title: "Módulo nuevo", detail: "Agregar una sección." });
const flow = (kind, id) => ({ id, title: "Regla de conversión", kind, createdAt: now });

test("blank returns separate empty lists", () => {
  const a = D.blank(); const b = D.blank();
  a.tasks.push(task());
  assert.equal(b.tasks.length, 0);
  assert.equal(a.version, 1);
});

test("accepts complete valid local backup", () => {
  const a = D.blank();
  a.tasks.push(task());
  a.ideas.push(idea());
  assert.deepEqual(D.parseBackup(JSON.stringify(a)), a);
});

test("rejects malformed, legacy and oversized JSON", () => {
  assert.equal(D.parseBackup("{ broken"), null);
  assert.equal(D.parseBackup("{}"), null);
  assert.equal(D.parseBackup("x".repeat(D.MAX_IMPORT_BYTES + 1)), null);
});

test("rejects duplicate ids even across modules", () => {
  const a = D.blank();
  a.tasks.push(task("same"));
  a.ideas.push(idea("same"));
  assert.equal(D.validateData(a), null);
});

test("rejects too many records", () => {
  const a = D.blank();
  a.tasks = Array.from({ length: D.MAX_ITEMS + 1 }, (_, i) => task("item_" + i));
  assert.equal(D.validateData(a), null);
});

test("rejects task with forbidden status", () => {
  const a = D.blank();
  a.tasks.push({ ...task(), status: "execute-shell" });
  assert.equal(D.validateData(a), null);
});

test("rejects missing text, overlong text and malicious record identifiers", () => {
  const a = D.blank();
  a.ideas.push({ ...idea(), title: " " });
  assert.equal(D.validateData(a), null);
  a.ideas[0] = { ...idea(), detail: "a".repeat(3001) };
  assert.equal(D.validateData(a), null);
  a.ideas[0] = { ...idea(), id: "<img onerror=alert(1)>" };
  assert.equal(D.validateData(a), null);
});

test("removes unknown object fields when validating an import", () => {
  const a = D.blank();
  a.tasks.push({ ...task(), suspicious: "ignored" });
  assert.deepEqual(D.validateData(a).tasks, [task()]);
});

test("retains only allowed prompt variable names", () => {
  const out = D.promptFromTemplate("Hola {{nombre}}, {{formato}} / {{clave}} / {{ nombre }}", {
    nombre: "Wrbycker", formato: "9:16", clave: "EXPOSED"
  });
  assert.equal(out, "Hola Wrbycker, 9:16 / {{clave}} / Wrbycker");
  assert.equal(out.includes("EXPOSED"), false);
});

test("empty prompt variables keep a clean preview without broken labels", () => {
  const empty = D.promptFromTemplate(D.DEFAULT_PROMPTS[0].template, {});
  assert.equal(empty.includes("Composición: ."), false);
  assert.equal(empty.includes("Objetivo: ."), false);
  assert.equal(empty.includes("Estilo: ."), false);
  assert.ok(empty.includes("[nombre]"));
  assert.ok(empty.includes("[formato]"));
  const partial = D.promptFromTemplate("Composición: {{formato}}. Objetivo: {{objetivo}}.", { formato: "9:16" });
  assert.equal(partial, "Composición: 9:16. Objetivo: [objetivo].");
  assert.equal(D.tidyPrompt("Composición: .  Objetivo:  ."), "Composición: Objetivo:");
});

test("idea search folds accents so tecnologia finds tecnología", () => {
  assert.equal(D.foldText("tecnología"), "tecnologia");
  assert.equal(D.foldText("FOTOGRAFÍA"), "fotografia");
  const haystack = D.foldText("Tecnología aplicada");
  assert.equal(haystack.includes(D.foldText("tecnologia")), true);
});

test("rejects oversized or unusable prompts", () => {
  assert.equal(D.promptFromTemplate("a".repeat(5001), {}), "");
  assert.equal(D.promptFromTemplate(null, {}), "");
});

test("character master export keeps profile fields", () => {
  const c = { id: "c1", title: "Yori", createdAt: now, age: "29 años",
    role: "Asistente", persona: "Serena", appearance: "Ojos azules", scenario: "Una oficina" };
  const out = D.characterToMarkdown(c);
  for (const phrase of ["# Yori", "29 años", "Asistente", "Serena", "Ojos azules", "Una oficina"]) {
    assert.ok(out.includes(phrase));
  }
});

test("character export rejects invalid records", () => {
  assert.equal(D.characterToMarkdown({ title: "Incomplete" }), "");
});

test("manual flow converts most recent idea to pending task", () => {
  const a = D.blank();
  a.ideas.push(idea("i1"), { ...idea("i2"), title: "Última idea" });
  a.workflows.push(flow("idea_to_task", "f1"));
  const next = D.runWorkflow(a, "f1", "t2", now);
  assert.equal(next.tasks.length, 1);
  assert.equal(next.tasks[0].title, "Última idea");
  assert.equal(next.tasks[0].status, "pending");
  assert.equal(a.tasks.length, 0);
});

test("manual flow converts latest task to idea", () => {
  const a = D.blank();
  a.tasks.push(task());
  a.workflows.push(flow("task_to_idea", "f1"));
  const next = D.runWorkflow(a, "f1", "i2", now);
  assert.equal(next.ideas.length, 1);
  assert.equal(next.ideas[0].detail, "en el móvil");
});

test("manual flows cannot run without sources or with invalid IDs", () => {
  const a = D.blank();
  a.workflows.push(flow("idea_to_task", "f1"));
  assert.equal(D.runWorkflow(a, "f1", "x", now), null);
  a.ideas.push(idea());
  assert.equal(D.runWorkflow(a, "f1", "<bad>", now), null);
});

test("rejects unsafe workflow operations", () => {
  const a = D.blank();
  a.workflows.push(flow("shell_command", "f1"));
  assert.equal(D.validateData(a), null);
});

test("local file report counts words, lines and bytes", () => {
  assert.deepEqual(D.textFileStats("hola mundo\nsegunda línea", 24), {
    bytes: 24, characters: 24, lines: 2, words: 4
  });
  assert.deepEqual(D.textFileStats("", 0), {
    bytes: 0, characters: 0, lines: 0, words: 0
  });
});

test("rejects invalid file summaries", () => {
  assert.equal(D.textFileStats(null, 0), null);
  assert.equal(D.textFileStats("hola", -1), null);
});

test("both launch paths provide installable manifests and real shell entrypoints", () => {
  for (const relative of ["../docs/app", "../app"]) {
    const root = path.join(__dirname, relative);
    const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
    assert.equal(m.start_url, "./index.html");
    assert.equal(m.scope, "./");
    assert.equal(m.display, "standalone");
    assert.equal(m.id, "./");
    const entry = fs.readFileSync(path.join(root, "index.html"), "utf8");
    assert.ok(entry.includes("wrbycker Control Center"));
    assert.equal(entry.includes("WrBycker Control Center"), false);
    assert.equal(m.name, "wrbycker Control Center");
    assert.ok(!entry.includes('http-equiv="refresh"'), "PWA launch must not redirect");
    for (const icon of m.icons) {
      const target = path.resolve(root, icon.src);
      assert.ok(fs.existsSync(target), target + " missing");
      const bytes = fs.readFileSync(target);
      if (icon.type === "image/png") assert.equal(bytes.subarray(1, 4).toString("ascii"), "PNG");
      else if (icon.type === "image/svg+xml") assert.ok(bytes.toString("utf8").startsWith("<svg"));
      else assert.fail("Unsupported icon MIME: " + icon.type);
    }
  }
});

test("each offline worker can launch without any network, on both installed paths", async () => {
  const vm = require("node:vm");
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const scope = "https://example.org/Grupo-de-trabajo-Wrbycker/" + folder + "/";
    const handlers = {};
    const stored = new Map();
    const cache = {
      addAll: async (urls) => { for (const url of urls) await cache.add(url); },
      add: async (url) => {
        url = url.url || url;
        const target = path.join(__dirname, "..", new URL(url).pathname
          .split("/Grupo-de-trabajo-Wrbycker/")[1]);
        if (!fs.existsSync(target)) throw new Error("asset unavailable: " + url);
        stored.set(url, { text: () => fs.promises.readFile(target, "utf8"),
                          ok: true, type: "basic", clone() { return this; } });
      },
      match: async (url) => stored.get(typeof url === "string" ? url : url.url),
      put: async (url, response) => stored.set(url.url || url, response),
    };
    const caches = {
      open: async () => cache,
      keys: async () => ["legacy-other-app-cache"],
      delete: async () => true,
    };
    const self = {
      registration: { scope }, location: { origin: "https://example.org" },
      addEventListener: (name, cb) => { handlers[name] = cb; },
      skipWaiting: async () => true, clients: { claim: async () => true },
    };
    const context = vm.createContext({
      self, caches, URL, Promise, Request, fetch: async () => { throw Error("Network offline"); },
      importScripts(src) {
        const worker = path.resolve(root, src);
        assert.equal(worker, path.join(shared, "sw.js"));
        vm.runInContext(fs.readFileSync(worker, "utf8"), context);
      },
    });
    vm.runInContext(fs.readFileSync(path.join(root, "sw.js"), "utf8"), context);
    for (const url of [scope + "private.json", scope + "app.js?secret=1", "https://example.org/wrbycker-universe/"]) {
      handlers.fetch({request: {method: "GET", url}, respondWith() { assert.fail("unexpected cache access"); }});
    }
    let install;
    handlers.install({ waitUntil(p) { install = p; } });
    await install;
    let activate;
    handlers.activate({ waitUntil(p) { activate = p; } });
    await activate;
    let reply;
    handlers.fetch({
      request: { method: "GET", url: scope, mode: "navigate" },
      respondWith(p) { reply = p; },
    });
    const offlinePage = await reply;
    const html = await offlinePage.text();
    assert.ok(html.includes('app.js?v=24"'), folder + " should open offline");
    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js|svg|jpg|png)(?:\?v=24)?)"/g)].map((m) => m[1]);
    assert.equal(assets.length, 7);
    for (const name of assets) {
      assert.ok(stored.has(new URL(name, scope).href), "not precached: " + name);
      let assetResponse;
      handlers.fetch({
        request: { method: "GET", url: new URL(name, scope).href, mode: "no-cors" },
        respondWith(p) { assetResponse = p; },
      });
      assert.ok((await (await assetResponse).text()).length > 200,
        folder + " " + name + " should be cached");
    }
  }
});

test("the app avoids network requests to model APIs", () => {
  const src = fs.readFileSync(path.join(__dirname, "../docs/app/app.js"), "utf8");
  const service = fs.readFileSync(path.join(__dirname, "../docs/app/sw.js"), "utf8");
  assert.equal(src.includes("api.openai.com"), false);
  assert.equal(src.includes("XMLHttpRequest"), false);
  assert.equal(service.includes("api.openai.com"), false);
});

test("only textContent is used for imported user content", () => {
  const src = fs.readFileSync(path.join(__dirname, "../docs/app/app.js"), "utf8");
  assert.equal(src.includes(".innerHTML"), false);
  assert.equal(src.includes(".outerHTML"), false);
  assert.equal(src.includes("eval("), false);
});

test("tools plus overview are present and have nav entries", () => {
  const html = fs.readFileSync(path.join(__dirname, "../docs/app/index.html"), "utf8");
  for (const view of ["overview", "tasks", "ideas", "prompts", "characters", "flows", "workspace", "settings"]) {
    assert.ok(html.includes('id="view-' + view + '"'));
    assert.ok(html.includes('data-view="' + view + '"'));
  }
  assert.ok(html.includes('id="view-templates"'));
  assert.ok(html.includes('id="template-list"'));
  assert.equal(html.includes('data-view="templates"'), false);
  assert.ok(html.includes("Análisis de texto"));
  assert.equal(html.includes(">Archivos<"), false);
});

test("bundled app does not use third-party scripts", () => {
  const html = fs.readFileSync(path.join(__dirname, "../docs/app/index.html"), "utf8");
  assert.equal(/<script[^>]+src=["']https?:\/\//.test(html), false);
  assert.ok(html.includes('src="logic.js"'));
  assert.ok(html.includes('src="app.js?v=24"'));
});

test("JSON restore control has one visible accessible picker in both builds", () => {
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(shared, "app.css"), "utf8");
    assert.equal((html.match(/id="import-data"/g) || []).length, 1);
    assert.ok(html.includes('for="import-data" class="file-label"'));
    assert.ok(html.includes('aria-describedby="import-help"'));
    assert.ok(css.includes("#import-data { position: absolute;"));
    assert.ok(css.includes("#import-data:focus-visible + .file-label"));
    assert.equal(html.includes('onclick="'), false);
  }
});

test("text analysis file picker is a visible Spanish control in both builds", () => {
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(shared, "app.css"), "utf8");
    assert.equal((html.match(/id="inspect-file"/g) || []).length, 1);
    assert.ok(html.includes('for="inspect-file" class="file-label"'));
    assert.ok(html.includes("Seleccionar archivo de texto"));
    assert.equal(html.includes("Choose File"), false);
    assert.ok(css.includes("#inspect-file { position: absolute;"));
    assert.ok(css.includes("#inspect-file:focus-visible + .file-label"));
    assert.ok(css.includes("scrollbar-color: rgba(155, 117, 239, .42) #0B0E19"));
    assert.equal(html.includes('onclick="'), false);
  }
});

test("offline app and readiness check use the current v24 cache", () => {
  const sw = fs.readFileSync(path.join(shared, "sw.js"), "utf8");
  const js = fs.readFileSync(path.join(shared, "app.js"), "utf8");
  assert.ok(sw.includes('const CACHE = PREFIX + "v24";'));
  assert.ok(js.includes('"-v24"'));
});

test("Spanish item counters use singular and plural correctly", () => {
  for(const [number, singular, plural, expected] of [
    [0,"idea","ideas","0 ideas"],[1,"idea","ideas","1 idea"],[2,"idea","ideas","2 ideas"],
    [1,"flujo","flujos","1 flujo"],[3,"flujo","flujos","3 flujos"],
    [1,"personaje","personajes","1 personaje"],
    [1,"plantilla guardada","plantillas guardadas","1 plantilla guardada"]
  ]) assert.equal(D.countLabel(number, singular, plural), expected);
  assert.equal(D.countLabel(-1,"tarea","tareas"), "");
});

test("the shared UI calls the tested count formatter", () => {
  const src = fs.readFileSync(path.join(shared, "app.js"),"utf8");
  for(const type of ["tasks","ideas","prompts","characters","workflows"])
    assert.ok(src.includes("D.countLabel(model."+type+".length"),type);
});

test("both PWA manifests use the approved PNG launcher icons with correct native dimensions", () => {
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
    assert.equal(manifest.icons.length, 2);
    for (const dimension of [192,512]) {
      const icon = manifest.icons.find((entry) => entry.sizes === dimension + "x" + dimension);
      assert.ok(icon, folder + " icon " + dimension);
      assert.equal(icon.type, "image/png");
      assert.ok(icon.purpose.includes("maskable"));
      const buffer = fs.readFileSync(path.resolve(root, icon.src));
      assert.equal(buffer.subarray(1, 4).toString("ascii"), "PNG");
      assert.equal(buffer.readUInt32BE(16), dimension);
      assert.equal(buffer.readUInt32BE(20), dimension);
    }
    assert.equal(manifest.start_url, "./index.html");
    assert.equal(manifest.scope, "./");
    assert.equal(manifest.id, "./");
    const sw = fs.readFileSync(path.join(shared, "sw.js"), "utf8");
    assert.ok(sw.includes("wb-icon-192-v2.png"));
    assert.ok(sw.includes("wb-icon-512-v2.png"));
    for (const icon of manifest.icons) {
      assert.match(icon.src, /wb-icon-(192|512)-v2\.png$/, "new URL is required for Chrome's icon refresh");
    }
    assert.ok(sw.includes("wrbycker.jpg"));
  }
});


test("global search finds tasks, ideas, prompts, characters and flows without altering data", () => {
  const data = D.blank();
  data.tasks.push({ ...task("task_search"), title: "Revisar módulo" });
  data.ideas.push({ ...idea("idea_search"), title: "Fotografía natural" });
  data.prompts.push({ id: "prompt_search", title: "Foto de estudio", createdAt: now,
    template: "Ilumina de manera natural a {{nombre}}" });
  data.characters.push({ id: "char_search", title: "Yori", createdAt: now,
    age: "29", role: "Asistente", persona: "Serena", appearance: "Ojos azules",
    scenario: "Oficina" });
  data.workflows.push(flow("idea_to_task", "flow_search"));
  const before = JSON.stringify(data);
  assert.equal(D.searchRecords(data, "FOTOGRAFIA")[0].type, "ideas");
  assert.equal(D.searchRecords(data, "serena")[0].type, "characters");
  assert.equal(D.searchRecords(data, "ilumina")[0].type, "prompts");
  assert.equal(D.searchRecords(data, "módulo")[0].type, "tasks");
  assert.equal(D.searchRecords(data, "regla")[0].type, "workflows");
  assert.equal(D.searchRecords(data, "inexistente").length, 0);
  assert.equal(D.searchRecords(data, "").length, 0);
  assert.equal(D.searchRecords(data, "x".repeat(121)).length, 0);
  assert.equal(D.searchRecords(data, "yori", -1).length, 0);
  assert.equal(JSON.stringify(data), before);
});

test("global search is bundled in both launch paths without changing stored schema", () => {
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
    const js = fs.readFileSync(path.join(shared, "app.js"),"utf8");
    const logic = fs.readFileSync(path.join(shared, "logic.js"),"utf8");
    const css = fs.readFileSync(path.join(shared, "app.css"),"utf8");
    assert.equal((html.match(/id="global-search-input"/g)||[]).length, 1);
    assert.ok(html.includes('id="global-search-results"'));
    assert.ok(html.includes('aria-live="polite"'));
    assert.ok(html.includes('href="https://jperezg93-cloud.github.io/Wrbycker/"'), "official brand gateway must be linked");
    assert.ok(html.includes("wrbycker Control Center"));
    assert.equal(html.includes("Control Center V2"), false);
    assert.ok(js.includes("D.searchRecords(model, query, 25)"));
    assert.ok(js.includes("D.foldText"));
    assert.ok(js.includes('$("#global-search-input").addEventListener("input", searchAll)'));
    assert.ok(js.includes("VISTA PREVIA DEL RESPALDO"));
    assert.ok(css.includes(".global-result-button"));
    assert.ok(logic.includes("function searchRecords("));
    assert.ok(logic.includes("function foldText("));
    assert.ok(js.includes('"-v24"'));
    assert.ok(fs.readFileSync(path.join(shared, "sw.js"),"utf8").includes('PREFIX + "v24"'));
  }
  assert.equal(D.VERSION, 1);
  assert.deepEqual(D.blank(), {version:1,tasks:[],ideas:[],prompts:[],characters:[],workflows:[]});
});

test("V2 mobile Control Center uses existing modules and preserved local data format", () => {
  for (const folder of ["app", "docs/app"]) {
    const root = path.join(__dirname, "..", folder);
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(shared, "app.css"), "utf8");
    const js = fs.readFileSync(path.join(shared, "app.js"), "utf8");
    const sw = fs.readFileSync(path.join(shared, "sw.js"), "utf8");
    assert.ok(html.includes('class="hero"'));
    assert.ok(html.includes('id="percent"'));
    assert.ok(html.includes('id="metric-characters"'));
    assert.ok(html.includes('class="dock"'));
    assert.ok(html.includes('id="dock-more-menu"'));
    assert.ok(html.includes('data-view="settings"'));
    for (const view of ["overview","tasks","ideas","prompts","characters","templates","flows","workspace","settings"]) {
      assert.ok(html.includes('id="view-' + view + '"'));
    }
    assert.ok(html.includes("#7239FC") || css.includes("#7239FC"));
    assert.ok(css.includes("#75EBCB"));
    assert.ok(css.includes("#0B0E19"));
    assert.ok(css.includes("#9B75EF"));
    assert.ok(css.includes("#FDFDFD"));
    assert.equal(css.includes("#ff3b2f"), false);
    assert.equal(html.includes('data-field="red"'), false);
    assert.ok(css.includes('env(safe-area-inset-bottom'));
    assert.ok(css.includes('prefers-reduced-motion'));
    assert.ok(js.includes('$("#metric-pending").textContent'));
    assert.ok(js.includes('moreButton.addEventListener("click"'));
    assert.ok(js.includes('for (const btn of $$("[data-view]")) {'), "all navigation buttons must use querySelectorAll");
    assert.ok(js.includes('for (const btn of $$("[data-go]")) {'), "all shortcut buttons must use querySelectorAll");
    assert.equal(js.includes('for (const btn of $("[data-view]")) {'), false, "do not iterate a single DOM element");
    assert.equal(js.includes('for (const btn of $("[data-go]")) {'), false, "do not iterate a single DOM element");
    assert.ok(js.includes('const moreMenu = $("#dock-more-menu")'), "More menu must be wired after shortcut handlers");
    assert.ok(js.includes('"wrbycker.control-center.v1"'));
    assert.ok(sw.includes('PREFIX + "v24"'));
  }
  const data = D.blank();
  data.tasks.push(task());
  assert.deepEqual(D.parseBackup(JSON.stringify(data)), data);
});

test("PWA navigations check for fresh HTML when online before cached fallback", () => {
  const sw = fs.readFileSync(path.join(shared, "sw.js"),"utf8");
  const onlineStart = sw.indexOf("const fresh = await fetch(request)");
  const fallback = sw.indexOf('const shell = await cache.match(asset("index.html"))');
  assert.ok(onlineStart > 0 && fallback > onlineStart);
  assert.ok(sw.includes('await cache.put(asset("index.html"), fresh.clone())'));
  assert.ok(sw.includes("if (shell) return shell"));
});

test("V2 ships the signed composition without prototype content or storage changes", () => {
  const html = fs.readFileSync(path.join(shared, "index.html"), "utf8");
  assert.equal((html.match(/<summary>/g) || []).length, 7);
  assert.match(html, /id="welcome-screen".*hidden/);
  assert.match(html, /data-go="welcome" data-focus="intro"/);
  assert.ok(html.includes("Convierte la última idea en una tarea, o la última tarea en una idea."));
  assert.match(html, /<footer class="wb-sign"[\s\S]*wrbycker-signature-card\.png[\s\S]*Created by Jael/);
  assert.ok(html.includes('id="signature-knockout"'));
  assert.equal(html.includes("Created by Jael · WrBycker"), false);
  assert.ok(html.includes("cover-control-center.png"));
  assert.ok(html.includes('class="inicio-stage"'));
  assert.equal(html.includes('class="cover-blend"'), false);
  assert.equal(html.includes('<p class="eyebrow">wrbycker</p>'), false);
  assert.equal(html.includes('<p class="eyebrow">wrbycker Control Center</p>'), false);
  assert.ok(html.indexOf('class="inicio-stage"') < html.indexOf('id="overview-title"'));
  assert.ok(html.indexOf('cover-control-center.png') < html.indexOf('class="actions"'));
  assert.ok(html.includes("https://jperezg93-cloud.github.io/wrbycker-universe/"));
  assert.ok(html.includes("https://github.com/jperezg93-cloud/Wrbycker-Os-Launcher/releases/tag/v2.2"));
  assert.ok(html.includes("https://jperezg93-cloud.github.io/Wrbycker---PixelBoard-Theme-Creador/"));
  assert.equal(html.includes("Agent Lab"), false);
  assert.equal(html.includes("servidor MCP"), false);
  assert.equal(html.includes("docs/ROADMAP.md"), false);
  assert.match(html, /id="toast" role="status" aria-atomic="true" aria-live="polite"/);
  assert.doesNotMatch(html, /maqueta|datos de ejemplo|ejemplo ejecutado|prototipo/i);
  const js = fs.readFileSync(path.join(shared, "app.js"), "utf8");
  assert.equal((js.match(/localStorage\.setItem\(/g) || []).length, 1);
  assert.ok(js.includes("localStorage.setItem(STORAGE_KEY, json)"));
  assert.ok(js.includes('THEME_KEY = "wrbycker.control-center.theme"'));
  assert.ok(js.includes('if (view === "templates") view = "prompts"'));
  assert.doesNotMatch(js, /localStorage\.(clear|removeItem)/);
});
