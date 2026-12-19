"""Optional V2 browser regression. Run with Python Playwright and Chromium."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

KEY = "wrbycker.control-center.v1"
ROOT = Path(__file__).resolve().parents[1]


def check(context, url):
    page = context.new_page()
    errors, questions = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def respond(dialog):
        questions.append(dialog.message)
        if len(questions) == 2:
            dialog.dismiss()
        else:
            dialog.accept()

    def read():
        return json.loads(page.evaluate("key => localStorage.getItem(key)", KEY))

    def visible_notice(message):
        notice = page.locator("#toast")
        expect(notice).to_contain_text(message)
        assert notice.evaluate("""el => {
          const box = el.getBoundingClientRect();
          return el.closest('dialog[open]') && box.top >= 0 && box.top < 48 &&
            box.bottom < innerHeight && box.left >= 0 && box.right <= innerWidth;
        }""")

    page.on("dialog", respond)
    page.goto(url)
    page.click("#start")
    assert page.evaluate("localStorage.length") == 0
    page.click('.actions [data-go="ideas"]')
    page.fill("#idea-title", "Revisión móvil")
    page.fill("#idea-detail", "Verificar la vista sin conexión")
    page.click("#idea-form button")
    visible_notice("Idea guardada")
    page.keyboard.press("Escape")
    page.click("#dock-more")
    page.click('#dock-more-menu [data-view="flows"]')
    page.fill("#flow-title", "Preparar revisión")
    page.click("#flow-form button")
    visible_notice("Regla guardada")
    run = page.locator("[data-flow]")
    run.click()
    # Reacquire the re-rendered control as a rapid tap or repeated Enter would.
    page.evaluate("""() => {
      for (let i = 0; i < 10; i++) document.querySelector('[data-flow]').click();
    }""")
    page.keyboard.press("Enter")
    assert len(questions) == 1 and len(read()["tasks"]) == 1
    visible_notice("Flujo ejecutado")
    expect(run).to_have_text("Repetir")
    expect(run).to_be_enabled()
    run.click()
    assert "mismo contenido" in questions[1] and len(read()["tasks"]) == 1
    run.click()
    assert len(questions) == 3 and len(read()["tasks"]) == 2
    page.click("#close")
    page.click('#dock [data-view="tasks"]')
    page.locator("[data-task]").first.select_option("done")
    visible_notice("Estado actualizado")
    page.click("#close")
    expect(page.locator("#percent")).to_have_text("50%")
    before = read()
    page.close()
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    expect(page.locator("#percent")).to_be_visible()
    assert read() == before
    page.click("#dock-more")
    page.click('[data-view="settings"]')
    expect(page.locator("[data-offline-status]")).to_contain_text("preparado")
    context.set_offline(True)
    page.goto(url + "index.html")
    expect(page.locator("#percent")).to_have_text("50%")
    assert read() == before
    assert not errors, errors


def main():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        try:
            for path in ("app", "docs/app"):
                with browser.new_context(viewport={"width": 360, "height": 740},
                                         has_touch=True, is_mobile=True) as context:
                    check(context, f"http://127.0.0.1:{server.server_port}/{path}/")
                    print(f"OK /{path}/")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
