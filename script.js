const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const previewDialog = document.querySelector("[data-preview-dialog]");
const previewImage = document.querySelector("[data-preview-image]");
const previewClose = document.querySelector("[data-preview-close]");

if (window.lucide) {
  window.lucide.createIcons();
}

function setupTextReveal() {
  const selectors = [
    ".announce > span:not(.signal-dot)",
    ".announce a",
    ".brand span:last-child",
    ".nav-menu a",
    ".nav-cta span",
    ".eyebrow",
    ".hero-copy h1",
    ".hero-copy p",
    ".hero-actions .btn span",
    ".visual-topline > span",
    ".section-head h2",
    ".section-head p",
    ".body-copy p",
    ".tier-index",
    ".tier-card h3",
    ".tier-card p",
    ".status-badge",
    ".app-actions .btn span",
    ".contact-row span",
    ".contact-row strong",
    ".download-band h2",
    ".download-band p",
    ".footer-grid p",
    ".footer-links a"
  ];
  const revealItems = Array.from(document.querySelectorAll(selectors.join(",")));
  const groupCounts = new Map();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  revealItems.forEach((item) => {
    if (!(item instanceof HTMLElement)) return;
    const group = item.closest(".site-header, .hero-copy, .hero-visual, .section-head, .body-copy, .tier-card, .contact-list, .download-grid, .site-footer") || item.parentElement;
    const count = groupCounts.get(group) || 0;
    groupCounts.set(group, count + 1);
    item.dataset.textReveal = "";
    item.style.setProperty("--text-reveal-delay", `${Math.min(count * 70, 420)}ms`);
  });

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible", "has-entered"));
    return;
  }

  const textObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const item = entry.target;
      item.classList.add("is-visible");
      item.addEventListener("transitionend", () => item.classList.add("has-entered"), { once: true });
      observer.unobserve(item);
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.12
  });

  revealItems.forEach((item) => textObserver.observe(item));
}

setupTextReveal();

function closeMenu() {
  if (!navToggle || !navMenu) return;
  navMenu.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });
}

document.querySelectorAll("a[href^='#']").forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    const headerHeight = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight + 1;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

document.querySelectorAll("[data-preview]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!previewDialog || !previewImage) return;
    previewImage.src = button.getAttribute("data-preview") || "";
    if (typeof previewDialog.showModal === "function") {
      previewDialog.showModal();
    }
  });
});

if (previewClose && previewDialog) {
  previewClose.addEventListener("click", () => previewDialog.close());
  previewDialog.addEventListener("click", (event) => {
    if (event.target === previewDialog) {
      previewDialog.close();
    }
  });
}

