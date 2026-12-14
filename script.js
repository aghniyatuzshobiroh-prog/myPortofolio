const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav
  .querySelectorAll("a")
  .forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

const bar = document.getElementById("progress");
addEventListener(
  "scroll",
  () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max ? (scrollY / max) * 100 : 0) + "%";
  },
  { passive: true },
);

const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("show");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("show"));
}

(() => {
  const carousel = document.getElementById("carousel");
  if (!carousel) return;
  const stage = document.getElementById("stage");
  const cards = [...stage.querySelectorAll(".card")];
  const dotsEl = document.getElementById("dots");
  const info = document.getElementById("info");
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let list = cards.slice();
  let a = 0,
    interacted = false,
    visible = false,
    hover = false,
    timer = null,
    lastWheel = 0;

  function build() {
    dotsEl.innerHTML = "";
    list.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Proyek " + (i + 1));
      b.addEventListener("click", () => {
        interacted = true;
        go(i);
      });
      dotsEl.appendChild(b);
    });
  }

  function layout() {
    const n = list.length,
      half = Math.floor(n / 2);
    cards.forEach((c) => {
      c.hidden = !list.includes(c);
    });
    const step = list[0].offsetWidth * (innerWidth < 640 ? 0.56 : 0.64);
    list.forEach((c, i) => {
      const d = ((((i - a) % n) + n + half) % n) - half,
        ad = Math.abs(d),
        show = ad <= 2;
      c.style.transform = show
        ? `translateX(${d * step}px) translateZ(${-ad * 150}px) rotateY(${-d * 40}deg) scale(${1 - ad * 0.04})`
        : `translateX(${d * step * 0.6}px) translateZ(-420px) scale(.6)`;
      c.style.opacity = show ? [1, 0.92, 0.55][ad] : 0;
      c.style.filter = `brightness(${show ? [1, 0.72, 0.5][ad] : 0.4})`;
      c.style.zIndex = 10 - ad;
      c.style.pointerEvents = show ? "auto" : "none";
      c.classList.toggle("active", d === 0);
      if (d === 0) c.setAttribute("aria-current", "true");
      else c.removeAttribute("aria-current");
    });
    const cur = list[a];
    $("i-cat").textContent = cur.dataset.label;
    $("i-title").textContent = cur.dataset.title;
    $("i-desc").textContent = cur.dataset.desc;
    $("i-link").hidden = !cur.dataset.link;
    if (cur.dataset.link) $("i-link").href = cur.dataset.link;
    $("i-num").textContent =
      String(a + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    [...dotsEl.children].forEach((b, i) => b.classList.toggle("on", i === a));
    info.classList.remove("in");
    void info.offsetWidth;
    info.classList.add("in");
  }

  const go = (i) => {
    a = (i + list.length) % list.length;
    layout();
  };
  const next = () => go(a + 1),
    prev = () => go(a - 1);
  const user = (fn) => () => {
    interacted = true;
    fn();
  };

  $("next").addEventListener("click", user(next));
  $("prev").addEventListener("click", user(prev));
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      interacted = true;
      next();
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      interacted = true;
      prev();
      e.preventDefault();
    }
  });

  let sx = null,
    moved = false;
  stage.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    moved = false;
    interacted = true;
  });
  stage.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 45) {
      moved = true;
      dx < 0 ? next() : prev();
    }
  });
  stage.addEventListener("pointercancel", () => {
    sx = null;
  });
  cards.forEach((c) =>
    c.addEventListener("click", () => {
      if (moved) {
        moved = false;
        return;
      }
      const i = list.indexOf(c);
      if (i !== a) go(i);
    }),
  );

  carousel.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
        e.preventDefault();
        const t = Date.now();
        if (t - lastWheel > 550) {
          lastWheel = t;
          interacted = true;
          e.deltaX > 0 ? next() : prev();
        }
      }
    },
    { passive: false },
  );

  const pills = document.querySelectorAll("#work .pill");
  pills.forEach((p) =>
    p.addEventListener("click", () => {
      pills.forEach((x) => {
        x.classList.toggle("on", x === p);
        x.setAttribute("aria-pressed", String(x === p));
      });
      const f = p.dataset.f;
      list = cards.filter((c) => f === "all" || c.dataset.cat === f);
      a = 0;
      interacted = true;
      build();
      layout();
    }),
  );

  function tick() {
    clearInterval(timer);
    timer = null;
    if (!reduce && !interacted && visible && !hover) {
      timer = setInterval(() => {
        if (interacted) tick();
        else next();
      }, 4500);
    }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        tick();
      },
      { threshold: 0.4 },
    ).observe(carousel);
  }
  carousel.addEventListener("pointerenter", () => {
    hover = true;
    tick();
  });
  carousel.addEventListener("pointerleave", () => {
    hover = false;
    tick();
  });

  addEventListener("resize", layout);
  build();
  layout();
})();

