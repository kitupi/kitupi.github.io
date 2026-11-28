// pre116: valores de texto, sin HTML arbitrario; horario del operador explícito.
export function horaArgentina(ms) {
  return Number.isFinite(ms) ? new Date(ms - 3 * 3600000).toISOString().slice(0,16) : "";
}
export function caducidadArgentina(valor) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) throw new Error("Elegí fecha y hora de caducidad");
  const ms = Date.parse(valor + ":00-03:00");
  if (!Number.isFinite(ms) || horaArgentina(ms) !== valor) throw new Error("Fecha inválida");
  return ms;
}
export function imagenPermitida(url) {
  return !url || /^https:\/\/kitupi\.github\.io\/imagenes\/[a-zA-Z0-9_/-]+\.(png|jpe?g|webp|gif)$/.test(url);
}
export function prepararNovedades({api, ejecutar, ahora}) {
  const $ = id => document.getElementById(id);
  let revision = "", datos = null, cargado = false;
  const estado = texto => $("estadoNovedad").textContent = texto;
  function vista() {
    $("vistaTitulo").textContent = $("tituloNovedad").value || "Título del aviso";
    $("vistaTexto").textContent = $("textoNovedad").value || "El texto aparecerá aquí.";
    const url = $("urlNovedad").value.trim(), img = $("vistaImagen");
    img.hidden = !url || !imagenPermitida(url);
    if (!img.hidden) img.src = url; else img.removeAttribute("src");
  }
  function mostrar(r) {
    datos = r.novedad || {};
    revision = datos.revision || "";
    $("tituloNovedad").value = datos.titulo || "";
    $("textoNovedad").value = datos.info || "";
    $("urlNovedad").value = datos.imagenUrl || "";
    $("caducaNovedad").value = datos.caducaEn ? horaArgentina(datos.caducaEn) : "";
    $("galeriaNovedad").value = datos.imagenUrl || "";
    const vigente = datos.haynovedad === true && (!datos.caducaEn || datos.caducaEn > ahora());
    estado(vigente ? "Aviso publicado y vigente." : datos.haynovedad ? "Aviso vencido: no se muestra en la app." : "Aviso sin publicar o retirado.");
    cargado = true; vista();
  }
  async function cargar() { mostrar(await api({accion:"novedadesConsultar"})); }
  async function guardar(accion) {
    if (!cargado) throw new Error("Primero recargá el aviso");
    const payload = {accion, revision};
    if (accion !== "novedadesRetirar") {
      if (!$("formNovedad").reportValidity()) return;
      const url = $("urlNovedad").value.trim();
      if (!imagenPermitida(url)) throw new Error("Usá una imagen o GIF de la galería del repositorio");
      Object.assign(payload, {titulo:$("tituloNovedad").value, info:$("textoNovedad").value,
        imagenUrl:url, caducaEn:caducidadArgentina($("caducaNovedad").value)});
      if (payload.caducaEn <= ahora()) throw new Error("La caducidad debe estar en el futuro");
    }
    mostrar(await api(payload));
    estado(accion === "novedadesPublicar" ? "Publicado. Los usuarios recibirán un nuevo indicador en el menú." :
      accion === "novedadesRetirar" ? "Aviso retirado de la app." : "Cambios guardados sin generar un nuevo aviso.");
  }
  async function galeria() {
    let items;
    try {
      const r = await fetch("https://api.github.com/repos/kitupi/kitupi.github.io/git/trees/main?recursive=1");
      if (!r.ok) throw new Error("Galería no disponible");
      const t = await r.json();
      items = t.tree.filter(x => x.type === "blob" && /^imagenes\/[a-zA-Z0-9_/-]+\.(png|jpe?g|webp|gif)$/.test(x.path))
        .map(x => ({nombre:x.path.slice(9), url:"https://kitupi.github.io/" + x.path}));
    } catch(e) {
      const r = await fetch("./galeria-novedades.json?v=116");
      if (!r.ok) throw new Error("No se pudo cargar la galería. Podés pegar la URL de una imagen del repositorio.");
      items = await r.json();
    }
    $("galeriaNovedad").replaceChildren(new Option("Sin imagen / URL manual", ""));
    for (const item of items) $("galeriaNovedad").add(new Option(item.nombre, item.url));
    $("galeriaNovedad").value = $("urlNovedad").value;
  }
  $("formNovedad").onsubmit = e => e.preventDefault();
  for(const id of ["tituloNovedad", "textoNovedad", "urlNovedad"]) $(id).addEventListener("input", vista);
  $("galeriaNovedad").onchange = () => { $("urlNovedad").value = $("galeriaNovedad").value; vista(); };
  $("vistaImagen").onerror = () => { $("vistaImagen").hidden = true; estado("No se pudo cargar la imagen. Revisá la URL antes de publicar."); };
  $("recargarNovedad").onclick = () => ejecutar(cargar, estado);
  $("recargarGaleria").onclick = () => ejecutar(galeria, estado);
  $("guardarNovedad").onclick = () => ejecutar(() => guardar("novedadesGuardar"), estado);
  $("publicarNovedad").onclick = () => ejecutar(() => guardar("novedadesPublicar"), estado);
  $("retirarNovedad").onclick = () => ejecutar(() => guardar("novedadesRetirar"), estado);
  return {
    abrir: () => ejecutar(async () => { await cargar(); await galeria(); }, estado),
    reset: () => {revision=""; datos=null; cargado=false; $("formNovedad").reset(); estado(""); vista();}
  };
}
