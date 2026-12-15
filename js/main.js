document.getElementById("anio").textContent = new Date().getFullYear();

const botonContraste = document.getElementById("botonContraste");
const textoContraste = document.getElementById("textoContraste");
const botonFx = document.getElementById("botonFx");
const textoFx = document.getElementById("textoFx");
const botonMenu = document.getElementById("botonMenu");
const menuMovil = document.getElementById("menuMovil");
const raiz = document.documentElement;
const CLAVE_TEMA = "contraste-preferido";
const CLAVE_FX = "fui-fx-activo";
const scanOverlay = document.querySelector(".hud-scan-overlay");
const hudToast = document.getElementById("hudToast");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let fxActivo = !prefersReduced;
let toastTimer = null;

function mostrarToast(msg) {
  if (!hudToast) return;
  hudToast.textContent = msg;
  hudToast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => hudToast.classList.remove("visible"), 2200);
}

function dispararBarrido() {
  if (!scanOverlay || !fxActivo) return;
  scanOverlay.classList.remove("activo");
  void scanOverlay.offsetWidth;
  scanOverlay.classList.add("activo");
}

function resaltarPanel(el) {
  if (!el) return;
  el.classList.remove("panel-ping");
  void el.offsetWidth;
  el.classList.add("panel-ping");
  setTimeout(() => el.classList.remove("panel-ping"), 950);
}

function textoDecode(el, target, duracionPasos = 14) {
  if (!el) return;
  clearInterval(el._decodeTimer);
  if (!fxActivo) {
    el.textContent = target;
    return;
  }
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_";
  let step = 0;
  el._decodeTimer = setInterval(() => {
    step++;
    const locked = Math.floor((target.length * step) / duracionPasos);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      if (i < locked || target[i] === " ") {
        out += target[i];
      } else {
        out += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    el.textContent = out;
    if (step >= duracionPasos) {
      clearInterval(el._decodeTimer);
      el.textContent = target;
    }
  }, 22);
}

/* Menú móvil FUI */
function cerrarMenuMovil() {
  if (!menuMovil || !botonMenu) return;
  menuMovil.hidden = true;
  botonMenu.setAttribute("aria-expanded", "false");
}

if (botonMenu && menuMovil) {
  botonMenu.addEventListener("click", () => {
    const abierto = !menuMovil.hidden;
    menuMovil.hidden = abierto;
    botonMenu.setAttribute("aria-expanded", String(!abierto));
  });
  menuMovil.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", cerrarMenuMovil);
  });
}

/* Modo HUD Oscuro / Claro */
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
try { preferido = localStorage.getItem(CLAVE_TEMA) === "1"; } catch (e) { preferido = false; }
aplicarContraste(preferido, false);

botonContraste.addEventListener("click", () => {
  const activo = botonContraste.getAttribute("aria-pressed") !== "true";
  aplicarContraste(activo, true);
  try { localStorage.setItem(CLAVE_TEMA, activo ? "1" : "0"); } catch (e) {}
});

/* Control FX ON / OFF */
function aplicarFx(activo, notificar = false) {
  fxActivo = activo && !prefersReduced;
  raiz.setAttribute("data-fx", fxActivo ? "on" : "off");
  if (botonFx) botonFx.setAttribute("aria-pressed", String(fxActivo));
  if (textoFx) textoFx.textContent = fxActivo ? "FX: ON" : "FX: OFF";
  if (notificar) {
    mostrarToast(fxActivo ? "FUI // ANIMACIONES ACTIVADAS" : "FUI // MODO ESTÁTICO");
  }
}

try {
  const savedFx = localStorage.getItem(CLAVE_FX);
  if (savedFx === "0") fxActivo = false;
} catch (e) {}
aplicarFx(fxActivo, false);

if (botonFx) {
  botonFx.addEventListener("click", () => {
    aplicarFx(!fxActivo, true);
    try { localStorage.setItem(CLAVE_FX, fxActivo ? "1" : "0"); } catch (e) {}
  });
}

/* Secuencia rápida de arranque FUI (1s, saltable al clic o Esc) */
const hudBoot = document.getElementById("hudBoot");
const hudBootLog = document.getElementById("hudBootLog");
const hudBootFill = document.getElementById("hudBootFill");