(() => {
  const m = document.getElementById("certs");
  if (!m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const track = m.querySelector(".track");
  [...track.children].forEach((el) => {
    const copy = el.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelector("img").alt = "";
    track.appendChild(copy);
  });
  const setSpeed = () => {
    track.style.animationDuration = track.scrollWidth / 2 / 45 + "s";
  };
  m.classList.add("run");
  setSpeed();
  addEventListener("resize", setSpeed);
  addEventListener("load", setSpeed);
})();

(() => {
  const gal = document.getElementById("gal");
  const lb = document.getElementById("lb");
  if (!gal || !lb) return;
  const $ = (id) => document.getElementById(id);
  const items = [...gal.querySelectorAll(".shot")];
  const pills = document.querySelectorAll("#gal-filter .pill");
  const labels = {
    sidang: "Pimpinan Sidang",
    mc: "Master of Ceremony",
    org: "Organisasi & Prestasi",
  };
  const pad = (n) => String(n).padStart(2, "0");
  let list = items.slice();
  let cur = 0;

  // tiap foto tampil sekali; strip bergerak bolak-balik
  function loop() {
    const geser = Math.max(0, gal.scrollWidth - gal.parentElement.clientWidth);
    gal.style.setProperty("--geser", -geser + "px");
    gal.style.setProperty("--dur", Math.max(8, geser / 40) + "s");
    gal.style.marginInline = geser ? "0" : "auto";
  }
  loop();
  addEventListener("resize", loop);
  addEventListener("load", loop);

  pills.forEach((p) =>
    p.addEventListener("click", () => {
      pills.forEach((x) => {
        x.classList.toggle("on", x === p);
        x.setAttribute("aria-pressed", String(x === p));
      });
      const f = p.dataset.f;
      list = items.filter((li) => f === "all" || li.dataset.cat === f);
      items.forEach((li) => {
        li.hidden = !list.includes(li);
      });
      $("gal-count").textContent = list.length + " foto";
      loop();
    }),
  );

  function show(i) {
    cur = (i + list.length) % list.length;
    const btn = list[cur].querySelector("button");
    const img = $("lb-img");
    img.src = btn.dataset.full;
    img.alt = btn.querySelector("img").alt;
    img.classList.toggle("small", list[cur].classList.contains("lowres"));
    $("lb-cat").textContent = labels[list[cur].dataset.cat] || "";
    $("lb-title").textContent = btn.querySelector(".cap b").textContent;
    $("lb-sub").textContent = btn.querySelector(".cap small").textContent;
    $("lb-num").textContent = pad(cur + 1) + " / " + pad(list.length);
    [cur + 1, cur - 1].forEach((n) => {
      const nb = list[(n + list.length) % list.length].querySelector("button");
      new Image().src = nb.dataset.full;
    });
  }
  const next = () => show(cur + 1);
  const prev = () => show(cur - 1);

  items.forEach((li) =>
    li.querySelector("button").addEventListener("click", () => {
      show(list.indexOf(li));
      document.documentElement.classList.add("lb-open");
      if (lb.showModal) lb.showModal();
      else lb.setAttribute("open", "");
    }),
  );
  lb.addEventListener("close", () =>
    document.documentElement.classList.remove("lb-open"),
  );
  $("lb-x").addEventListener("click", () => lb.close());
  $("lb-next").addEventListener("click", next);
  $("lb-prev").addEventListener("click", prev);
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      next();
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      prev();
      e.preventDefault();
    }
  });
  // klik area kosong menutup lightbox
  lb.addEventListener("click", (e) => {
    if (!e.target.closest("img, button, figcaption")) lb.close();
  });
  // geser untuk berpindah foto (layar sentuh)
  let sx = null;
  const fig = $("lb-fig");
  fig.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
  });
  fig.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  });
  fig.addEventListener("pointercancel", () => {
    sx = null;
  });
})();

// ===== Animasi: muncul saat scroll, cahaya kursor, efek sentuh =====
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const q = (s) => document.querySelectorAll(s);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          e.target.classList.toggle(e.target.tagName === "SECTION" ? "lit" : "in-view", e.isIntersecting);
        }),
      { threshold: 0.08 },
    );
    q("main>section:not(.hero)").forEach((s) => io.observe(s));
    q(".eyebrow, h2, .intro, blockquote, .bodycopy, .cards article, .tools, .timeline article, .pills, .carousel, .award, .cert-band, .gal-wrap, .contact p, .links").forEach((el) => {
      if (el.closest(".hero")) return;
      el.classList.add("fx");
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--d", Math.min(i, 4) * 0.1 + "s");
      io.observe(el);
    });
  }
  q(".cards article, .timeline article, .award, .education>div, .tools span, .links a, blockquote").forEach((el) => {
    el.classList.add("glow");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    });
  });
  addEventListener("pointerdown", (e) => {
    const r = document.createElement("span");
    r.className = "ripple";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 700);
  });
})();
