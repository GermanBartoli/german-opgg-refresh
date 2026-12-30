import test from "node:test";
import assert from "node:assert/strict";
test("Solo actualiza una vez por visita y espera a que coincida el nuevo jugador", async () => {
  const location = { origin: "https://www.op.gg", pathname: "/lol/summoners/las/unouno-123" };
  const url = location.origin + location.pathname;
  let paginas;
  let titulo = "Uno Uno#123",
    observar,
    pulsos = 0;
  const boton = {
    click() {
      pulsos++;
    },
    matches: () => false,
    getClientRects: () => [{}],
  };
  const cabecera = { querySelector: (s) => (s === "h1" ? { textContent: titulo } : boton) };
  const claves = [
    "location",
    "window",
    "document",
    "MutationObserver",
    "requestAnimationFrame",
    "performance",
  ];
  const previo = claves.map((k) => Object.getOwnPropertyDescriptor(globalThis, k));
  try {
    Object.assign(globalThis, {
      location,
      window: {
        addEventListener(tipo, fn) {
          if (tipo === "pageshow") paginas = fn;
        },
      },
      document: {
        querySelector: (s) => (s.includes("canonical") ? { href: url } : { textContent: titulo }),
        getElementById: () => cabecera,
      },
      performance: { getEntriesByType: () => [{ name: url }] },
      MutationObserver: class {
        constructor(f) {
          observar = f;
        }
        observe() {}
      },
      requestAnimationFrame: (f) => f(),
    });
    await import("../actualizar.js");
    observar();
    assert.equal(pulsos, 1);
    location.pathname = "/lol/summoners/las/dos-321";
    observar();
    assert.equal(pulsos, 1);
    titulo = "Dos#321";
    observar();
    observar();
    assert.equal(pulsos, 2);
    paginas({ persisted: false });
    assert.equal(pulsos, 2);
    paginas({ persisted: true });
    assert.equal(pulsos, 3);
    location.pathname = "/lol/summoners/las/%ZZ";
    observar();
    assert.equal(pulsos, 3);
  } finally {
    claves.forEach((k, i) => {
      if (previo[i]) Object.defineProperty(globalThis, k, previo[i]);
      else delete globalThis[k];
    });
  }
});
