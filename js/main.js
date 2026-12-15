document.getElementById("anio").textContent = new Date().getFullYear();

const botonContraste = document.getElementById("botonContraste");
const textoContraste = document.getElementById("textoContraste");
const raiz = document.documentElement;
const CLAVE = "contraste-preferido";
const scanOverlay = document.querySelector(".hud-scan-overlay");
const hudToast = document.getElementById("hudToast");

let toastTimer = null;
function mostrarToast(msg) {
  if (!hudToast) return;
  hudToast.textContent = msg;
  hudToast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => hudToast.classList.remove("visible"), 2200);
}

function dispararBarrido() {
  if (!scanOverlay) return;
  scanOverlay.classList.remove("activo");
  void scanOverlay.offsetWidth;
  scanOverlay.classList.add("activo");
}

function aplicarContraste(activo, conAnim = false) {
  if (activo) {
    raiz.setAttribute("data-contraste", "alto");
    if (textoContraste) textoContraste.textContent = "MODO OSCURO";
  } else {
    raiz.removeAttribute("data-contraste");
    if (textoContraste) textoContraste.textContent = "MODO CLARO";
  }
  botonContraste.setAttribute("aria-pressed", String(activo));
  if (conAnim) {
    dispararBarrido();
    mostrarToast(activo ? "HUD // MODO CLARO ACTIVADO" : "HUD // MODO OSCURO ACTIVADO");
  }
}

let preferido = false;
try {
  preferido = localStorage.getItem(CLAVE) === "1";
} catch (e) {
  preferido = false;
}
aplicarContraste(preferido, false);

botonContraste.addEventListener("click", () => {
  const activo = botonContraste.getAttribute("aria-pressed") !== "true";
  aplicarContraste(activo, true);
  try {
    localStorage.setItem(CLAVE, activo ? "1" : "0");
  } catch (e) {
    /* almacenamiento no disponible */
  }
});

/* Telemetría: reloj + progreso de scroll + barra HUD */
const hudClock = document.getElementById("hudClock");
const hudScrollPct = document.getElementById("hudScrollPct");
const hudProgreso = document.getElementById("hudProgreso");
const cabecera = document.querySelector(".cabecera");

function actualizarReloj() {
  if (!hudClock) return;
  const ahora = new Date();
  const h = String(ahora.getHours()).padStart(2, "0");
  const m = String(ahora.getMinutes()).padStart(2, "0");
  const s = String(ahora.getSeconds()).padStart(2, "0");
  hudClock.textContent = `CLK // ${h}:${m}:${s}`;
}
actualizarReloj();
setInterval(actualizarReloj, 1000);

function actualizarScroll() {
  const scrollY = window.scrollY;
  cabecera.classList.toggle("cabecera--comprimida", scrollY > 40);
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, Math.round((scrollY / max) * 100)));
  if (hudProgreso) hudProgreso.style.width = `${pct}%`;
  if (hudScrollPct) hudScrollPct.textContent = `SCAN ${String(pct).padStart(2, "0")}%`;
}
actualizarScroll();
window.addEventListener("scroll", actualizarScroll, { passive: true });

/* Spotlight y coordenadas del puntero sobre paneles HUD */
const hudCursorCoord = document.getElementById("hudCursorCoord");
document.querySelectorAll("[data-hud-track]").forEach((panel) => {
  panel.addEventListener("pointermove", (ev) => {
    const r = panel.getBoundingClientRect();
    const x = Math.round(ev.clientX - r.left);
    const y = Math.round(ev.clientY - r.top);
    panel.style.setProperty("--mx", `${x}px`);
    panel.style.setProperty("--my", `${y}px`);
    if (hudCursorCoord) {
      hudCursorCoord.textContent = `PTR // ${String(x).padStart(3, "0")}:${String(y).padStart(3, "0")}`;
    }
  });
  panel.addEventListener("pointerleave", () => {
    panel.style.setProperty("--mx", "-500px");
    panel.style.setProperty("--my", "-500px");
  });
});

