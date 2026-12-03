const stage = document.querySelector("#slides");
const slides = Array.from(stage.querySelectorAll(".slide"));
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const position = document.querySelector("#position");
const progress = document.querySelector("#progress");
const contents = document.querySelector("#contents");
const overview = document.querySelector("#overview");
const fullscreen = document.querySelector("#fullscreen");
const chapters = document.querySelector("#chapters");
let current = 0;

const links = slides.map((slide) => {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = "#" + slide.id;
  link.textContent = slide.querySelector("h1, h2").textContent;
  item.append(link);
  chapters.append(item);
  return link;
});

function show(index) {
  if (index < 0 || index >= slides.length) return;
  stage.dataset.direction = index < current ? "back" : "forward";
  current = index;
  for (const [i, slide] of slides.entries()) {
    slide.hidden = i !== index;
    if (i === index) links[i].setAttribute("aria-current", "step");
    else links[i].removeAttribute("aria-current");
  }
  progress.value = index + 1;
  position.textContent = `${index + 1} / ${slides.length}`;
  // Keep the control focused when it reaches the deck boundary.
  previous.setAttribute("aria-disabled", String(index === 0));
  next.setAttribute("aria-disabled", String(index === slides.length - 1));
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

previous.addEventListener("click", () => navigate(current - 1));
next.addEventListener("click", () => navigate(current + 1));
window.addEventListener("hashchange", syncLocation);
contents.addEventListener("click", () => overview.showModal());
chapters.addEventListener("click", (event) => {
  if (event.target.closest("a")) overview.close();
});

async function toggleFullscreen() {
  if (!document.fullscreenEnabled) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The browser may refuse fullscreen. The slide controls still work.
  }
}

fullscreen.addEventListener("click", toggleFullscreen);
fullscreen.hidden = !document.fullscreenEnabled;
document.addEventListener("fullscreenchange", () => {
  const label = document.fullscreenElement ? "Vollbild beenden" : "Vollbild";
  fullscreen.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
  fullscreen.setAttribute("aria-label", label);
  fullscreen.title = label + " (F)";
});

document.addEventListener("keydown", (event) => {
  if (overview.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (key === "f") {
    toggleFullscreen();
  } else if (["arrowleft", "arrowright", "pageup", "pagedown", "home", "end"].includes(key)) {
    event.preventDefault();
    if (key === "home") navigate(0);
    else if (key === "end") navigate(slides.length - 1);
    else navigate(current + (key === "arrowleft" || key === "pageup" ? -1 : 1));
  }
});

progress.max = slides.length;
show(Math.max(0, slides.findIndex((slide) => "#" + slide.id === location.hash)));
document.documentElement.classList.add("ready");
document.querySelector(".tools").hidden = false;
document.querySelector(".controls").hidden = false;
