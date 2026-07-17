/* ═══════════════════════════════════════════════
   CITY CAFE & CONFECTIONERY — script.js
   ═══════════════════════════════════════════════ */
"use strict";

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(pointer: coarse)").matches;

/* ─────────── Loader ─────────── */
window.addEventListener("load", () => {
  const loader = document.getElementById("loader");
  setTimeout(() => loader.classList.add("done"), prefersReduced ? 0 : 900);
});

/* ─────────── Custom cursor + mouse glow ─────────── */
const dot = document.getElementById("cursorDot");
const ring = document.getElementById("cursorRing");
const glow = document.getElementById("mouseGlow");

if (!isTouch) {
  let mx = 0, my = 0, rx = 0, ry = 0, gx = 0, gy = 0;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  (function followCursor() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    gx += (mx - gx) * 0.06;
    gy += (my - gy) * 0.06;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
    requestAnimationFrame(followCursor);
  })();

  // grow ring over interactive elements
  document.querySelectorAll("a, button, .tile, .g-item").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
  });
} else {
  [dot, ring, glow].forEach((el) => (el.style.display = "none"));
}

/* ─────────── Navbar scroll state + progress + back-to-top ─────────── */
const navbar = document.getElementById("navbar");
const progress = document.getElementById("scrollProgress");
const toTop = document.getElementById("toTop");

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    navbar.classList.toggle("scrolled", y > 40);
    toTop.classList.toggle("show", y > 700);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${(y / max) * 100}%`;

    // parallax layers
    if (!prefersReduced) {
      document.querySelectorAll("[data-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.parallax);
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = `translateY(${offset}px)`;
      });
    }
    ticking = false;
  });
}, { passive: true });

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ─────────── Mobile menu ─────────── */
const burger = document.getElementById("navBurger");
const mobileMenu = document.getElementById("mobileMenu");

function toggleMenu(force) {
  const open = force !== undefined ? force : !mobileMenu.classList.contains("open");
  mobileMenu.classList.toggle("open", open);
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  mobileMenu.setAttribute("aria-hidden", !open);
  document.body.style.overflow = open ? "hidden" : "";
}

burger.addEventListener("click", () => toggleMenu());
document.getElementById("mobileMenuClose").addEventListener("click", () => toggleMenu(false));
mobileMenu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => toggleMenu(false))
);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});

/* ─────────── Scroll reveals (fade-up + blur-to-clear) ─────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal, .reveal-img").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  revealObserver.observe(el);
});

/* ─────────── Hero mouse parallax ─────────── */
const heroContent = document.querySelector("[data-mouse-parallax]");
const florals = document.querySelectorAll(".hero .floral");

if (!isTouch && !prefersReduced && heroContent) {
  const hero = document.querySelector(".hero");
  hero.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5);
    const y = (e.clientY / window.innerHeight - 0.5);
    heroContent.style.transform = `translate(${x * -14}px, ${y * -10}px)`;
    florals.forEach((f, i) => {
      const depth = (i + 1) * 6;
      f.style.marginLeft = `${x * depth}px`;
      f.style.marginTop = `${y * depth}px`;
    });
  });
}

/* ─────────── Magnetic buttons ─────────── */
if (!isTouch && !prefersReduced) {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.22}px, ${y * 0.28}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
      el.style.transition = "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";
      setTimeout(() => (el.style.transition = ""), 500);
    });
  });
}

/* ─────────── Menu tiles: 3D tilt + glow ─────────── */
if (!isTouch && !prefersReduced) {
  document.querySelectorAll("[data-tilt]").forEach((tile) => {
    tile.addEventListener("mousemove", (e) => {
      const r = tile.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotX = (0.5 - py) * 8;
      const rotY = (px - 0.5) * 10;
      tile.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });
    tile.addEventListener("mouseleave", () => {
      tile.style.transform = "";
    });
  });
}

/* ─────────── Menu category filter ─────────── */
const tabs = document.querySelectorAll(".menu-tab");
const tiles = document.querySelectorAll(".tile");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const cat = tab.dataset.cat;

    tiles.forEach((tile) => {
      const show = cat === "all" || tile.dataset.cat === cat;
      if (show) {
        tile.classList.remove("hide");
        tile.style.opacity = "0";
        tile.style.scale = "0.94";
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            tile.style.opacity = "1";
            tile.style.scale = "1";
          })
        );
      } else {
        tile.classList.add("hide");
      }
    });

    // mobile slider: jump back to start and re-spotlight
    const wrap = document.querySelector(".menu-tiles");
    wrap.scrollTo({ left: 0, behavior: "smooth" });
    wrap.dispatchEvent(new Event("scroll"));
  });
});

/* ─────────── Testimonial slider ─────────── */
const track = document.getElementById("testiTrack");
const dotsWrap = document.getElementById("testiDots");
const cards = track.children.length;
let current = 0;
let autoTimer;

for (let i = 0; i < cards; i++) {
  const d = document.createElement("button");
  d.className = "testi-dot" + (i === 0 ? " active" : "");
  d.setAttribute("aria-label", `Testimonial ${i + 1}`);
  d.addEventListener("click", () => goTo(i, true));
  dotsWrap.appendChild(d);
}
const dots = dotsWrap.children;

function goTo(i, manual) {
  current = (i + cards) % cards;
  track.style.transform = `translateX(-${current * 100}%)`;
  [...dots].forEach((d, j) => d.classList.toggle("active", j === current));
  if (manual) restartAuto();
}

function restartAuto() {
  clearInterval(autoTimer);
  if (!prefersReduced) autoTimer = setInterval(() => goTo(current + 1), 4500);
}
restartAuto();

// pause on hover
const slider = document.getElementById("testiSlider");
slider.addEventListener("mouseenter", () => clearInterval(autoTimer));
slider.addEventListener("mouseleave", restartAuto);

// swipe support
let startX = null;
slider.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
slider.addEventListener("touchend", (e) => {
  if (startX === null) return;
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1), true);
  startX = null;
});

/* ─────────── Forms (demo handlers) ─────────── */
const reserveForm = document.getElementById("reserveForm");
const formSuccess = document.getElementById("formSuccess");

reserveForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("rName").value.trim();
  const phone = document.getElementById("rPhone").value.trim();
  const date = document.getElementById("rDate").value;

  if (!name || !phone || !date) {
    formSuccess.textContent = "Please fill in every field ✿";
    return;
  }
  formSuccess.textContent = `Thank you, ${name}! We'll confirm your table shortly ✿`;
  reserveForm.reset();
});