const galleryButton = document.querySelector("[data-scroll-gallery]");
if (galleryButton) {
  galleryButton.addEventListener("click", () => {
    const firstShot = document.querySelector(".phone-shot");
    if (firstShot instanceof HTMLElement) {
      firstShot.focus({ preventScroll: true });
      firstShot.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
  });
}

const phoneGallery = document.querySelector(".phone-gallery");
const phoneShots = Array.from(document.querySelectorAll(".phone-shot"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let galleryTicking = false;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateGallerySpread() {
  galleryTicking = false;
  if (!(phoneGallery instanceof HTMLElement) || phoneShots.length === 0) return;

  if (reduceMotion.matches) {
    phoneGallery.style.setProperty("--gallery-spread", "1");
    phoneShots.forEach((shot) => {
      if (!(shot instanceof HTMLElement)) return;
      shot.style.setProperty("--spread-x", "0px");
      shot.style.setProperty("--spread-y", "0px");
      shot.style.setProperty("--spread-rotate", "0deg");
      shot.style.setProperty("--spread-scale", "1");
      shot.style.setProperty("--spread-opacity", "1");
    });
    return;
  }

  const galleryRect = phoneGallery.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const start = viewportHeight * 0.78;
  const end = viewportHeight * 0.3;
  const rawProgress = (start - galleryRect.top) / (start - end);
  const progress = clamp(rawProgress, 0, 1);
  const eased = 1 - Math.pow(1 - progress, 3);
  const collapse = 1 - eased;
  const galleryCenterX = phoneGallery.clientWidth / 2;
  const galleryCenterY = phoneGallery.clientHeight / 2;

  phoneGallery.style.setProperty("--gallery-spread", eased.toFixed(3));

  phoneShots.forEach((shot, index) => {
    if (!(shot instanceof HTMLElement)) return;
    const shotCenterX = shot.offsetLeft + shot.offsetWidth / 2;
    const shotCenterY = shot.offsetTop + shot.offsetHeight / 2;
    const collapsedX = galleryCenterX - shotCenterX;
    const collapsedY = galleryCenterY - shotCenterY;
    const rotationSeed = [-7, -2.5, 2.5, 7][index] ?? 0;
    const stackLift = (index - (phoneShots.length - 1) / 2) * 5;

    shot.style.setProperty("--spread-x", `${(collapsedX * collapse).toFixed(2)}px`);
    shot.style.setProperty("--spread-y", `${((collapsedY + stackLift) * collapse).toFixed(2)}px`);
    shot.style.setProperty("--spread-rotate", `${(rotationSeed * collapse).toFixed(2)}deg`);
    shot.style.setProperty("--spread-scale", `${(0.88 + eased * 0.12).toFixed(3)}`);
    shot.style.setProperty("--spread-opacity", `${(0.84 + eased * 0.16).toFixed(3)}`);
  });
}

function requestGallerySpreadUpdate() {
  if (galleryTicking) return;
  galleryTicking = true;
  window.requestAnimationFrame(updateGallerySpread);
}

requestGallerySpreadUpdate();
window.addEventListener("scroll", requestGallerySpreadUpdate, { passive: true });
window.addEventListener("resize", requestGallerySpreadUpdate);
window.addEventListener("load", requestGallerySpreadUpdate);

function updateFloatingHeader() {
  if (!header) return;
  const hero = document.querySelector(".hero");
  if (!(hero instanceof HTMLElement)) return;
  const trigger = hero.offsetTop + hero.offsetHeight - 96;
  header.classList.toggle("is-floating", window.scrollY >= trigger);
}

updateFloatingHeader();
window.addEventListener("scroll", updateFloatingHeader, { passive: true });
window.addEventListener("resize", updateFloatingHeader);

document.querySelectorAll(".hero-visual, .tier-card, .phone-shot, .qr-wrap").forEach((frame) => {
  frame.addEventListener("pointermove", (event) => {
    const rect = frame.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    frame.style.setProperty("--mx", `${x.toFixed(2)}%`);
    frame.style.setProperty("--my", `${y.toFixed(2)}%`);
  });

  frame.addEventListener("pointerleave", () => {
    frame.style.setProperty("--mx", "50%");
    frame.style.setProperty("--my", "50%");
  });
});

document.querySelectorAll(".hero-copy h1").forEach((title) => {
  title.addEventListener("pointermove", (event) => {
    const rect = title.getBoundingClientRect();
    const percentX = ((event.clientX - rect.left) / rect.width) * 100;
    const percentY = ((event.clientY - rect.top) / rect.height) * 100;
    const x = percentX / 100 - 0.5;
    const y = percentY / 100 - 0.5;

    title.classList.add("is-title-active");
    title.style.setProperty("--title-mx", `${percentX.toFixed(2)}%`);
    title.style.setProperty("--title-my", `${percentY.toFixed(2)}%`);
    title.style.setProperty("--title-move-x", `${(x * 5).toFixed(2)}px`);
    title.style.setProperty("--title-move-y", `${(y * 4).toFixed(2)}px`);
    title.style.setProperty("--title-glow-x", `${(x * 10).toFixed(2)}px`);
    title.style.setProperty("--title-glow-y", `${(y * 8).toFixed(2)}px`);
  });

  title.addEventListener("pointerleave", () => {
    title.classList.remove("is-title-active");
    title.style.setProperty("--title-mx", "50%");
    title.style.setProperty("--title-my", "50%");
    title.style.setProperty("--title-move-x", "0px");
    title.style.setProperty("--title-move-y", "0px");
    title.style.setProperty("--title-glow-x", "0px");
    title.style.setProperty("--title-glow-y", "0px");
  });
});
