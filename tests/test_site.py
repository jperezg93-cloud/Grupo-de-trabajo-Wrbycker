import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
from urllib.parse import urljoin, urlsplit


DOCS = Path(__file__).resolve().parents[1] / "docs"


PUBLIC = "https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/"
UNIVERSE = "https://jperezg93-cloud.github.io/wrbycker-universe/"


class DocumentInfo(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.html_lang = None

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if "id" in props:
            self.ids.append(props["id"])
        if tag == "html":
            self.html_lang = props.get("lang")
        if tag in ("a", "link") and "href" in props:
            self.links.append(props.get("href"))
        if tag == "meta" and props.get("property") == "og:image":
            self.links.append(props["content"])
        if tag in ("script", "img") and "src" in props:
            self.links.append(props["src"])


class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = (DOCS / "index.html").read_text(encoding="utf-8")
        cls.parser = DocumentInfo()
        cls.parser.feed(cls.page)

    def test_spanish_semantic_document(self):
        self.assertEqual(self.parser.html_lang, "es")
        for anchor in ("inicio", "proyecto", "capacidades", "inicio-rapido", "seguridad"):
            self.assertIn(anchor, self.parser.ids)

    def test_ids_are_unique(self):
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)))

    def test_site_assets_exist(self):
        for resource in ("styles.css", "main.js", "favicon.svg"):
            self.assertIn(resource, self.parser.links)
            self.assertTrue((DOCS / resource).is_file())

    def test_site_does_not_embed_api_keys_or_remote_scripts(self):
        self.assertNotIn("sk-proj-", self.page)
        self.assertNotIn("OPENAI_API_KEY=", self.page)
        self.assertFalse(re.search(r'<script[^>]+src=["\']https?://', self.page))

    def test_site_is_explicit_about_api_limitations(self):
        self.assertIn("SIN BACKEND", self.page)
        self.assertIn("no ejecuta el agente", self.page)

    def test_both_installed_paths_resolve(self):
        # Both launch paths remain valid for existing installations.
        root = DOCS.parent
        public_root = (root / "index.html").read_text(encoding="utf-8")
        self.assertIn('url=docs/', public_root)
        for app in (root / "app", DOCS / "app"):
            with self.subTest(app=app):
                document = (app / "index.html").read_text(encoding="utf-8")
                self.assertNotIn('http-equiv="refresh"', document)
                for asset in ("sw.js",
                              "manifest.webmanifest", "index.html"):
                    self.assertTrue((app / asset).is_file(), asset)
                self.assertIn('href="manifest.webmanifest"', document)
                for asset in ("app.js", "logic.js", "app.css"):
                    src = asset if app == DOCS / "app" else "../docs/app/" + asset
                    revision = "?v=24" if asset in ("app.css", "app.js") else ""
                    self.assertIn(f'"{src}{revision}"', document)
                    self.assertEqual((app / src).resolve(), DOCS / "app" / asset)
                self.assertIn('class="portal-link"', document)
                self.assertIn('data-offline-status', document)

    def test_two_app_shells_share_logic_and_layout(self):
        root = DOCS.parent
        for path in ("app.js", "app.css", "logic.js"):
            self.assertFalse((root / "app" / path).exists())
            self.assertTrue((DOCS / "app" / path).is_file())
        root_html = (root / "app/index.html").read_text(encoding="utf-8")
        docs_html = (DOCS / "app/index.html").read_text(encoding="utf-8")
        self.assertEqual(root_html.replace('../docs/app/', '').replace('../docs/favicon.svg', '../favicon.svg')
                         .replace('../docs/brand/wrbycker.jpg', '../brand/wrbycker.jpg')
                         .replace('../assets/', '../../assets/'),
                         docs_html)

    def test_gateway_urls_work_with_both_pages_publish_roots(self):
        # Root redirects and their destinations are both part of the site.
        root = DOCS.parent
        for short_path in ("puerta/index.html", "laboratorio/puerta-v2/index.html"):
            with self.subTest(path=short_path):
                actual = (DOCS / short_path).read_text(encoding="utf-8")
                shim = (root / short_path).read_text(encoding="utf-8")
                self.assertIn("<!doctype html>", actual.lower())
                self.assertIn('http-equiv="refresh"', shim)
                expected = "../docs/puerta/" if short_path.startswith("puerta/") else "../../docs/laboratorio/puerta-v2/"
                self.assertIn('url=' + expected, shim)
                self.assertNotIn("linktr.ee", actual.lower())

    def test_v31_premium_gateway_preserves_canon_links_and_brand(self):
        refined = (DOCS / "laboratorio/puerta-v31/index.html").read_text(encoding="utf-8")
        fallback = (DOCS.parent / "laboratorio/puerta-v31/index.html").read_text(encoding="utf-8")
        logo_pattern = r'<img alt="Monograma wb original de wrbycker" src="([^"]+)"'
        refined_logo = re.search(logo_pattern, refined)
        self.assertIsNotNone(refined_logo)
        self.assertEqual(refined_logo.group(1), "../../brand/wrbycker.jpg")
        external_links = r'href="(https?://[^"]+)"'
        self.assertEqual(sorted(re.findall(external_links, refined)),
                         ["https://craveu.ai/es/user/uKmNfqCo","https://fonts.googleapis.com","https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap","https://fonts.gstatic.com","https://github.com/jperezg93-cloud","https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/","https://jperezg93-cloud.github.io/wrbycker-universe/","https://sayloai.com","https://www.cycleai.ai/es/app/profile/994251662","https://www.facebook.com/wrbycker93","https://www.instagram.com/wrbycker93","https://www.seaart.ai/user/15195065505d9c6f5faefeab86cef2aa?pageName=personal_center_page","https://x.com/_wrbycker93"])
        self.assertIn("No porque se haga igual", refined)
        self.assertIn("background:#030305", refined)
        self.assertIn("backdrop-filter:blur(16px)", refined)
        self.assertIn("prefers-reduced-motion", refined)
        self.assertNotIn("<script", refined)
        self.assertIn("url=../../docs/laboratorio/puerta-v31/", fallback)

    def test_retired_gateway_prototypes_redirect(self):
        for version in ("puerta-v2", "puerta-v3"):
            page = (DOCS / "laboratorio" / version / "index.html").read_text(encoding="utf-8")
            self.assertIn('url=../puerta-v31/', page)
            self.assertIn('href="../puerta-v31/"', page)
            self.assertLess(len(page), 1500)

    def test_root_brand_link_works_in_both_pages_modes(self):
        root = DOCS.parent
        root_entry = (root / "marca.html").read_text(encoding="utf-8")
        official = (DOCS / "marca.html").read_text(encoding="utf-8")
        self.assertIn('url=docs/marca.html', root_entry)
        self.assertIn('href="./docs/marca.html"', root_entry)
        self.assertIn('href="#proyectos"', official)
        self.assertIn(f'href="{PUBLIC}app/"', official)
        self.assertIn('src="app/wb-icon-512-v2.png"', official)

    def test_approved_brand_is_shared_by_site_and_app(self):
        icon = (DOCS / "brand" / "wb-icon.svg").read_text(encoding="utf-8")
        fav = (DOCS / "favicon.svg").read_text(encoding="utf-8")
        self.assertEqual(icon, fav)
        self.assertIn("#7239FC", icon)
        self.assertIn("#75EBCB", icon)
        self.assertIn("#FDFDFD", icon)
        self.assertIn('src="brand/wb-icon.svg"', self.page)
        for name in ("guia.html", "habilidades.html", "ecosistema.html"):
            self.assertIn('src="brand/wb-icon.svg"',
                          (DOCS / name).read_text(encoding="utf-8"))
        for app in (DOCS.parent / "app", DOCS / "app"):
            html = (app / "index.html").read_text(encoding="utf-8")
            self.assertIn('class="brand-symbol"', html)
            self.assertIn("brand/wrbycker.jpg", html)

    def test_public_guides_are_linked_and_static(self):
        home = (DOCS / "index.html").read_text(encoding="utf-8")
        for filename in ("guia.html", "habilidades.html"):
            with self.subTest(filename=filename):
                self.assertIn('href="' + filename + '"', home)
                html = (DOCS / filename).read_text(encoding="utf-8")
                self.assertIn('lang="es"', html)
                self.assertIn('name="viewport"', html)
                self.assertIn('href="guide.css"', html)
                self.assertNotIn('src="https://', html)
                self.assertIn(f'href="{PUBLIC}app/"', html)
        self.assertTrue((DOCS / "guide.css").is_file())
        self.assertIn("Sin registro", home)

    def test_ecosystem_is_cross_linked_without_direct_affiliate_ads(self):
        root = DOCS.parent
        ecosystem = (DOCS / "ecosistema.html").read_text(encoding="utf-8")
        homepage = (DOCS / "index.html").read_text(encoding="utf-8")
        guide = (DOCS / "guia.html").read_text(encoding="utf-8")
        skills = (DOCS / "habilidades.html").read_text(encoding="utf-8")
        for html in (homepage, guide, skills):
            self.assertIn('href="ecosistema.html"', html)
        self.assertIn(f'href="{PUBLIC}app/"', ecosystem)
        self.assertIn('href="guia.html"', ecosystem)
        self.assertIn('href="https://linktr.ee/wrbycker"', ecosystem)
        self.assertIn("wrbycker | IA y Afiliados", ecosystem)
        self.assertIn("mayores de 18 años", ecosystem)
        self.assertIn("comisiones", ecosystem)
        self.assertNotIn("ourdreamai.everflowclient.io", ecosystem)
        self.assertNotIn("ourdreamersai13.com", ecosystem)
        for name in ("ecosistema.html", "guia.html", "habilidades.html"):
            with self.subTest(page=name):
                entry = (root / name).read_text(encoding="utf-8")
                self.assertIn("docs/" + name, entry)
                self.assertTrue((DOCS / name).is_file())

    def test_official_brand_page_and_editorial_resources(self):
        brand = (DOCS / "marca.html").read_text(encoding="utf-8")
        eco = (DOCS / "ecosistema.html").read_text(encoding="utf-8")
        self.assertIn('href="marca.html"', eco)
        self.assertIn('lang="es"', brand)
        self.assertIn('id="proyectos"', brand)
        self.assertIn('id="filosofia"', brand)
        self.assertIn("No porque se haga igual, va a ser igual.", brand)
        self.assertIn("wrbycker no busca ser otra página de IA", brand)
        self.assertIn('href="index.html"', brand)
        self.assertIn(f'href="{PUBLIC}app/"', brand)
        self.assertIn('href="ecosistema.html"', brand)
        self.assertIn('href="https://linktr.ee/wrbycker"', brand)
        for project in ("wrbycker Agent Lab", "wrbycker Control Center", "Personajes y experiencias"):
            self.assertIn(project, brand)
        self.assertIn('src="app/wb-icon-512-v2.png"', brand)
        self.assertNotIn("Nuestros colores", brand)
        self.assertNotIn("Reglas de uso", brand)
        self.assertNotIn("Recursos públicos", brand)
        self.assertNotIn('href="brand/manual-oficial.md"', brand)
        self.assertIn("#7239FC", brand)
        self.assertIn("#75EBCB", brand)
        self.assertIn("#FDFDFD", brand)
        self.assertIn("#0B0E19", brand)
        self.assertTrue((DOCS / "app/wb-icon-512-v2.png").is_file())
        self.assertTrue((DOCS / "brand/manual-oficial.md").is_file())
        bios = (DOCS / "brand/perfiles.md").read_text(encoding="utf-8")
        for n in (100, 150, 300, 400):
            self.assertIn("Hasta " + str(n) + " caracteres", bios)
        self.assertNotIn("ourdreamai.everflowclient.io", brand)
        self.assertNotIn("<script", brand)

    def test_site_discovery_and_shared_brand_navigation(self):
        import xml.etree.ElementTree as ET
        root = DOCS.parent
        prefix = "https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/"
        for name in ("robots.txt", "sitemap.xml"):
            self.assertEqual((root / name).read_text(encoding="utf-8"),
                             (DOCS / name).read_text(encoding="utf-8"))
        sitemap = ET.fromstring((DOCS / "sitemap.xml").read_text(encoding="utf-8"))
        locations = {node.text for node in sitemap.iter() if node.tag.endswith("}loc")}
        expected = {"", "puerta/", "consistencia.html", "marca.html", "ecosistema.html", "guia.html", "habilidades.html", "app/"}
        self.assertEqual(locations, {prefix + suffix for suffix in expected})
        self.assertIn("Sitemap: " + prefix + "sitemap.xml",
                      (DOCS / "robots.txt").read_text(encoding="utf-8"))
        for name in ("index.html", "marca.html", "ecosistema.html", "guia.html", "habilidades.html"):
            page = (DOCS / name).read_text(encoding="utf-8")
            url = prefix + ("" if name == "index.html" else name)
            self.assertIn('rel="canonical" href="' + url + '"', page)
            self.assertIn('property="og:image"', page)
            self.assertIn('name="twitter:card"', page)
            self.assertIn('href="marca.html"', page)
        self.assertIn('href="marca.html">wrbycker', 
                      (DOCS / "guia.html").read_text(encoding="utf-8"))

    def test_landing_and_app_show_control_center_v2(self):
        landing = (DOCS / "index.html").read_text(encoding="utf-8")
        self.assertIn("CONTROL CENTER 2.0", landing)
        for path in (DOCS / "app/index.html", DOCS.parent / "app/index.html"):
            html = path.read_text(encoding="utf-8")
            self.assertIn("wrbycker Control Center", html)
            self.assertNotIn("WrBycker Control Center V2", html)
            self.assertIn("Tu trabajo. Tus datos. Tu control.", html)
            self.assertIn("Análisis de texto", html)
            self.assertNotIn("Agent Lab", html)

    def test_gateway_redirects_to_canonical_puerta_v2(self):
        page = (DOCS / "puerta/index.html").read_text(encoding="utf-8")
        canonical = "https://jperezg93-cloud.github.io/Wrbycker/"
        self.assertIn(f'rel="canonical" href="{canonical}"', page)
        self.assertIn(f'http-equiv="refresh" content="0; url={canonical}"', page)
        self.assertIn(f'window.location.replace("{canonical}");', page)
        self.assertIn(f'href="{canonical}"', page)
        self.assertIn('lang="es"', page)
        self.assertIn("wrbycker", page)
        self.assertIn("Created by Jael", page)
        for color in ("#000000", "#0B0E19", "#7239FC", "#75EBCB", "#FDFDFD"):
            self.assertIn(color, page)
        self.assertNotIn("linktr.ee", page.lower())
        images = {
            "brand/wrbycker.jpg": "c89b513212ded5305e87239be986da46f368b570c2a4af8189b8f56225000e12",
            "puerta/hero.webp": "95248d347ff16871d9a031c14d7028dcb36d4232d430610abcec0988d303e371",
        }
        for name, digest in images.items():
            self.assertEqual(hashlib.sha256((DOCS / name).read_bytes()).hexdigest(), digest)
        for name in ("ecosistema.html", "marca.html"):
            html = (DOCS / name).read_text(encoding="utf-8")
            for target in (PUBLIC + "app/", UNIVERSE):
                self.assertIn(f'href="{target}"', html)

    def test_gateway_redirect_fallback_without_javascript(self):
        page = (DOCS / "puerta/index.html").read_text(encoding="utf-8")
        parser = DocumentInfo()
        parser.feed(page)
        self.assertEqual(parser.html_lang, "es")
        canonical = "https://jperezg93-cloud.github.io/Wrbycker/"
        self.assertIn(canonical, parser.links)
        for text in ("La entrada se ha mudado.", "Ir a la Puerta Principal",
                     "Created by Jael"):
            self.assertIn(text, page)
        self.assertNotIn('rel="manifest"', page)
        self.assertEqual(re.findall(r'<script[^>]*src="([^"]+)"', page), [])
        self.assertIn("prefers-reduced-motion", page)
        self.assertLess(len(page), 6000)

    def test_deployed_files_and_fragments_resolve(self):
        root = DOCS.parent
        documents = {}
        for file in [*root.glob("*.html"), *DOCS.rglob("*.html"), root / "app/index.html",
                     root / "puerta/index.html", *root.glob("laboratorio/*/index.html")]:
            parsed = DocumentInfo()
            parsed.feed(file.read_text(encoding="utf-8"))
            self.assertEqual(len(parsed.ids), len(set(parsed.ids)), file)
            documents[file.resolve()] = parsed
        for file, parsed in documents.items():
            for link in parsed.links:
                url = urljoin(PUBLIC + file.relative_to(root).as_posix(), link)
                if not url.startswith(PUBLIC):
                    continue
                path = urlsplit(url[len(PUBLIC):])
                asset = root / path.path
                if asset.is_dir():
                    asset /= "index.html"
                self.assertTrue(asset.is_file(), f"{file} → {link}")
                if path.fragment:
                    self.assertIn(path.fragment, documents[asset.resolve()].ids, str(file))

    def test_first_skill_has_scoped_instructions(self):
        skill_path = DOCS.parent / "skills" / "wrbycker-workspace-report" / "SKILL.md"
        skill = skill_path.read_text(encoding="utf-8")
        self.assertTrue(skill.startswith("---\nname: wrbycker-workspace-report\n"))
        self.assertIn("description:", skill)
        self.assertIn("report --json", skill)
        self.assertIn("no", skill.lower())
        self.assertIn("OPENAI_API_KEY", skill)
        page = (DOCS / "habilidades.html").read_text(encoding="utf-8")
        self.assertIn("skills/wrbycker-workspace-report", page)
        self.assertIn("no se instala automáticamente en ChatGPT", page)
        self.assertIn(".agents/skills/", page)
        codex_skill = DOCS.parent / ".agents" / "skills" / "wrbycker-workspace-report" / "SKILL.md"
        self.assertEqual(codex_skill.read_text(encoding="utf-8"), skill)

    def test_brand_name_is_always_lowercase(self):
        # Repository names and URLs keep their registered spelling.
        capitalized = re.compile(r"(?<![\w/.-])(?=[Ww][Rr][Bb]ycker|WRBYCKER)(?!wrbycker)\w+(?![\w-])")
        root = DOCS.parent
        pages = [*root.glob("*.html"), *root.glob("app/*.html"), *root.glob("puerta/*.html"),
                 *root.glob("laboratorio/*/*.html"), *DOCS.rglob("*.html"), *DOCS.rglob("*.svg"),
                 *(p for p in DOCS.rglob("*.md") if p.name != "DEPLOY.md")]
        for page in pages:
            with self.subTest(page=page.relative_to(root).as_posix()):
                text = page.read_text(encoding="utf-8")
                self.assertEqual(capitalized.findall(text), [])
                self.assertNotIn("Created by Jael · wrbycker", text)

    def test_docs_state_the_current_cache_and_products(self):
        cache = re.search(r'PREFIX \+ "(v\d+)"', (DOCS / "app/sw.js").read_text(encoding="utf-8")).group(1)
        for name in ("ECOSYSTEM.md", "ROADMAP.md"):
            text = (DOCS / name).read_text(encoding="utf-8")
            for phrase in ("caché " + cache, "releases/tag/v2.3", "85 temas"):
                self.assertIn(phrase, text, name)

    def test_respects_reduced_motion(self):
        css = (DOCS / "styles.css").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", css)


if __name__ == "__main__":
    unittest.main()
