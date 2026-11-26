(() => {
  let visita = null;
  let pulsado = false;
  let pendiente = false;

  function normalizar(texto) {
    return texto.normalize("NFC").toLowerCase();
  }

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
