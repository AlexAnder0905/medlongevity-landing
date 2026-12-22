# Landing · Academia MedLongevity

Sitio estático (HTML + CSS + JS, sin dependencias ni paso de compilación).

```
index.html                    contenido y estructura
css/styles.css                paleta, tipografía, layout y animaciones
js/main.js                    interacciones (blur text, pestañas, cuenta regresiva, formulario…)
fonts/                        Cormorant Garamond + Montserrat (woff2 locales, licencia OFL)
img/                          foto de Cynthia, logotipo e infinito (webp/png) y favicon
medlongevity-standalone.html  versión de un solo archivo (se regenera con tools/build-standalone.py)
```

## Pendientes antes de publicar
1. **Formulario**: instalar `tools/apps-script-inscripciones.gs` en la planilla y pegar la URL en `CONFIG.FORM_ENDPOINT` (`js/main.js`).
2. **Política de privacidad** (`privacidad.html`): confirmar el nombre o razón social del responsable.

## Rehacer el archivo único
`python3 tools/build-standalone.py`
