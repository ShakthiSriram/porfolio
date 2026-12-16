const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("open", !open);
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

document.querySelectorAll(".expand-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".experience-card");
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    card.classList.toggle("open", !open);
  });
});

const researchFilters = document.querySelectorAll(".research-filter");
const researchRows = document.querySelectorAll(".research-row[data-topics]");
const researchStatus = document.querySelector(".research-filter-status");

researchFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    const visibleRows = [];

    researchFilters.forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.classList.toggle("active", active);
      filterButton.setAttribute("aria-pressed", String(active));
    });

    researchRows.forEach((row) => {
      const matches = filter === "all" || row.dataset.topics.split(" ").includes(filter);
      row.hidden = !matches;
      if (matches) visibleRows.push(row);
    });

    if (researchStatus) {
      const topic = button.textContent.trim().toLowerCase();
      const label = filter === "all" ? "research highlights" : `${topic} highlights`;
      researchStatus.textContent = `Showing ${visibleRows.length} ${label}`;
    }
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
