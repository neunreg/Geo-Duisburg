const viewport = document.querySelector("#slides");
const track = document.querySelector("#track");
const slides = Array.from(track.querySelectorAll(".slide"));
const progressBar = document.querySelector("#progress-bar");
const hud = document.querySelector("#hud");
const dotsWrap = document.querySelector("#dots");
const counter = document.querySelector("#slide-counter");
const btnPrev = document.querySelector("#btn-prev");
const btnNext = document.querySelector("#btn-next");
const notesPanel = document.querySelector("#notes-panel");
const notesSpeaker = document.querySelector("#notes-speaker");
const notesBody = document.querySelector("#notes-body");

let current = 0;
let wheelLock = 0;

// Build dot buttons
const dotButtons = slides.map((slide, idx) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("role", "tab");
  b.setAttribute("aria-label", `Folie ${idx + 1}`);
  b.addEventListener("click", () => navigate(idx));
  dotsWrap.appendChild(b);
  return b;
});

function pad(n) {
  return String(n).padStart(2, "0");
}

function render(index, dragOffsetPx = 0) {
  const basePercent = -index * 100;
  track.style.transform = dragOffsetPx
    ? `translate3d(calc(${basePercent}vw + ${dragOffsetPx}px), 0, 0)`
    : `translate3d(${basePercent}vw, 0, 0)`;
}

function show(index) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  render(current);

  slides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === current);
    slide.setAttribute("aria-hidden", String(i !== current));
  });

  dotButtons.forEach((b, i) => b.setAttribute("aria-selected", String(i === current)));

  const total = slides.length;
  if (counter) counter.textContent = `${pad(current + 1)} / ${pad(total)}`;
  if (progressBar) progressBar.style.transform = `scaleX(${(current + 1) / total})`;
  if (btnPrev) btnPrev.disabled = current === 0;
  if (btnNext) btnNext.disabled = current === total - 1;

  const active = slides[current];
  if (hud) hud.classList.toggle("on-dark", active.classList.contains("is-dark"));

  if (notesSpeaker && notesBody) {
    notesSpeaker.textContent = active.dataset.speaker || "";
    notesBody.textContent = active.dataset.notes || "";
  }
}

function navigate(index) {
  const clamped = Math.max(0, Math.min(slides.length - 1, index));
  if (clamped === current) {
    render(current);
    return;
  }
  history.pushState(null, "", "#" + slides[clamped].id);
  show(clamped);
}

function syncLocation() {
  const idx = slides.findIndex((s) => "#" + s.id === location.hash);
  show(idx >= 0 ? idx : 0);
}

// Clickable place jump links
document.querySelectorAll("[data-goto]").forEach((el) => {
  el.addEventListener("click", () => navigate(Number(el.dataset.goto)));
});

// HUD arrows
btnPrev.addEventListener("click", () => navigate(current - 1));
btnNext.addEventListener("click", () => navigate(current + 1));

// Keyboard navigation + N for notes
window.addEventListener("hashchange", syncLocation);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (key === "n" || key === "N") {
    notesPanel.hidden = !notesPanel.hidden;
    return;
  }
  if (event.shiftKey) return;
  if (!["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End", " "].includes(key)) return;
  event.preventDefault();
  if (key === "Home") navigate(0);
  else if (key === "End") navigate(slides.length - 1);
  else if (key === "ArrowLeft" || key === "PageUp") navigate(current - 1);
  else navigate(current + 1);
});

// Pointer drag-to-swipe (mouse + touch) with rubber-band edge resistance
let dragging = false;
let startX = 0;
let startY = 0;
let deltaX = 0;
let lockedAxis = null;

viewport.addEventListener("pointerdown", (e) => {
  if (e.target.closest("a, button, .hud, .notes-panel")) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  dragging = true;
  startX = e.clientX;
  startY = e.clientY;
  deltaX = 0;
  lockedAxis = null;
  viewport.classList.add("is-dragging");
  viewport.setPointerCapture(e.pointerId);
});

viewport.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  if (!lockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
    lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
  }
  if (lockedAxis !== "x") return;

  // Rubber-band resistance at first & last slide
  const atEdge = (current === 0 && dx > 0) || (current === slides.length - 1 && dx < 0);
  deltaX = atEdge ? dx * 0.28 : dx;
  render(current, deltaX);
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  viewport.classList.remove("is-dragging");
  const threshold = Math.min(110, window.innerWidth * 0.14);
  if (deltaX < -threshold && current < slides.length - 1) navigate(current + 1);
  else if (deltaX > threshold && current > 0) navigate(current - 1);
  else render(current);
  deltaX = 0;
}

viewport.addEventListener("pointerup", endDrag);
viewport.addEventListener("pointercancel", endDrag);

// Trackpad horizontal swipe / mouse wheel (debounced)
viewport.addEventListener("wheel", (e) => {
  const now = Date.now();
  if (now - wheelLock < 420) return;
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(delta) < 28) return;
  wheelLock = now;
  navigate(current + (delta > 0 ? 1 : -1));
}, { passive: true });

syncLocation();
