const stage = document.querySelector("#slides");
const slides = Array.from(stage.querySelectorAll(".slide"));
const counter = document.querySelector("#slide-counter");
const progressBar = document.querySelector("#progress-bar");
const btnPrev = document.querySelector("#btn-prev");
const btnNext = document.querySelector("#btn-next");
const notesPanel = document.querySelector("#notes-panel");
const notesSpeaker = document.querySelector("#notes-speaker");
const notesBody = document.querySelector("#notes-body");

let current = 0;

function pad(n) {
  return String(n).padStart(2, "0");
}

function show(index) {
  current = index;
  for (let i = 0; i < slides.length; i++) {
    slides[i].hidden = i !== index;
  }
  const total = slides.length;
  if (counter) counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
  if (progressBar) progressBar.style.width = `${((index + 1) / total) * 100}%`;
  if (btnPrev) btnPrev.disabled = index === 0;
  if (btnNext) btnNext.disabled = index === total - 1;

  const active = slides[index];
  if (notesSpeaker && notesBody && active) {
    notesSpeaker.textContent = active.dataset.speaker || "";
    notesBody.textContent = active.dataset.notes || "";
  }
}

function navigate(index) {
  if (index < 0 || index >= slides.length || index === current) return;
  history.pushState(null, "", "#" + slides[index].id);
  show(index);
  window.scrollTo(0, 0);
}

function syncLocation() {
  const index = slides.findIndex((slide) => "#" + slide.id === location.hash);
  if (location.hash && index < 0) return;
  show(Math.max(0, index));
  window.scrollTo(0, 0);
}

if (btnPrev) btnPrev.addEventListener("click", () => navigate(current - 1));
if (btnNext) btnNext.addEventListener("click", () => navigate(current + 1));

window.addEventListener("hashchange", syncLocation);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (key === "n" || key === "N") {
    if (notesPanel) notesPanel.hidden = !notesPanel.hidden;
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

show(Math.max(0, slides.findIndex((slide) => "#" + slide.id === location.hash)));
