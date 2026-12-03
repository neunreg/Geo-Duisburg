const stage = document.querySelector("#slides");
const slides = Array.from(stage.querySelectorAll(".slide"));
let current = 0;

function show(index) {
  current = index;
  for (const [i, slide] of slides.entries()) slide.hidden = i !== index;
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

window.addEventListener("hashchange", syncLocation);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const key = event.key;
  if (!["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"].includes(key)) return;
  event.preventDefault();
  if (key === "Home") navigate(0);
  else if (key === "End") navigate(slides.length - 1);
  else navigate(current + (key === "ArrowLeft" || key === "PageUp" ? -1 : 1));
});

show(Math.max(0, slides.findIndex((slide) => "#" + slide.id === location.hash)));
document.documentElement.classList.add("ready");