/* Efecto decode en el código de expediente + contadores */
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReduced) {
  document.querySelectorAll("[data-decode]").forEach((el) => {
    const target = el.getAttribute("data-decode") || "";
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-";
    let step = 0;
    const total = 18;
    const timer = setInterval(() => {
      step++;
      const progress = step / total;
      const locked = Math.floor(target.length * progress);
      let out = "";
      for (let i = 0; i < target.length; i++) {
        if (i < locked || target[i] === " ") {
          out += target[i];
        } else {
          out += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = out;
      if (step >= total) {
        clearInterval(timer);
        el.textContent = target;
      }
    }, 28);
  });

  document.querySelectorAll("[data-count-to]").forEach((el) => {
    const to = parseInt(el.getAttribute("data-count-to") || "0", 10);
    const prefix = el.getAttribute("data-count-prefix") || "";
    let cur = 0;
    const stepMs = Math.max(40, Math.round(550 / Math.max(1, to)));
    const t = setInterval(() => {
      cur++;
      el.textContent = `${prefix}${cur}`;
      if (cur >= to) {
        clearInterval(t);
        el.textContent = `${prefix}${to}`;
      }
    }, stepMs);
  });
}

/* Filtro interactivo por disciplina */
const botonesFiltro = document.querySelectorAll(".filtro-btn");
const bloquesArea = document.querySelectorAll("[data-filter-trigger]");
const itemsFiltrables = document.querySelectorAll("[data-areas]");
const filtroEstado = document.getElementById("filtroEstado");

const NOMBRES_FILTRO = {
  all: "VISTA COMPLETA",
  software: "SOFTWARE & MOTORES",
  diseno: "DISEÑO & EDITORIAL",
  "3d": "3D & IMPRESIÓN 3D",
  docencia: "ACCESIBILIDAD & DOCENCIA",
};

function aplicarFiltro(area, notificar = true) {
  botonesFiltro.forEach((btn) => {
    const activo = btn.dataset.filter === area;
    btn.classList.toggle("activo", activo);
    btn.setAttribute("aria-pressed", String(activo));
  });
  bloquesArea.forEach((blq) => {
    blq.classList.toggle("activo", blq.dataset.filterTrigger === area);
  });

  itemsFiltrables.forEach((item) => {
    const areas = (item.getAttribute("data-areas") || "").split(/\s+/);
    if (area === "all") {
      item.classList.remove("filtrado-atenuado", "filtrado-destacado");
    } else if (areas.includes(area)) {
      item.classList.remove("filtrado-atenuado");
      item.classList.add("filtrado-destacado");
    } else {
      item.classList.remove("filtrado-destacado");
      item.classList.add("filtrado-atenuado");
    }
  });

  if (filtroEstado) {
    filtroEstado.textContent = `MODO: ${NOMBRES_FILTRO[area] || area.toUpperCase()}`;
  }
  if (notificar) {
    dispararBarrido();
    mostrarToast(`FILTRO // ${NOMBRES_FILTRO[area] || area}`);
  }
}

botonesFiltro.forEach((btn) => {
  btn.addEventListener("click", () => aplicarFiltro(btn.dataset.filter || "all", true));
});

bloquesArea.forEach((blq) => {
  blq.addEventListener("click", () => {
    const target = blq.dataset.filterTrigger || "all";
    const yaActivo = blq.classList.contains("activo");
    aplicarFiltro(yaActivo ? "all" : target, true);
  });
});

/* Inspector interactivo del Stack Técnico */
const stackInspectorTexto = document.getElementById("stackInspectorTexto");
const chipBtns = document.querySelectorAll(".chip-btn");
chipBtns.forEach((chip) => {
  const activar = () => {
    chipBtns.forEach((c) => c.classList.remove("activo"));
    chip.classList.add("activo");
    if (stackInspectorTexto) {
      stackInspectorTexto.textContent = chip.dataset.info || chip.textContent;
    }
  };
  chip.addEventListener("click", activar);
  chip.addEventListener("focus", activar);
});

/* Copiar contacto al portapapeles */
document.querySelectorAll(".btn-copiar").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.dataset.copy || "";
    try {
      await navigator.clipboard.writeText(val);
      mostrarToast(`COPIADO // ${val}`);
    } catch (e) {
      mostrarToast(`DATO // ${val}`);
    }
  });
});

/* Atajos de teclado FUI: 1-6 secciones, M modo, Escape reset */
const SECCIONES_TECLA = {
  "1": "#sobre-mi",
  "2": "#proyectos",
  "3": "#experiencia",
  "4": "#formacion",
  "5": "#trayectoria",
  "6": "#habilidades",
};
document.addEventListener("keydown", (ev) => {
  if (ev.target && ["INPUT", "TEXTAREA"].includes(ev.target.tagName)) return;
  if (SECCIONES_TECLA[ev.key]) {
    const target = document.querySelector(SECCIONES_TECLA[ev.key]);
    if (target) target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  } else if (ev.key === "m" || ev.key === "M") {
    botonContraste.click();
  } else if (ev.key === "Escape") {
    aplicarFiltro("all", true);
  }
});

/* Animación de aparición al hacer scroll */
const secciones = document.querySelectorAll(".seccion, .tarjeta-lateral");
const revelarSiVisible = () => {
  const vh = window.innerHeight || 900;
  secciones.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.top < vh + 60) {
      sec.classList.add("visible");
    }
  });
};
revelarSiVisible();

if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: "0px 0px 60px 0px" }
  );
  secciones.forEach((seccion) => {
    if (!seccion.classList.contains("visible")) {
      observador.observe(seccion);
    }
  });
} else {
  secciones.forEach((seccion) => seccion.classList.add("visible"));
}

/* Resalta el enlace de navegación de la sección visible */
const enlacesNav = document.querySelectorAll(".cabecera__nav a");
const mapaEnlaces = new Map();
enlacesNav.forEach((enlace) => {
  const id = enlace.getAttribute("href").replace("#", "");
  mapaEnlaces.set(id, enlace);
});

if ("IntersectionObserver" in window) {
  const observadorNav = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        const enlace = mapaEnlaces.get(entrada.target.id);
        if (!enlace) return;
        if (entrada.isIntersecting) {
          enlacesNav.forEach((a) => a.classList.remove("activo"));
          enlace.classList.add("activo");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((seccion) => observadorNav.observe(seccion));
}
