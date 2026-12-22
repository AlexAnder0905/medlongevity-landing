#!/usr/bin/env python3
"""Genera medlongevity-standalone.html: un único archivo con CSS, JS, tipografías e
imágenes incrustados (base64). Útil para previsualizar o enviar la página sin carpetas.
Uso:  python3 tools/build-standalone.py"""
import base64, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p, mime: f"data:{mime};base64," + base64.b64encode((root / p).read_bytes()).decode()

html = (root / "index.html").read_text(encoding="utf-8")
css  = (root / "css/styles.css").read_text(encoding="utf-8")
js   = (root / "js/main.js").read_text(encoding="utf-8")

css = re.sub(r"url\(\.\./(fonts/[^)]+\.woff2)\)", lambda m: f"url({b64(m.group(1), 'font/woff2')})", css)
html = re.sub(r'\s*<link rel="preload"[^>]*>', "", html)                        # precargas ya no aplican
html = html.replace('<link rel="stylesheet" href="css/styles.css">', f"<style>{css}</style>")
html = html.replace('<script src="js/main.js" defer></script>', f"<script>{js}</script>")
html = html.replace('href="img/favicon.png"', f'href="{b64("img/favicon.png", "image/png")}"')
html = html.replace('href="img/infinito.webp"', f'href="{b64("img/infinito.webp", "image/webp")}"')
html = re.sub(r'\s+srcset="[^"]*"\s+sizes="[^"]*"', "", html)                    # usa solo la imagen completa
html = html.replace('src="img/cinthya.webp"', f'src="{b64("img/cinthya.webp", "image/webp")}"')
html = html.replace('src="img/paulina.webp"', f'src="{b64("img/paulina.webp", "image/webp")}"')
html = html.replace('src="img/cinthya-cuadrada.webp"', f'src="{b64("img/cinthya-cuadrada.webp", "image/webp")}"')
html = html.replace('href="privacidad.html"', 'href="https://medlongevity-landing.vercel.app/privacidad"')
out = root / "medlongevity-standalone.html"
out.write_text(html, encoding="utf-8")
print(f"OK → {out}  ({out.stat().st_size/1024:.0f} KB)")