function cerrarBoot() {
  if (!hudBoot || hudBoot.classList.contains("oculto")) return;
  hudBoot.classList.add("oculto");
  setTimeout(() => { hudBoot.style.display = "none"; }, 480);
  iniciarContadoresHero();
}

function iniciarContadoresHero() {
  document.querySelectorAll("[data-decode]").forEach((el) => {
    textoDecode(el, el.getAttribute("data-decode") || "", 18);
  });
  if (!fxActivo) return;
  document.querySelectorAll("[data-count-to]").forEach((el) => {
    const to = parseInt(el.getAttribute("data-count-to") || "0", 10);
    const prefix = el.getAttribute("data-count-prefix") || "";
    let cur = 0;
    const stepMs = Math.max(38, Math.round(520 / Math.max(1, to)));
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

if (hudBoot && fxActivo) {
  const fases = [
    [25, "INIT // CASIMIRO.ONDO.SYS"],
    [55, "LOAD // MULTIMEDIA · RUST · 3D"],
    [85, "VERIFY // ACCESSIBILITY MATRIX OK"],
    [100, "READY // SYSTEM ONLINE"],
  ];
  fases.forEach(([pct, msg], i) => {
    setTimeout(() => {
      if (hudBootFill) hudBootFill.style.width = `${pct}%`;
      if (hudBootLog) hudBootLog.textContent = msg;
    }, i * 200);
  });
  setTimeout(cerrarBoot, 960);
  hudBoot.addEventListener("click", cerrarBoot);
} else {
  if (hudBoot) hudBoot.style.display = "none";
  iniciarContadoresHero();
}

/* Fondo vectorial FUI 60fps en Canvas */
const canvas = document.getElementById("hudCanvas");
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let ptrX = -999;
  let ptrY = -999;
  let radarAngle = 0;
  let scrollVel = 0;
  let lastScroll = window.scrollY;

  const NODES = 34;
  const nodes = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  for (let i = 0; i < NODES; i++) {
    nodes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      kind: i % 3,
    });
  }

  const hudCursorCoord = document.getElementById("hudCursorCoord");
  window.addEventListener("pointermove", (ev) => {
    ptrX = ev.clientX;
    ptrY = ev.clientY;
    if (hudCursorCoord) {
      hudCursorCoord.textContent = `PTR // ${String(Math.round(ptrX)).padStart(3, "0")}:${String(Math.round(ptrY)).padStart(3, "0")}`;
    }
  }, { passive: true });

  function drawHudCanvas() {
    if (fxActivo && !document.hidden) {
      ctx.clearRect(0, 0, w, h);
      const claro = raiz.getAttribute("data-contraste") === "alto";
      const rgb = claro ? "0,0,0" : "255,255,255";

      const curScroll = window.scrollY;
      scrollVel += (curScroll - lastScroll) * 0.15;
      scrollVel *= 0.85;
      lastScroll = curScroll;

      const rx = w * 0.14;
      const ry = h * 0.28;
      const rr = Math.min(w, h) * 0.24;
      radarAngle += 0.0045;

      ctx.strokeStyle = `rgba(${rgb}, 0.065)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rx, ry, rr * 0.62, radarAngle, radarAngle + Math.PI * 1.15);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${rgb}, 0.12)`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(radarAngle) * rr, ry + Math.sin(radarAngle) * rr);
      ctx.stroke();

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy - scrollVel * 0.08;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.1;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const pd = Math.hypot(n.x - ptrX, n.y - ptrY);
        if (pd < 190) {
          const alpha = (1 - pd / 190) * 0.24;
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(ptrX, ptrY);
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(${rgb}, 0.28)`;
        ctx.fillStyle = `rgba(${rgb}, 0.28)`;
        if (n.kind === 0) {
          ctx.beginPath();
          ctx.moveTo(n.x - 3, n.y); ctx.lineTo(n.x + 3, n.y);
          ctx.moveTo(n.x, n.y - 3); ctx.lineTo(n.x, n.y + 3);
          ctx.stroke();
        } else if (n.kind === 1) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y - 3);
          ctx.lineTo(n.x + 3, n.y);
          ctx.lineTo(n.x, n.y + 3);
          ctx.lineTo(n.x - 3, n.y);
          ctx.closePath();
          ctx.stroke();
        } else {
          ctx.fillRect(n.x - 1, n.y - 1, 2, 2);
        }
      }
    }
    requestAnimationFrame(drawHudCanvas);
  }
  requestAnimationFrame(drawHudCanvas);
}

/* Mira flotante HUD siguiendo el puntero */
const hudReticle = document.getElementById("hudReticle");
if (hudReticle && window.matchMedia("(hover: hover)").matches) {
  let tx = -100, ty = -100, cx = -100, cy = -100;
  let visible = false;

  window.addEventListener("pointermove", (ev) => {
    tx = ev.clientX;
    ty = ev.clientY;
    if (!visible && fxActivo) {
      visible = true;
      hudReticle.classList.add("visible");
    }
    const interactivo = ev.target && ev.target.closest("a, button, .tarjeta-proyecto, .metrica");
    hudReticle.classList.toggle("lock", Boolean(interactivo));
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    visible = false;
    hudReticle.classList.remove("visible");
  });

  function animReticle() {
    if (fxActivo && visible) {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      const half = hudReticle.classList.contains("lock") ? 24 : 17;
      hudReticle.style.transform = `translate3d(${(cx - half).toFixed(1)}px, ${(cy - half).toFixed(1)}px, 0)`;
    }
    requestAnimationFrame(animReticle);
  }
  requestAnimationFrame(animReticle);
}

/* Telemetría: reloj + progreso de scroll + regla lateral + nav scroll-spy fiable */
const hudClock = document.getElementById("hudClock");
const hudScrollPct = document.getElementById("hudScrollPct");
const hudProgreso = document.getElementById("hudProgreso");
const hudRailThumb = document.getElementById("hudRailThumb");
const hudRailVal = document.getElementById("hudRailVal");
const cabecera = document.querySelector(".cabecera");
const enlacesNav = [...document.querySelectorAll(".cabecera__nav a")];
const secciones = document.querySelectorAll(".seccion, .tarjeta-lateral");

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

function revelarVisibles() {
  const vh = window.innerHeight || 900;
  const alFinal = window.scrollY + vh >= document.documentElement.scrollHeight - 40;
  secciones.forEach((sec) => {
    if (sec.classList.contains("visible")) return;
    const r = sec.getBoundingClientRect();
    if (alFinal || r.top < vh + 160) {
      sec.classList.add("visible");
    }
  });
}

if ("IntersectionObserver" in window) {
  const obsVis = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((ent) => {
        if (ent.isIntersecting) {
          ent.target.classList.add("visible");
          obsVis.unobserve(ent.target);
        }
      });
    },
    { threshold: 0, rootMargin: "120px 0px 120px 0px" }
  );
  secciones.forEach((sec) => obsVis.observe(sec));
}

function actualizarNavActivo() {
  const scrollPos = window.scrollY + 180;
  let actualId = "sobre-mi";
  const candidatas = ["sobre-mi", "proyectos", "experiencia", "formacion", "trayectoria"];
  for (const id of candidatas) {
    const el = document.getElementById(id);
    if (!el || el.hidden) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= scrollPos) actualId = id;
  }
  enlacesNav.forEach((a) => {
    const hrefId = (a.getAttribute("href") || "").replace("#", "");
    a.classList.toggle("activo", hrefId === actualId);
  });
}

function actualizarScroll() {
  const scrollY = window.scrollY;
  cabecera.classList.toggle("cabecera--comprimida", scrollY > 40);
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, Math.round((scrollY / max) * 100)));
  if (hudProgreso) hudProgreso.style.width = `${pct}%`;
  if (hudScrollPct) hudScrollPct.textContent = `SCAN ${String(pct).padStart(2, "0")}%`;
  if (hudRailThumb) hudRailThumb.style.top = `${Math.min(92, pct * 0.92)}%`;
  if (hudRailVal) hudRailVal.textContent = String(pct).padStart(3, "0");
  revelarVisibles();
  actualizarNavActivo();
}
actualizarScroll();
window.addEventListener("scroll", actualizarScroll, { passive: true });
window.addEventListener("resize", revelarVisibles, { passive: true });

/* Clic en enlaces de navegación -> resaltar panel destino con ping FUI */
document.querySelectorAll('.cabecera__nav a, .menu-movil a').forEach((link) => {
  link.addEventListener("click", () => {
    const id = (link.getAttribute("href") || "").replace("#", "");
    const target = document.getElementById(id);
    if (target) {
      target.classList.add("visible");
      setTimeout(() => resaltarPanel(target), 260);
    }
  });
});

/* Spotlight del puntero sobre paneles HUD */
document.querySelectorAll("[data-hud-track]").forEach((panel) => {
  panel.addEventListener("pointermove", (ev) => {
    const r = panel.getBoundingClientRect();
    panel.style.setProperty("--mx", `${Math.round(ev.clientX - r.left)}px`);
    panel.style.setProperty("--my", `${Math.round(ev.clientY - r.top)}px`);
  });
  panel.addEventListener("pointerleave", () => {
    panel.style.setProperty("--mx", "-500px");
    panel.style.setProperty("--my", "-500px");
  });
});

/* Filtro interactivo por disciplina (oculta tarjetas/items no coincidentes + cuenta coincidencias) */
const botonesFiltro = document.querySelectorAll(".filtro-btn");
const bloquesArea = document.querySelectorAll("[data-filter-trigger]");
const seccionesFiltrables = document.querySelectorAll("[data-filter-section]");
const chipsFiltrables = document.querySelectorAll("#habilidades [data-areas]");
const filtroEstado = document.getElementById("filtroEstado");

const NOMBRES_FILTRO = {
  all: "VISTA COMPLETA",
  software: "SOFTWARE & MOTORES",
  diseno: "DISEÑO & EDITORIAL",
  "3d": "3D & IMPRESIÓN 3D",
  docencia: "ACCESIBILIDAD & DOCENCIA",
};

const DESTINO_FILTRO = {
  software: "proyectos",
  diseno: "experiencia",
  "3d": "trayectoria",
  docencia: "trayectoria",
};

const hudFiltroBar = document.getElementById("hudFiltroBar");
const hudFiltroBarTexto = document.getElementById("hudFiltroBarTexto");
const hudFiltroReset = document.getElementById("hudFiltroReset");

function aplicarFiltro(area, notificar = true, saltar = false) {
  botonesFiltro.forEach((btn) => {
    const activo = btn.dataset.filter === area;
    btn.classList.toggle("activo", activo);
    btn.setAttribute("aria-pressed", String(activo));
  });
  bloquesArea.forEach((blq) => {
    const activo = blq.dataset.filterTrigger === area;
    blq.classList.toggle("activo", activo);
    blq.setAttribute("aria-pressed", String(activo));
  });

  let totalCoincidencias = 0;
  let primeraSeccionVisible = null;

  // Filtrar secciones principales (oculta elementos no coincidentes para respuesta clara)
  seccionesFiltrables.forEach((sec) => {
    const items = sec.querySelectorAll("[data-areas]");
    let visibles = 0;
    items.forEach((item) => {
      const areas = (item.getAttribute("data-areas") || "").split(/\s+/);
      const match = area === "all" || areas.includes(area);
      item.classList.toggle("filtrado-oculto", !match);
      item.classList.toggle("filtrado-destacado", area !== "all" && match);
      if (match) visibles++;
    });
    totalCoincidencias += visibles;
    const badge = sec.querySelector("[data-sec-count]");
    if (badge) {
      badge.textContent = area === "all" ? "" : `[${visibles}/${items.length}]`;
    }
    sec.hidden = area !== "all" && visibles === 0;
    if (!sec.hidden) {
      sec.classList.add("visible");
      if (!primeraSeccionVisible) primeraSeccionVisible = sec;
    }
  });

  // En Stack Técnico: resaltar coincidentes y atenuar resto
  chipsFiltrables.forEach((chip) => {
    const areas = (chip.getAttribute("data-areas") || "").split(/\s+/);
    const match = area === "all" || areas.includes(area);
    chip.classList.toggle("filtrado-atenuado", !match);
    chip.classList.toggle("filtrado-destacado", area !== "all" && match);
  });

  if (filtroEstado) {
    filtroEstado.textContent =
      area === "all"
        ? "MODO: VISTA COMPLETA"
        : `MODO: ${NOMBRES_FILTRO[area] || area.toUpperCase()} · ${totalCoincidencias} ITEMS`;
  }

  if (hudFiltroBar && hudFiltroBarTexto) {
    if (area === "all") {
      hudFiltroBar.hidden = true;
    } else {
      hudFiltroBarTexto.textContent = `FILTRO // ${NOMBRES_FILTRO[area] || area} (${totalCoincidencias})`;
      hudFiltroBar.hidden = false;
    }
  }

  if (saltar && area !== "all") {
    const prefId = DESTINO_FILTRO[area];
    const destino = (prefId && document.getElementById(prefId) && !document.getElementById(prefId).hidden)
      ? document.getElementById(prefId)
      : primeraSeccionVisible;
    if (destino) {
      destino.scrollIntoView({ behavior: fxActivo ? "smooth" : "auto", block: "start" });
      setTimeout(() => resaltarPanel(destino), 320);
    }
  }

  actualizarScroll();
  if (notificar) {
    dispararBarrido();
    mostrarToast(
      area === "all"
        ? "FILTRO // VISTA COMPLETA"
        : `FILTRO // ${NOMBRES_FILTRO[area] || area} (${totalCoincidencias})`
    );
  }
}

