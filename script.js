const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.18,
    rootMargin: "0px 0px -8% 0px",
  }
);

revealElements.forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 5, 4) * 80}ms`;
  revealObserver.observe(element);
});

const canvas = document.querySelector("#particle-field");
const context = canvas.getContext("2d");
const particles = [];
const particleCount = 86;
let width = 0;
let height = 0;
let scrollRatio = 0;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function createParticle() {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.8 + 0.45,
    speed: Math.random() * 0.32 + 0.08,
    drift: Math.random() * 0.32 - 0.16,
    hue: Math.random() > 0.62 ? "255, 122, 26" : "84, 216, 255",
    alpha: Math.random() * 0.42 + 0.1,
  };
}

function seedParticles() {
  particles.length = 0;
  for (let index = 0; index < particleCount; index += 1) {
    particles.push(createParticle());
  }
}

function drawParticles() {
  context.clearRect(0, 0, width, height);

  particles.forEach((particle) => {
    particle.y -= particle.speed + scrollRatio * 0.08;
    particle.x += particle.drift;

    if (particle.y < -10) {
      particle.y = height + 10;
      particle.x = Math.random() * width;
    }

    if (particle.x < -10) particle.x = width + 10;
    if (particle.x > width + 10) particle.x = -10;

    const gradient = context.createRadialGradient(
      particle.x,
      particle.y,
      0,
      particle.x,
      particle.y,
      particle.radius * 7
    );
    gradient.addColorStop(0, `rgba(${particle.hue}, ${particle.alpha})`);
    gradient.addColorStop(1, `rgba(${particle.hue}, 0)`);

    context.beginPath();
    context.fillStyle = gradient;
    context.arc(particle.x, particle.y, particle.radius * 7, 0, Math.PI * 2);
    context.fill();
  });

  requestAnimationFrame(drawParticles);
}

function updateScrollRatio() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollRatio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  document.documentElement.style.setProperty("--scroll-ratio", scrollRatio.toFixed(3));
}

window.addEventListener("resize", () => {
  resizeCanvas();
  seedParticles();
});

window.addEventListener("scroll", updateScrollRatio, { passive: true });

resizeCanvas();
seedParticles();
updateScrollRatio();
drawParticles();
