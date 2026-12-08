"""Genera dist/catalogo-single.html: la misma página en UN solo archivo
(CSS, JS, fuente e imágenes incrustados). Útil para llevarla en una USB,
enviarla por correo o abrirla sin internet en una feria.

Uso (desde la raíz del proyecto):  python3 tools/build-single.py
"""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
# Parte de la página ya armada por tools/build.mjs (ejecutar primero: node tools/build.mjs)
html = (root / "dist" / "index.html").read_text(encoding="utf-8")

def b64foto(path):
    return b64(path, "image/webp" if path.suffix == ".webp" else "image/jpeg")

def b64(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()

# Fotos de la galería y del espacio (<img src> y enlaces del visor)
html = re.sub(r'(src|href)="/(assets/img/[^"]+.(?:jpg|webp))"',
              lambda m: f'{m.group(1)}="{b64foto(root/m.group(2))}"', html)

# Fotos en estilos en línea (--img: url("/assets/img/...")), con comillas escapadas
html = re.sub(r'url\(&quot;/(assets/img/[^&]+)&quot;\)',
              lambda m: f'url(&quot;{b64foto(root/m.group(1))}&quot;)', html)

def inline_css(name):
    css = (root / "css" / name).read_text(encoding="utf-8")
    css = re.sub(r'url\("\.\./assets/fonts/([^"]+)"\)',
                 lambda m: f'url("{b64(root/"assets"/"fonts"/m.group(1), "font/woff2")}")', css)
    css = re.sub(r'url\("\.\./assets/img/([^"]+)"\)',
                 lambda m: f'url("{b64foto(root/"assets"/"img"/m.group(1))}")', css)
    return css

# CSS: cada <link rel="stylesheet" href="css/x.css"> pasa a ser un <style>
html = re.sub(r'  <!-- \?v=[^\n]*-->\n', "", html)
html = re.sub(r'  <link rel="stylesheet" href="css/([^"?]+)(?:\?v=[^"]*)?">\n?',
              lambda m: "  <style>\n" + inline_css(m.group(1)) + "\n  </style>\n", html)
# Se quitan precargas (ya no hay archivos aparte) y el favicon pasa a datos
html = re.sub(r'  <link rel="preload"[^>]*>\n', "", html)
html = re.sub(r'href="assets/favicon\.svg(?:\?v=[^"]*)?"',
              lambda m: f'href="{b64(root/"assets"/"favicon.svg", "image/svg+xml")}"', html)
html = re.sub(r'href="assets/apple-touch-icon\.png(?:\?v=[^"]*)?"',
              lambda m: f'href="{b64(root/"assets"/"apple-touch-icon.png", "image/png")}"', html)
html = html.replace('src="assets/logo-tec-emprende-lab.svg"',
                    f'src="{b64(root/"assets"/"logo-tec-emprende-lab.svg", "image/svg+xml")}"')
# JS
js = (root / "js" / "main.js").read_text(encoding="utf-8")
html = re.sub(r'<script src="js/main\.js(?:\?v=[^"]*)?" defer></script>',
              lambda m: "<script>\n" + js + "\n</script>", html)

out = root / "dist"; out.mkdir(exist_ok=True)
(out / "catalogo-single.html").write_text(html, encoding="utf-8")
print("Listo:", out / "catalogo-single.html", f"({(out/'catalogo-single.html').stat().st_size/1024:.0f} KB)")