botonesFiltro.forEach((btn) => {
  btn.addEventListener("click", () => {
    const area = btn.dataset.filter || "all";
    aplicarFiltro(area, true, area !== "all");
  });
});

bloquesArea.forEach((blq) => {
  blq.addEventListener("click", () => {
    const target = blq.dataset.filterTrigger || "all";
    const yaActivo = blq.classList.contains("activo");
    const next = yaActivo ? "all" : target;
    aplicarFiltro(next, true, next !== "all");
  });
});

if (hudFiltroReset) {
  hudFiltroReset.addEventListener("click", () => {
    aplicarFiltro("all", true, false);
    window.scrollTo({ top: 0, behavior: fxActivo ? "smooth" : "auto" });
  });
}

/* Inspector interactivo del Stack (sin doble disparo click+focus) */
const stackInspector = document.getElementById("stackInspector");
const stackInspectorTexto = document.getElementById("stackInspectorTexto");
const chipBtns = document.querySelectorAll(".chip-btn");

chipBtns.forEach((chip) => {
  chip.addEventListener("click", () => {
    chipBtns.forEach((c) => c.classList.remove("activo"));
    chip.classList.add("activo");
    const info = chip.dataset.info || chip.textContent;
    if (stackInspector) {
      stackInspector.classList.add("flash");
      setTimeout(() => stackInspector.classList.remove("flash"), 300);
    }
    textoDecode(stackInspectorTexto, info, 12);
  });
});

