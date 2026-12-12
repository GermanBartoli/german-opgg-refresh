(() => {
  let visita = null;
  let pulsado = false;
  let pendiente = false;

  function normalizar(texto) {
    return texto.normalize("NFC").toLowerCase();
  }

  // Solo aceptamos la abreviatura que el servidor confirmó al abrir el documento.
  // En los cambios de jugador la cabecera anterior puede permanecer unos instantes.
  function leerAbreviaturaInicial() {
    const titulo = document.querySelector("#content-header h1")?.textContent.trim();
    const partes = titulo?.match(/^([^#]+)#([^#]+)$/);
    if (!partes || !partes[1].includes(" ")) return null;
    const url = location.origin + location.pathname;
    const navegacion = performance.getEntriesByType("navigation")[0];
    if (navegacion?.name.split(/[?#]/, 1)[0] !== url ||
        document.querySelector('link[rel="canonical"]')?.href !== url) return null;
    return {
      ruta: location.pathname,
      corto: normalizar(partes[1].replaceAll(" ", "") + "-" + partes[2]),
      completo: normalizar(partes[1] + "-" + partes[2])
    };
  }

  const inicial = leerAbreviaturaInicial();

  function comprobar() {
    pendiente = false;
    const ruta = location.pathname.match(/^\/(?:[\w-]+\/)?lol\/summoners\/([^/]+)\/([^/]+)/i);
    let perfil = null;
    if (ruta) {
      try {
        perfil = normalizar(decodeURIComponent(ruta[2]));
      } catch {
        return;
      }
    }
    if (inicial?.ruta === location.pathname && inicial.corto === perfil) perfil = inicial.completo;
    const clave = ruta && ruta[1] + "/" + perfil;
    if (clave !== visita) {
      visita = clave;
      pulsado = false;
    }
    if (!perfil || pulsado) return;

    // Al cambiar de jugador, OP.GG puede conservar brevemente la cabecera anterior.
    const cabecera = document.getElementById("content-header");
    const titulo = cabecera?.querySelector("h1");
    const riotId = titulo?.textContent.trim();
    if (!riotId || normalizar(riotId.replace(/#([^#]+)$/, "-$1")) !== perfil) return;

    // El botón principal y la fecha de actualización comparten el mismo bloque en todos los idiomas.
    const boton = cabecera.querySelector('div:has(> [data-tooltip-id="opgg-tooltip"]) > div > button.bg-main-500:first-child');
    if (!boton || boton.matches(":disabled, [aria-disabled=true]") || !boton.getClientRects().length) return;
    pulsado = true;
    boton.click();
  }

  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(comprobar);
  }

  new MutationObserver(programar).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ["disabled", "aria-disabled", "class"]
  });
  window.navigation?.addEventListener("currententrychange", programar);
  window.addEventListener("pageshow", evento => {
    if (evento.persisted) visita = null;
    programar();
  });
  programar();
})();
