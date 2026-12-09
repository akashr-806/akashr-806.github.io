const systems = {
  codesync: {
    kicker: "COLLABORATIVE SOFTWARE",
    title: "CodeSync",
    copy: "A shared coding room with real-time editing, collaborator presence, and isolated execution.",
    link: "https://github.com/akashr-806/codesync",
  },
  credit: {
    kicker: "SUPERVISED LEARNING",
    title: "Credit risk modeling",
    copy: "A loan-default workflow shaped around feature quality, model comparison, explanations, and drift checks.",
    link: "https://github.com/akashr-806/credit-risk-modeling",
  },
  rag: {
    kicker: "RETRIEVAL & GENERATION",
    title: "RAG assistant",
    copy: "Grounded question answering that compares semantic retrieval with a lexical baseline.",
    link: "https://github.com/akashr-806/rag-assistant",
  },
};

const deskArt = document.querySelector("#desk-art");
const deskTitle = document.querySelector("#desk-title");
const deskKicker = document.querySelector("#desk-kicker");
const deskCopy = document.querySelector("#desk-copy");
const deskLink = document.querySelector("#desk-link");

document.querySelectorAll(".desk-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const system = systems[tab.dataset.system];
    if (!system) return;
    document.querySelectorAll(".desk-tab").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    deskArt.dataset.system = tab.dataset.system;
    deskTitle.textContent = system.title;
    deskKicker.textContent = system.kicker;
    deskCopy.textContent = system.copy;
    deskLink.href = system.link;
  });
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.toggle("is-active", item === button));
    const filter = button.dataset.filter;
    document.querySelectorAll(".project-entry").forEach((entry) => {
      entry.classList.toggle("is-hidden", filter !== "all" && entry.dataset.kind !== filter);
    });
  });
});

const canvas = document.querySelector(".signal-canvas");
const hero = document.querySelector(".hero");
const context = canvas?.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let points = [];
let pointer = { x: -1000, y: -1000 };
let frame = 0;

function resizeCanvas() {
  if (!canvas || !hero || !context) return;
  const rect = hero.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * scale;
  canvas.height = rect.height * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const cols = Math.ceil(rect.width / 92);
  const rows = Math.ceil(rect.height / 88);
  points = [];
  for (let row = 0; row <= rows; row += 1) {
    for (let col = 0; col <= cols; col += 1) {
      const jitter = ((row * 17 + col * 31) % 13) - 6;
      points.push({ x: col * 92 + jitter, y: row * 88 + ((row * 7 + col * 19) % 13) - 6, phase: (row + col) * 0.27 });
    }
  }
}

function drawField(time = 0) {
  if (!context || !canvas || !hero) return;
  const rect = hero.getBoundingClientRect();
  context.clearRect(0, 0, rect.width, rect.height);
  const drift = reduceMotion ? 0 : time * 0.00022;
  const current = points.map((point) => ({
    x: point.x + Math.sin(point.phase + drift) * 2.5,
    y: point.y + Math.cos(point.phase * 1.4 + drift) * 2.5,
  }));
  for (let i = 0; i < points.length; i += 1) {
    const a = current[i];
    for (let j = i + 1; j < points.length; j += 1) {
      const b = current[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > 112) continue;
      const pointerDistance = Math.hypot(a.x - pointer.x, a.y - pointer.y);
      const highlight = Math.max(0, 1 - pointerDistance / 210);
      context.strokeStyle = highlight > 0.03 ? `rgba(215,242,120,${0.045 + highlight * 0.18})` : `rgba(211,216,190,${0.055 * (1 - distance / 112)})`;
      context.lineWidth = highlight > 0.12 ? 0.85 : 0.5;
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
    }
  }
  for (let index = 0; index < current.length; index += 1) {
    const point = current[index];
    const active = Math.hypot(point.x - pointer.x, point.y - pointer.y) < 150;
    context.fillStyle = active ? "rgba(215,242,120,.68)" : "rgba(221,223,202,.22)";
    context.beginPath();
    context.arc(point.x, point.y, active ? 1.7 : 1, 0, Math.PI * 2);
    context.fill();
  }
  if (!reduceMotion) frame = requestAnimationFrame(drawField);
}

if (canvas && hero && context) {
  resizeCanvas();
  drawField();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    resizeCanvas();
    drawField();
  }, { passive: true });
  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { pointer = { x: -1000, y: -1000 }; }, { passive: true });
}
