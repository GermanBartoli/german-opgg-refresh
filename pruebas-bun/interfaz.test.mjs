import test from "node:test";
import assert from "node:assert/strict";
test("Solo actualiza una vez por visita y espera a que coincida el nuevo jugador", async () => {
  const location = { pathname: "/lol/summoners/las/uno-123" };
  let titulo = "Uno#123",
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
  const claves = ["location", "window", "document", "MutationObserver", "requestAnimationFrame"];
  const previo = claves.map((k) => Object.getOwnPropertyDescriptor(globalThis, k));
  try {
    Object.assign(globalThis, {
      location,
      window: { addEventListener() {} },
      document: { querySelector: () => null, getElementById: () => cabecera },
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
    location.pathname = "/lol/summoners/las/%ZZ";
    observar();
    assert.equal(pulsos, 2);
  } finally {
    claves.forEach((k, i) => {
      if (previo[i]) Object.defineProperty(globalThis, k, previo[i]);
      else delete globalThis[k];
    });
  }
});
