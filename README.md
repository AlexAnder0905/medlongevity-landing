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
1. **Formulario** (hoy en modo visualización, a pedido): para recibir inscripciones, en `js/main.js` completar `CONFIG.FORM_ENDPOINT` (servicio de formularios, Edge Function de Supabase, etc.).
   Mientras esté vacío funciona en *modo demostración* (valida y confirma, pero no envía nada).
2. **Foto de Paulina Gutiérrez**: hoy tiene un monograma "PG". Para cambiarlo, reemplazar el bloque `.person__photo--mono` por un `<img>`.
3. **Política de privacidad / contacto**: el brochure no incluye teléfono, correo ni redes; no se inventó ninguno.

## Rehacer el archivo único
`python3 tools/build-standalone.py`