const newsForm = document.getElementById("newsForm");
const newsSuccess = document.getElementById("newsSuccess");

newsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsEmail").value.trim();
  if (!email || !email.includes("@")) {
    newsSuccess.textContent = "That email looks off — try again?";
    return;
  }
  newsSuccess.textContent = "You're on the list. Sweet mail incoming ✿";
  newsForm.reset();
});

/* ─────────── Mobile snap-sliders: spotlight the centered card ─────────── */
function watchSlider(containerSel, itemSel) {
  const container = document.querySelector(containerSel);
  if (!container) return;

  let raf;
  function updateCenter() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const mid = container.getBoundingClientRect().left + container.clientWidth / 2;
      let best = null, bestDist = Infinity;
      container.querySelectorAll(itemSel).forEach((item) => {
        const r = item.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - mid);
        if (dist < bestDist) { bestDist = dist; best = item; }
        item.classList.remove("is-center");
      });
      if (best) best.classList.add("is-center");
    });
  }

  container.addEventListener("scroll", updateCenter, { passive: true });
  window.addEventListener("resize", updateCenter);
  updateCenter();
}

if (window.matchMedia("(max-width: 640px)").matches) {
  watchSlider(".menu-tiles", ".tile:not(.hide)");
  watchSlider(".gallery-stack", ".g-item");
}

/* ─────────── Active nav link on scroll ─────────── */
const sections = document.querySelectorAll("section[id], footer[id]");
const navLinks = document.querySelectorAll(".nav-link");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)
        );
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));
