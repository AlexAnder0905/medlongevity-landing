/**
 * Recibe las inscripciones de la landing y las guarda en esta planilla.
 * Instalar desde la planilla: Extensiones > Apps Script > pegar > Implementar >
 * Nueva implementación > Aplicación web. Ejecutar como: yo. Acceso: cualquier usuario.
 */
const COLUMNAS = ['nombre', 'email', 'telefono', 'sede', 'mensaje', 'enfermeria', 'diplomado', 'privacidad'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.empresa) return responder(true); // trampa para bots
    if (!d.nombre || !d.email || !d.telefono || !d.sede || !d.enfermeria || !d.privacidad) return responder(false);

    // Limita el largo e impide que un texto se ejecute como fórmula
    const limpiar = (v) => {
      const t = String(v === undefined ? '' : v).slice(0, 1000);
      return /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
    };
    lock.waitLock(10000);
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (hoja.getLastRow() === 0) hoja.appendRow(['fecha'].concat(COLUMNAS));
    hoja.appendRow([new Date()].concat(COLUMNAS.map((c) => limpiar(d[c]))));
    return responder(true);
  } catch (err) {
    console.error(err);
    return responder(false);
  } finally {
    lock.releaseLock();
  }
}

function responder(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
