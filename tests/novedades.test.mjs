import {test} from 'node:test';
import assert from 'node:assert/strict';
import {horaArgentina,caducidadArgentina,imagenPermitida} from '../novedades-panel.mjs';
test('Argentina: medianoche local, ida y vuelta y precisión de minuto',()=>{
 const fecha='2026-12-01T00:00';assert.equal(new Date(caducidadArgentina(fecha)).toISOString(),'2026-12-01T03:00:00.000Z');assert.equal(horaArgentina(caducidadArgentina(fecha)),fecha);
});
test('rechaza fechas imposibles y campos vacíos',()=>{for(const v of ['', '2026-02-30T12:00', '2026-13-01T12:00'])assert.throws(()=>caducidadArgentina(v));});
test('imágenes y GIF del repositorio, sin rutas externas ni HTML',()=>{
 assert.equal(imagenPermitida('https://kitupi.github.io/imagenes/promo.gif'),true);assert.equal(imagenPermitida(''),true);
 for(const u of ['javascript:alert(1)','https://ejemplo.com/a.png','https://kitupi.github.io/imagenes/../x.png'])assert.equal(imagenPermitida(u),false);
});
