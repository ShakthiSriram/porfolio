const scrollProgress = document.createElement("div");
scrollProgress.className = "scroll-progress";
scrollProgress.setAttribute("aria-hidden", "true");
document.body.prepend(scrollProgress);

const backToTop = document.createElement("button");
backToTop.className = "back-to-top";
backToTop.type = "button";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.textContent = "↑";
document.body.append(backToTop);

function updateScrollUI() {
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollRange > 0 ? window.scrollY / scrollRange : 0;
  scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  backToTop.classList.toggle("visible", window.scrollY > 420);
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("open", !open);
  });
}

const projectFilters = document.querySelectorAll(".project-filter");
const projectCards = document.querySelectorAll("[data-project-category]");

projectFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.projectFilter;
    projectFilters.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.projectCategory.split(" ").includes(filter);
      card.classList.toggle("filtered-out", !matches);
    });
  });
});

function updateTimelineRails() {
  document.querySelectorAll(".education-timeline, .experience-list").forEach((timeline) => {
    const bounds = timeline.getBoundingRect?.() || timeline.getBoundingClientRect();
    const viewportPoint = window.innerHeight * 0.72;
    const progress = Math.min(100, Math.max(0, ((viewportPoint - bounds.top) / bounds.height) * 100));
    timeline.style.setProperty("--timeline-progress", `${progress}%`);
  });
}

window.addEventListener("scroll", updateTimelineRails, { passive: true });
updateTimelineRails();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 45}ms`;
  revealObserver.observe(element);
});

const portrait = document.querySelector(".portrait-frame");
const finePointer = window.matchMedia("(pointer: fine)");

if (portrait && finePointer.matches) {
  portrait.addEventListener("pointermove", (event) => {
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portrait.style.transform = `translate3d(${x * 8}px, ${y * 8 - 5}px, 0) rotate(0deg)`;
  });

  portrait.addEventListener("pointerleave", () => {
    portrait.style.transform = "";
  });
}

const skillNetwork = document.querySelector(".skill-network");
const skillDescription = document.querySelector(".skill-description");

function activateSkill(node) {
  if (!skillNetwork || !skillDescription) return;
  const name = node.dataset.node;
  document.querySelectorAll(".skill-node").forEach((item) => {
    item.classList.remove("active", "related");
  });
  node.classList.add("active");
  skillNetwork.classList.add("has-active");

  const relatedGroups = {
    remote: ["sentinel", "gee", "gis", "data"], gis: ["qgis", "arcgis", "remote", "raster"],
    programming: ["python", "raster", "ml", "visual"], data: ["ml", "visual", "programming", "remote"],
    sentinel: ["remote", "gee"], gee: ["remote", "sentinel"], qgis: ["gis", "arcgis"],
    arcgis: ["gis", "qgis"], python: ["programming", "ml", "raster"], raster: ["programming", "gis", "python"],
    ml: ["data", "python", "visual"], visual: ["data", "ml", "raster"]
  };
  (relatedGroups[name] || []).forEach((relatedName) => {
    document.querySelector(`.skill-node[data-node="${relatedName}"]`)?.classList.add("related");
  });
  document.querySelectorAll(".skill-links line").forEach((line) => {
    const tokens = line.dataset.link.split(" ");
    line.classList.toggle("active", tokens.includes(name) || (relatedGroups[name] || []).some((item) => tokens.includes(item)));
  });
  skillDescription.querySelector("span").textContent = node.textContent.replace(/\s+/g, " ").trim();
  skillDescription.querySelector("p").textContent = node.dataset.description;
}

document.querySelectorAll(".skill-node").forEach((node) => {
  node.addEventListener("mouseenter", () => activateSkill(node));
  node.addEventListener("focus", () => activateSkill(node));
  node.addEventListener("click", () => activateSkill(node));
  node.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateSkill(node);
    }
  });
});

const comparison = document.querySelector("[data-comparison]");
if (comparison) {
  const handle = comparison.querySelector(".comparison-handle");
  let dragging = false;

  const setComparison = (clientX) => {
    const bounds = comparison.getBoundingClientRect();
    const position = Math.min(100, Math.max(0, ((clientX - bounds.left) / bounds.width) * 100));
    comparison.style.setProperty("--position", `${position}%`);
    handle.setAttribute("aria-valuenow", String(Math.round(position)));
  };

  comparison.addEventListener("pointerdown", (event) => {
    dragging = true;
    comparison.setPointerCapture(event.pointerId);
    setComparison(event.clientX);
  });
  comparison.addEventListener("pointermove", (event) => {
    if (dragging) setComparison(event.clientX);
  });
  comparison.addEventListener("pointerup", () => { dragging = false; });
  comparison.addEventListener("pointercancel", () => { dragging = false; });
  handle.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = Number(handle.getAttribute("aria-valuenow"));
    const next = event.key === "Home" ? 0 : event.key === "End" ? 100 : current + (event.key === "ArrowRight" ? 2 : -2);
    const position = Math.min(100, Math.max(0, next));
    comparison.style.setProperty("--position", `${position}%`);
    handle.setAttribute("aria-valuenow", String(position));
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll(".expand-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".experience-card");
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    card.classList.toggle("open", !open);
  });
});

document.querySelector(".copy-email")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  const status = document.querySelector(".copy-status");
  if (!navigator.clipboard || !status) {
    if (status) status.textContent = "Copy unavailable — use the email link above";
    return;
  }

  navigator.clipboard.writeText(button.dataset.email).then(() => {
    status.textContent = "Email copied";
  }).catch(() => {
    status.textContent = "Copy unavailable — use the email link above";
  });
});

const canvas = document.getElementById("earthCanvas");
const context = canvas?.getContext("2d");
let width = 0;
let height = 0;
let points = [];
let mouseX = 0;
let mouseY = 0;

function resizeCanvas() {
  if (!canvas || !context) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  points = [];
  const count = Math.min(48, Math.floor(width / 28));
  for (let i = 0; i < count; i++) {
    points.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12
    });
  }
}

function drawNetwork() {
  if (!context) return;
  context.clearRect(0, 0, width, height);
  context.strokeStyle = "rgba(164, 198, 191, 0.10)";
  context.fillStyle = "rgba(190, 220, 211, 0.28)";
  points.forEach((point, i) => {
    point.x += point.vx;
    point.y += point.vy;
    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;
    context.beginPath();
    context.arc(point.x, point.y, 1.2, 0, Math.PI * 2);
    context.fill();
    for (let j = i + 1; j < points.length; j++) {
      const other = points[j];
      const distance = Math.hypot(point.x - other.x, point.y - other.y);
      if (distance < 130) {
        context.globalAlpha = 1 - distance / 130;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }
  });
  context.globalAlpha = 1;
  const glowX = mouseX || width * 0.78;
  const glowY = mouseY || height * 0.32;
  const gradient = context.createRadialGradient(glowX, glowY, 0, glowX, glowY, 220);
  gradient.addColorStop(0, "rgba(120, 171, 162, 0.08)");
  gradient.addColorStop(1, "rgba(120, 171, 162, 0)");
  context.fillStyle = gradient;
  context.fillRect(glowX - 220, glowY - 220, 440, 440);
  requestAnimationFrame(drawNetwork);
}

if (canvas && context) {
  resizeCanvas();
  drawNetwork();
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });
}
