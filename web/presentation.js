const stage = document.querySelector("#slides");
const slides = Array.from(stage.querySelectorAll(".slide"));
const notes = document.querySelector("#notes-panel");
const speaker = document.querySelector("#notes-speaker");
const noteText = document.querySelector("#notes-body");
let current = 0;

function show(index) {
  current = index;
  for (const [i, slide] of slides.entries()) slide.hidden = i !== index;
  speaker.textContent = slides[index].dataset.speaker;
  noteText.textContent = slides[index].dataset.notes;
}

function navigate(index) {
  if (index < 0 || index >= slides.length || index === current) return;
  history.pushState(null, "", "#" + slides[index].id);
  show(index);
  window.scrollTo(0, 0);
}

function syncLocation() {
  const index = locateSlide();
  if (location.hash && index < 0) return;
  show(Math.max(0, index));
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", syncLocation);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const key = event.key;
  if (key.toLowerCase() === "n") {
    notes.hidden = !notes.hidden;
    return;
  }
  if (key === "Escape") {
    notes.hidden = true;
    return;
  }
  if (key === " " && event.target instanceof Element && event.target.closest("a, button")) return;
  if (!["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End", " "].includes(key)) return;
  event.preventDefault();
  if (key === "Home") navigate(0);
  else if (key === "End") navigate(slides.length - 1);
  else navigate(current + (key === "ArrowLeft" || key === "PageUp" ? -1 : 1));
});

function locateSlide() {
  const target = document.getElementById(location.hash.slice(1));
  return slides.indexOf(target?.closest(".slide"));
}

show(Math.max(0, locateSlide()));
document.documentElement.classList.add("ready");
