# pre116 — Cupo gratuito configurable y novedades con caducidad

Fecha: 28/11/2026, Argentina. Base Android/backend: redisenio-v2, 422963b5d94148034d0b7fcf887bdf4ab4ed0626. Base panel web: kitupi.github.io/main, fb7a7413bb70d93a05f369948684ddcec350fe4e.

## Aplicar

1. En el proyecto Android, rama redisenio-v2, ejecutar `git pull`.
2. Desplegar desde la raíz Firebase:

   `firebase deploy --only "functions:publicarProductoPrueba,functions:administrarComercios"`

3. Recompilar e instalar la app en el teléfono. El panel se actualiza mediante GitHub Pages; recargarlo después de finalizar el despliegue web.
4. Verificar `Control/pub_gratis/numero_pubs_gratis`: entero >=0. Para la promoción, poner 5 manualmente. No se modificaron datos reales desde este entorno.

No requiere reglas, índices ni cambios en PythonAnywhere.

## Cuota gratuita

La ayuda del selector Gratis/Pago y la guía Cómo usar consultan el cupo. Android consulta el servidor antes de iniciar la publicación; la función lo vuelve a leer dentro de su transacción. Cuenta documentos gratuitos referenciados en productosPublicados, excluye publicaciones pagas y referencias sin documento, y deduplica IDs. Mantiene el criterio existente: un producto todavía referenciado y pendiente de limpieza ocupa lugar hasta su retiro.

Dos publicaciones de una cuenta se serializan mediante la actualización del mismo documento de usuario. Si el operador cambia la cuota mientras se prepara una publicación, la transacción verifica el valor vigente. Un límite reducido no borra productos existentes. Cupo cero bloquea nuevas gratuitas. Configuración ausente o inválida bloquea con explicación, sin inventar un valor alternativo.

## Panel → Novedades

- Título hasta 100 caracteres; texto hasta 4000, con párrafos y vista previa; fuente Roboto con alternativa local.
- Selector de PNG/JPG/WebP/GIF desde la carpeta imagenes del repositorio público. Actualizar galería descubre archivos nuevos. Catálogo local alternativo si falla GitHub. También se puede pegar la URL de una imagen de esa carpeta.
- Fecha y hora obligatorias de caducidad, **Argentina, UTC−3**, independiente de la zona configurada en la PC. El instante indicado es el primer momento en que ya no se muestra el aviso.
- Guardar cambios conserva la versión y el estado publicado/retirado. No reactiva el indicador para quienes ya lo leyeron.
- Publicar y avisar crea una versión nueva y activa los indicadores.
- Retirar aviso lo oculta sin borrar el texto del panel.
- Una revisión evita que dos ventanas sobrescriban inadvertidamente sus cambios: ante conflicto, recargar.
- El servidor comprueba en cada acción la cuenta habilitada y el permiso operadorComercios actual. No se abre escritura pública sobre Control.

La caducidad del aviso **no cambia la cuota**: al finalizar la promoción hay que modificar manualmente numero_pubs_gratis. Los dos mecanismos son independientes.

### Documento Control/novedades

Se mantienen `info` y `haynovedad`. Campos nuevos: titulo, imagenUrl, version (cadena UUID al publicar), revision, caducaEn (número entero de milisegundos Unix), publicadoEn, actualizadoEn, actualizadoPor. Un aviso anterior sin caducidad conserva compatibilidad; editarlo desde el panel exige agregar fecha futura. No se transforma automáticamente un aviso antiguo en una promoción vencida.

### App

Punto rojo en el botón de menú existente; punto rojo junto a Novedades. SharedPreferences `novedades/versionVista` es local al dispositivo. Al abrir y mostrar correctamente el texto vigente se registra su versión; una imagen que falle no impide leer el texto. Una falla al cargar el documento no registra lectura. Reabrir el aviso sigue permitido mientras esté vigente, aunque ya no haya indicador.

El menú y la tarjeta escuchan cambios mientras están abiertos y retiran un aviso al vencer. Al volver de segundo plano verifican nuevamente. No hay tareas en segundo plano ni marcas de lectura en Firestore. La comprobación visual de caducidad usa el reloj del dispositivo.

## Imágenes de prueba

En la galería: novedad-sonrisa.webp y novedad-bolsa.webp. Son imágenes estáticas; el selector y Glide también aceptan GIF animado. Tamaño 640×640, archivos de unos 12/16 KiB. Generación: cara sonriente amarilla y bolsa dorada con signo $, estilo 3D sencillo, fondo celeste claro, sin otros textos.

## Validación realizada

- 27 pruebas Node: cuota 0/2/3/5, pagas excluidas, sexta gratuita rechazada, reducción manual, solicitudes simultáneas, configuración inválida; publicar/guardar/retirar, revisiones, permisos, GIF, fechas y UTC−3; regresiones de textos/vigencias y publicación paga.
- 14 comprobaciones ejecutadas del modelo Java: lectura local por versión, versión nueva, instante exacto de vencimiento, aviso retirado, documento ausente y compatibilidad antigua.
- Sintaxis Java 8 de cuatro clases, JS/MJS y XML: OK.
- No se ejecutó compilación Android completa ni prueba visual/interactiva en teléfono/emulador. No hay SDK Android disponible. El intento de prueba web automatizada no pudo iniciar: el ejecutable real de Chromium no está instalado. No se afirma QA visual del panel.

## Prueba manual breve

1. Publicar aviso simulado con sonrisa y vencimiento dentro de cinco minutos; abrir app y menú: ambos indicadores visibles.
2. Abrir Novedades, verificar título/texto/imagen y cerrar: ambos indicadores desaparecen. Cerrar y abrir app: no vuelven.
3. Guardar una corrección: no reavisa. Publicar y avisar: vuelve el punto rojo.
4. Probar bolsa y un GIF propio de imagenes. Retirar aviso: desaparece el contenido.
5. Dejar vencer con tarjeta o menú abiertos: retirar contenido/indicadores. Abrir luego desde otro dispositivo: no muestra el aviso vencido ni lo deja pendiente. Otro dispositivo antes del vencimiento sí muestra el aviso sin leer.
6. Cambiar el cupo de 5 a 2 con publicaciones existentes: no borra productos; bloquea nuevas gratuitas si se alcanzó. Las pagas no consumen cupo gratuito.
7. Revisar con modo día/noche y letra grande, incluidos párrafos largos y desplazamiento de la tarjeta.

## Antes del lanzamiento público

Continúa la restricción preexistente que permite publicar únicamente a la cuenta de ensayo, tanto en gratis como en pago. No se eliminó en este cambio. Retirarla y verificar registro, pagos, configuración de versión/SDK, compilación release y Play Console corresponde al cierre del lanzamiento. Esta entrega no es un AAB publicado ni garantiza una fecha de aprobación de Google Play.