/* Copiar contacto al portapapeles con fallback fiable + icono check */
async function copiarTexto(val) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(val);
      return true;
    } catch (e) {}
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = val;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

document.querySelectorAll(".btn-copiar").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.dataset.copy || "";
    const ok = await copiarTexto(val);
    const useEl = btn.querySelector("use");
    if (ok) {
      btn.classList.add("copiado");
      if (useEl) useEl.setAttribute("href", "#fui-check");
      mostrarToast(`COPIADO // ${val}`);
      setTimeout(() => {
        btn.classList.remove("copiado");
        if (useEl) useEl.setAttribute("href", "#fui-copy");
      }, 1500);
    } else {
      mostrarToast(`DATO // ${val}`);
    }
  });
});

/* Atajos de teclado FUI: 1-6 secciones, M modo, F fx, Escape cerrar/reset */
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
  if (ev.key === "Escape") {
    if (hudBoot && !hudBoot.classList.contains("oculto")) {
      cerrarBoot();
    } else if (menuMovil && !menuMovil.hidden) {
      cerrarMenuMovil();
    } else {
      aplicarFiltro("all", true);
    }
    return;
  }
  if (SECCIONES_TECLA[ev.key]) {
    const target = document.querySelector(SECCIONES_TECLA[ev.key]);
    if (target) {
      target.classList.add("visible");
      target.scrollIntoView({ behavior: fxActivo ? "smooth" : "auto" });
      setTimeout(() => resaltarPanel(target), 280);
    }
  } else if (ev.key === "m" || ev.key === "M") {
    botonContraste.click();
  } else if (ev.key === "f" || ev.key === "F") {
    if (botonFx) botonFx.click();
  }
});
