/** Native V10 reference motion. React owns content and form/dialog state. */
export function startPortfolioMotion() {
  const abort = new AbortController(),
    frames = new Set();
  const on = (target, type, listener, options = {}) =>
    target.addEventListener(type, listener, {
      ...options,
      signal: abort.signal,
    });
  const requestAnimationFrame = (fn) => {
    const id = window.requestAnimationFrame((t) => {
      frames.delete(id);
      fn(t);
    });
    frames.add(id);
    return id;
  };
  const cancelAnimationFrame = (id) => {
    window.cancelAnimationFrame(id);
    frames.delete(id);
  };
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
    ease = (n) => {
      n = clamp(n);
      return n * n * (3 - 2 * n);
    },
    nav = $(".site-nav"),
    scenes = $$(".scene"),
    hero = $(".hero"),
    foot = $(".site-footer");
  let origins = [],
    pending = false;
  const stackGroups = [$(".principle-grid"), $(".project-grid")],
    mobile = matchMedia("(max-width:1024px)"),
    short = matchMedia("(max-height:500px)");
  const vhProbe = document.createElement("div");
  vhProbe.setAttribute("aria-hidden", "true");
  vhProbe.dataset.motionViewport = "true";
  vhProbe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;width:0;height:var(--scene-height,100svh);top:0;left:0";
  document.body.append(vhProbe);
  // Safari's toolbar changes the visual viewport, not the section geometry.
  const viewportHeight = () =>
    mobile.matches ? vhProbe.offsetHeight || innerHeight : innerHeight;
  let stackState = [];
  stackGroups.forEach((group) =>
    [...group.children].forEach((card, i) => {
      card.classList.add("stack-card");
      card.style.setProperty("--stack-index", i);
    }),
  );
  function measureStacks(H, N) {
    stackState = stackGroups.map((group) => {
      const hint = group.previousElementSibling,
        cards = [...group.children].filter((c) => c.getClientRects().length);
      cards.forEach((c) => c.style.removeProperty("min-height"));
      if (!mobile.matches || short.matches || !cards.length) {
        group.dataset.stackMode = short.matches ? "short" : "desktop";
        group.classList.toggle("unstack", mobile.matches);
        hint.classList.toggle("inactive", mobile.matches);
        group.style.removeProperty("--stack-end");
        return null;
      }
      const heights = cards.map((c) => c.offsetHeight),
        maxH = Math.max(...heights),
        step = 8,
        totalStep = step * (cards.length - 1),
        usable = (mobile.matches ? vhProbe.offsetHeight || H : H) - N;
      const section = group.closest(".scene"),
        bottomPad = parseFloat(getComputedStyle(section).paddingBottom) || 0;
      const minTop = N + 50,
        maxTop = H - maxH - totalStep - bottomPad - 8;
      const tooTall = maxTop < minTop;
      group.dataset.stackMode = tooTall ? "content-overflow" : "stacked";
      group.classList.toggle("unstack", tooTall);
      hint.classList.toggle("inactive", tooTall);
      if (tooTall) {
        group.style.removeProperty("--stack-end");
        return { group, hint, cards, static: true };
      }
      // A modest centre bias rather than hiding the headline or first card behind the navbar.
      const top = Math.round(
        Math.max(
          minTop,
          Math.min(maxTop, N + (usable - maxH - totalStep) * 0.43),
        ),
      );
      cards.forEach((c) => (c.style.minHeight = maxH + "px"));
      const lastH = maxH,
        lastTop = top + totalStep;
      // Real trailing content, shared by both stacks, lets the final card reach
      // its sticky position exactly when the outer scene reaches its resting top.
      const end = Math.max(0, Math.ceil(H - bottomPad - lastH - lastTop));
      group.style.setProperty("--stack-top", top + "px");
      group.style.setProperty("--stack-step", step + "px");
      group.style.setProperty("--stack-end", end + "px");
      group.style.setProperty(
        "--stack-gap",
        Math.round(Math.min(42, Math.max(24, H * 0.037))) + "px",
      );
      return { group, hint, cards, top, step, static: false };
    });
  }
  function updateStack() {
    if (!mobile.matches) return;
    stackState.forEach((s) => {
      if (!s) return;
      let current = 0;
      s.cards.forEach((c, i) => {
        const y = c.getBoundingClientRect().top,
          threshold = s.static
            ? viewportHeight() * 0.45
            : s.top + i * s.step + 4;
        if (y <= threshold) current = i;
      });
      [...s.hint.querySelectorAll("i")].forEach((bar, i) =>
        bar.classList.toggle("read", i <= current),
      );
      const counter = s.hint.querySelector(".stack-count");
      const label =
        String(current + 1).padStart(2, "0") +
        " / " +
        String(s.cards.length).padStart(2, "0");
      if (counter && counter.textContent !== label) counter.textContent = label;
    });
  }

  const words = $(".statement").textContent.trim().split(/\s+/),
    spans = $$(".statement span");
  const intro = $(".introduction"),
    principles = $(".principles");
  const stages = [intro, principles];
  let previousHeight = innerHeight,
    previousDocumentHeight = 0,
    previousScroll = scrollY,
    keepEnd = false;
  let geometry = "",
    layoutCount = 0;
  // Keep delayed ResizeObserver measurements at the end too. The next user
  // gesture releases this anchor immediately, so reverse scrolling stays native.
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) =>
    on(window, type, () => (keepEnd = false), { passive: true }),
  );
  function layout(force = false) {
    const heightChanged = previousHeight !== innerHeight;
    const wasAtEnd =
      previousDocumentHeight > 0 &&
      previousDocumentHeight - previousScroll - previousHeight <= 2;
    const H = viewportHeight(),
      N = nav.offsetHeight;
    const nextGeometry = `${innerWidth}:${H}:${N}`;
    if (force || geometry !== nextGeometry) {
      measureStacks(H, N);
      stages.forEach((section) => {
        const stage = section.parentElement;
        const usable = H - N;
        stage.style.setProperty("--usable-height", usable + "px");
        const fits = section.scrollHeight <= usable + 1;
        const enabled = !short.matches && (fits || section === principles);
        const hold =
          section === intro
            ? mobile.matches
              ? Math.min(280, Math.round(H * 0.32))
              : Math.min(420, Math.round(H * 0.45))
            : mobile.matches
              ? 0
              : Math.round(Math.min(100, H * 0.12));
        stage.dataset.hold = String(enabled);
        stage.style.setProperty(
          "--hold-distance",
          enabled ? hold + "px" : "0px",
        );
        section.style.marginBottom = enabled ? hold + "px" : "0px";
      });
      let y = 0;
      origins = scenes.map((s, i) => {
        const old = y;
        const sectionHeight = s.getBoundingClientRect().height;
        y += sectionHeight + (parseFloat(s.style.marginBottom) || 0);
        // The final section must fill Safari's current visible viewport, not
        // the small viewport left behind by its expanded browser chrome.
        const height = s === foot ? innerHeight : H;
        const pin = Math.min(i === 0 ? 0 : N, height - sectionHeight);
        s.style.setProperty("--pin", pin + "px");
        s.dataset.origin = old;
        if (s.parentElement.classList.contains("scroll-stage"))
          s.parentElement.style.setProperty("--stage-pin", pin + "px");
        return old;
      });
      geometry = nextGeometry;
      document.documentElement.dataset.motionLayouts = String(++layoutCount);
    }
    // The footer alone follows the live viewport; preceding sections stay put.
    foot.style.setProperty(
      "--pin",
      Math.min(N, innerHeight - foot.getBoundingClientRect().height) + "px",
    );
    // Preserve the closing position when Safari retracts its toolbar after
    // reaching the end. ResizeObserver may update card travel a frame later.
    if (heightChanged && wasAtEnd) keepEnd = true;
    if (keepEnd)
      scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      });
    previousHeight = innerHeight;
    previousDocumentHeight = document.documentElement.scrollHeight;
    previousScroll = scrollY;
    update();
  }
  function p(el, a = 1, b = 0.35) {
    const r = el.getBoundingClientRect();
    const H = viewportHeight();
    return clamp((H * a - r.top) / (H * (a - b)));
  }
  function reveal(el, t, d = 32) {
    const k = ease(t);
    el.style.transform = `translateY(${(1 - k) * d}px)`;
    el.style.opacity = 0.45 + 0.55 * k;
  }
  function update() {
    const N = nav.offsetHeight,
      H = viewportHeight();
    let active = hero;
    scenes.forEach((s, i) => {
      const r = s.getBoundingClientRect(),
        d = r.top - N;
      // Round far from the navbar; smooth reversible flattening over a consistent distance.
      const maxRadius = mobile.matches ? Math.min(26, innerWidth * 0.065) : 36;
      const span = mobile.matches ? Math.min(164, Math.max(96, H * 0.2)) : 153;
      s.style.setProperty(
        "--radius",
        (i === 0 ? 0 : maxRadius * ease((d - 1) / span)) + "px",
      );
      if (d <= 1 && r.bottom > N) active = s;
    });
    const surface = getComputedStyle(active).backgroundColor;
    if (nav.dataset.active !== active.id) {
      nav.dataset.active = active.id;
      nav.style.background = surface;
      nav.style.color = active.classList.contains("scene--dark")
        ? "#f5f4ef"
        : "#101512";
      nav
        .querySelector(".pill")
        .classList.toggle(
          "pill--light",
          active.classList.contains("scene--dark"),
        );
      nav.style.setProperty("--menubg", surface);
      $$(".desktop-nav a,.mobilemenu a").forEach((a) => {
        if (a.hash === "#" + active.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    // The real sticky preceding section, not an abruptly recoloured main element,
    // shows through the incoming rounded corners on mobile.
    document.querySelector("main").style.backgroundColor = mobile.matches
      ? "#101512"
      : surface;
    document.body.style.backgroundColor = mobile.matches ? "#101512" : surface;
    nav.classList.toggle(
      "motion-nav",
      (active === hero || active === foot) &&
        active.getBoundingClientRect().top <= 0.5,
    );

    const introIndex = scenes.indexOf(intro);
    const introHold = parseFloat(
      intro.parentElement.style.getPropertyValue("--hold-distance"),
    );
    const fill = introHold
      ? clamp((scrollY - origins[introIndex] + N) / introHold)
      : p(intro, 0.7, 0.12);
    const q = fill * (words.length + 4);
    spans.forEach((s, i) => {
      const x = q - i;
      s.style.color = x > 2 ? "#101512" : x > 0 ? "#43682b" : "#687364";
    });
    const f = $(".principles"),
      k = p(f, 1, 0.12),
      h = ease(k / 0.72),
      c = ease((k - 0.24) / 0.76);
    $(".opposed-heading .right").style.transform =
      `translateX(${(1 - h) * innerWidth * (mobile.matches ? 0.16 : 0.26)}px)`;
    $(".opposed-heading .left").style.transform =
      `translateX(${-(1 - h) * innerWidth * (mobile.matches ? 0.16 : 0.26)}px)`;
    $(".editorial-intro").style.opacity = 0.45 + 0.55 * ease((k - 0.12) / 0.6);
    if (!mobile.matches) {
      $(".principle-grid").style.transform = `translateY(${(1 - c) * 70}px)`;
      $(".principle-grid").style.opacity = 0.35 + 0.65 * c;
      $$(".principle-grid article").forEach((a) => {
        a.style.transform = "";
        a.style.opacity = "1";
      });
    } else {
      $(".principle-grid").style.transform = "";
      $(".principle-grid").style.opacity = "1";
      $$(".principle-grid article").forEach((a) => {
        a.style.transform = "";
        a.style.opacity = "1";
      });
    }
    $$(".project-card,.capability-row,.experience-row").forEach((a) => {
      if (mobile.matches && a.classList.contains("project-card")) {
        a.style.transform = "";
        a.style.opacity = "1";
      } else if (mobile.matches) {
        reveal(a, p(a, 1, 0.72), 14);
      } else reveal(a, p(a, 1, 0.65));
    });
    const about = $(".about"),
      portrait = $(".portrait"),
      aboutCopy = $(".about-copy");
    const aboutProgress = ease(p(about, 0.88, 0.24));
    portrait.style.clipPath = `inset(${(1 - aboutProgress) * 12}% ${(1 - aboutProgress) * 5}% ${(1 - aboutProgress) * 12}% ${(1 - aboutProgress) * 5}% round 12px)`;
    portrait.querySelector("img").style.transform =
      `translateY(${(1 - aboutProgress) * 18}px) scale(${1 + (1 - aboutProgress) * 0.045})`;
    [...aboutCopy.children].forEach((element, index) => {
      const progress = ease(
        clamp((p(about, 0.88, 0.24) - index * 0.055) / 0.78),
      );
      element.style.clipPath = `inset(0 0 ${(1 - progress) * 100}% 0)`;
      element.style.transform = `translateY(${(1 - progress) * 14}px)`;
    });
    updateStack();
    const table = $(".experience-table");
    $(".expline").style.transform = `scaleY(${p(table, 1, 0.27)})`;
  }
  function schedule() {
    // WebKit clamps scrollY before its resize event updates dvh. Retain the
    // pre-resize end position until layout reconciles the new footer height.
    if (innerHeight === previousHeight) previousScroll = scrollY;
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        update();
      });
    }
  }
  on(window, "scroll", schedule, { passive: true });
  let layoutFrame = 0,
    forceLayout = false;
  function queueLayout(force = false) {
    forceLayout ||= force;
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      const refresh = forceLayout;
      forceLayout = false;
      layout(refresh);
    });
  }
  on(window, "resize", () => queueLayout());
  if (window.visualViewport)
    on(window.visualViewport, "resize", () => queueLayout());
  const ro = new ResizeObserver((entries) =>
    queueLayout(
      entries.some(({ target }) => target !== foot && target !== vhProbe),
    ),
  );
  scenes.forEach((s) => ro.observe(s));
  on(document.fonts, "loadingdone", () => queueLayout(true));
  ro.observe(vhProbe);
  layout(true);
  document.documentElement.dataset.motion = "running";
  function jump(id) {
    keepEnd = false;
    const i = scenes.findIndex((s) => s.id === id);
    if (i >= 0) {
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollTo({
        top: clamp(origins[i] - (i ? nav.offsetHeight : 0), 0, max),
        behavior: "smooth",
      });
    }
  }
  if (location.hash) requestAnimationFrame(() => jump(location.hash.slice(1)));
  on(document, "click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash.length > 1) {
      e.preventDefault();
      jump(a.hash.slice(1));
      history.replaceState(null, "", a.hash);
    }
  });
  // One continuous comet: autonomous flight and pointer tracking share the same head and tail.
  const fields = $$(".motion").map((c) => {
    const s = {
      c,
      section: c.closest(".scene"),
      target: null,
      lastInput: -Infinity,
      trail: [],
      head: null,
      phase: 0,
      mode: "idle",
      lastFrame: 0,
      lastSample: 0,
      w: 0,
      h: 0,
    };
    function sample(e) {
      if (e.pointerType === "touch") return;
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left,
        y = e.clientY - r.top;
      if (x < 0 || x > r.width || y < 0 || y > r.height) return;
      s.target = { x, y };
      s.lastInput = performance.now();
    }
    on(s.section, "pointermove", sample, { passive: true });
    on(
      s.section,
      "pointerdown",
      (e) => {
        if (
          e.pointerType === "touch" &&
          !e.target.closest("a,button,input,textarea,select,.letter")
        ) {
          const r = c.getBoundingClientRect();
          s.target = { x: e.clientX - r.left, y: e.clientY - r.top };
          s.lastInput = performance.now();
        }
      },
      { passive: true },
    );
    on(s.section, "pointerleave", () => {
      s.lastInput = Math.min(s.lastInput, performance.now() - 850);
    });
    return s;
  });
  function flight(p, w, h) {
    return {
      x: w * (0.5 + 0.39 * Math.sin(p)),
      y: h * (0.48 + 0.32 * Math.sin(p * 2 + 0.35)),
    };
  }
  function closestPhase(s, w, h) {
    let best = 0,
      err = Infinity;
    for (let i = 0; i < 180; i++) {
      const p = (i * Math.PI * 2) / 180,
        q = flight(p, w, h),
        d = (q.x - s.head.x) ** 2 + (q.y - s.head.y) ** 2;
      if (d < err) {
        err = d;
        best = p;
      }
    }
    return best;
  }
  function advance(s, w, h, now) {
    const dt = s.lastFrame
      ? Math.min(0.065, Math.max(0, (now - s.lastFrame) / 1000))
      : 1 / 30;
    s.lastFrame = now;
    if (!s.head || s.w !== w || s.h !== h) {
      s.phase = 0.95;
      s.head = flight(s.phase, w, h);
      s.trail = [];
      s.lastSample = 0;
      s.mode = "idle";
      s.w = w;
      s.h = h;
    }
    const tracking = !!s.target && now - s.lastInput < 950;
    if (!tracking && s.mode === "pointer") {
      s.phase = closestPhase(s, w, h);
      s.mode = "idle";
    }
    if (tracking) s.mode = "pointer";
    const old = { ...s.head };
    let goal;
    if (tracking) {
      goal = s.target;
    } else {
      s.phase = (s.phase + dt * 0.42) % (Math.PI * 2);
      goal = flight(s.phase, w, h);
    }
    // A soft chase keeps the head attached to the cursor without snapping during handoff.
    const dx = goal.x - old.x,
      dy = goal.y - old.y,
      d = Math.hypot(dx, dy),
      rate = tracking ? 18 : 3.8,
      limit = (tracking ? 1900 : 330) * dt,
      k = d ? Math.min(1 - Math.exp(-rate * dt), limit / d) : 0;
    s.head = { x: old.x + dx * k, y: old.y + dy * k };
    const travel = Math.hypot(s.head.x - old.x, s.head.y - old.y),
      n = Math.max(1, Math.min(14, Math.ceil(travel / 9)));
    if (now - s.lastSample > 24 || travel > 10) {
      for (let i = 1; i <= n; i++)
        s.trail.push({
          x: old.x + ((s.head.x - old.x) * i) / n,
          y: old.y + ((s.head.y - old.y) * i) / n,
          t: now - dt * 1000 * (1 - i / n),
        });
      s.lastSample = now;
    }
    s.trail = s.trail.filter((p) => now - p.t < 1450).slice(-145);
  }
  function paint(s, t, now) {
    const r = s.c.getBoundingClientRect(),
      w = r.width,
      h = r.height;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5),
      W = Math.round(w * dpr),
      H = Math.round(h * dpr);
    if (s.c.width !== W || s.c.height !== H) {
      s.c.width = W;
      s.c.height = H;
    }
    const ctx = s.c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const step = w < 600 ? 7 : 9,
      cols = Math.ceil(w / step),
      rows = Math.ceil(h / step),
      energy = new Float32Array(cols * rows),
      radius =
        w < 600
          ? Math.max(24, w * 0.085)
          : Math.min(79, Math.max(42, w * 0.058));
    {
      advance(s, w, h, now);
      const tail = [...s.trail, { ...s.head, t: now }];
      for (const p of tail) {
        const age = Math.max(0, now - p.t),
          f = clamp(1 - age / 1450),
          fade = Math.pow(f, 1.25),
          rad = radius * (0.25 + 0.75 * Math.pow(f, 0.72)),
          reach = rad * 1.42;
        const x0 = Math.max(0, Math.floor((p.x - reach) / step)),
          x1 = Math.min(cols - 1, Math.ceil((p.x + reach) / step)),
          y0 = Math.max(0, Math.floor((p.y - reach) / step)),
          y1 = Math.min(rows - 1, Math.ceil((p.y + reach) / step));
        for (let j = y0; j <= y1; j++)
          for (let i = x0; i <= x1; i++) {
            const dx = (i + 0.5) * step - p.x,
              dy = (j + 0.5) * step - p.y,
              d = (dx * dx + dy * dy) / (rad * rad),
              a = Math.exp(-d * 1.65) * fade;
            const k = j * cols + i;
            if (a > energy[k]) energy[k] = a;
          }
      }
    }
    // Fixed halftone grid; the luminous head and tapered wake change intensity, not position.
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5) * step,
          y = (j + 0.5) * step,
          u = x / w,
          v = y / h;
        const ridge =
          0.79 +
          0.055 * Math.sin(u * 7.2 + t * 0.1) +
          0.022 * Math.cos(u * 15 - t * 0.08);
        const bottom = clamp((v - ridge) / 0.22);
        const noise =
          0.58 +
          0.42 *
            Math.sin(
              u * 17 + v * 13 + Math.sin(u * 8 - v * 7) * 1.8 + t * 0.08,
            );
        const base = bottom * (0.065 + 0.16 * noise);
        const light = energy[j * cols + i];
        const a = clamp(base + light * 0.97);
        if (a < 0.022) continue;
        const R = 0.6 + Math.pow(a, 0.72) * (step * 0.42 - 0.6);
        ctx.fillStyle = `rgba(185,239,117,${Math.min(0.98, a)})`;
        ctx.beginPath();
        ctx.arc(x, y, R, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  function visible(s) {
    const r = s.getBoundingClientRect();
    if (r.bottom <= nav.offsetHeight || r.top >= innerHeight) return false;
    return !scenes.slice(scenes.indexOf(s) + 1).some((a) => {
      const q = a.getBoundingClientRect();
      return q.top <= nav.offsetHeight && q.bottom >= innerHeight;
    });
  }
  let last = 0,
    wordTime = performance.now(),
    wordIndex = 0,
    resetAt = 0,
    animationFrame = 0;
  const track = $(".roll-track");
  track.style.transform = "translate3d(0,0,0)";
  const positionWord = () => {
    const row = track.firstElementChild.getBoundingClientRect().height;
    track.style.transform = `translate3d(0,${-wordIndex * row}px,0)`;
  };
  function alignWords() {
    const dpr = devicePixelRatio || 1;
    const row =
      Math.ceil(parseFloat(getComputedStyle(track).fontSize) * 1.1 * dpr) / dpr;
    if (
      track.parentElement.style.getPropertyValue("--roll-row-height") ===
      row + "px"
    )
      return;
    track.parentElement.style.setProperty("--roll-row-height", row + "px");
    track.style.transition = "none";
    positionWord();
    void track.offsetHeight;
    track.style.removeProperty("transition");
  }
  alignWords();
  on(document.fonts, "loadingdone", alignWords);
  on(window, "resize", alignWords);
  function frame(now) {
    if (now - last > 28 && !document.hidden) {
      fields.forEach((s) => {
        if (visible(s.section)) paint(s, now / 1000, now);
        else {
          s.trail = [];
          s.lastFrame = 0;
          s.lastSample = 0;
          s.lastInput = -Infinity;
          s.target = null;
        }
      });
      last = now;
    }
    if (visible(hero)) {
      if (resetAt && now >= resetAt) {
        track.style.transition = "none";
        track.style.transform = "translateY(0)";
        void track.offsetHeight;
        track.style.transition = "";
        wordIndex = 0;
        resetAt = 0;
      }
      if (now - wordTime > 2850 && !resetAt) {
        wordTime = now;
        wordIndex++;
        positionWord();
        if (wordIndex === 3) resetAt = now + 650;
      }
    }
    if (!document.hidden) animationFrame = requestAnimationFrame(frame);
  }
  animationFrame = requestAnimationFrame(frame);
  on(document, "visibilitychange", () => {
    cancelAnimationFrame(animationFrame);
    if (!document.hidden) {
      wordTime = performance.now();
      fields.forEach((s) => (s.lastFrame = 0));
      animationFrame = requestAnimationFrame(frame);
    }
  });
  const letters = $$(".letter"),
    bodies = letters.map((el) => ({
      el,
      x: 0,
      y: 0,
      r: 0,
      vx: 0,
      vy: 0,
      drag: null,
      returnTo: null,
    }));
  let physicsRAF = 0,
    letterLayer = 0;
  const draw = (b) =>
    (b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.r}deg)`);
  function physics() {
    let running = false;
    bodies.forEach((b) => {
      if (b.drag) {
        running = true;
        return;
      }
      if (b.returnTo) {
        const rest = b.returnTo;
        b.vx = (b.vx + (rest.x - b.x) * 0.12) * 0.76;
        b.vy = (b.vy + (rest.y - b.y) * 0.12) * 0.76;
        b.x = clamp(b.x + b.vx, b.bounds.left, b.bounds.right);
        b.y = clamp(b.y + b.vy, -40, 45);
        b.r += (rest.r - b.r) * 0.2;
        if (
          Math.hypot(rest.x - b.x, rest.y - b.y) +
            Math.abs(b.vx) +
            Math.abs(b.vy) <
          0.15
        ) {
          b.x = rest.x;
          b.y = rest.y;
          b.r = rest.r;
          b.vx = b.vy = 0;
          b.returnTo = null;
        } else running = true;
        draw(b);
        return;
      }
      if (Math.abs(b.vx) + Math.abs(b.vy) < 0.15) return;
      running = true;
      b.vx *= 0.72;
      b.vy *= 0.72;
      b.x += b.vx;
      b.y += b.vy;
      if (b.bounds && (b.x < b.bounds.left || b.x > b.bounds.right)) {
        b.x = clamp(b.x, b.bounds.left, b.bounds.right);
        b.vx = 0;
      }
      if (b.y > 45 || b.y < -40) {
        b.y = clamp(b.y, -40, 45);
        b.vy = 0;
      }
      b.r += b.vx * 0.35;
      draw(b);
    });
    physicsRAF = running ? requestAnimationFrame(physics) : 0;
  }
  function startPhysics() {
    if (!physicsRAF) physicsRAF = requestAnimationFrame(physics);
  }
  bodies.forEach((b) => {
    const el = b.el;
    on(el, "pointerdown", (e) => {
      if (e.button > 0 || b.drag) return;
      const rect = el.getBoundingClientRect(),
        limit = Math.min(75, innerWidth * 0.14);
      b.bounds = {
        left: Math.max(-limit, 12 - (rect.left - b.x)),
        right: Math.min(limit, innerWidth - 12 - (rect.right - b.x)),
      };
      b.drag = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        ox: b.x,
        oy: b.y,
        lx: b.x,
        ly: b.y,
        moved: false,
        rest: b.returnTo || { x: b.x, y: b.y, r: b.r },
      };
      b.returnTo = null;
      b.vx = b.vy = 0;
      el.style.zIndex = String(++letterLayer);
      el.setPointerCapture(e.pointerId);
      el.style.transition = "none";
    });
    on(el, "pointermove", (e) => {
      if (!b.drag || e.pointerId !== b.drag.pointerId) return;
      if (Math.hypot(e.clientX - b.drag.x, e.clientY - b.drag.y) > 6)
        b.drag.moved = true;
      b.x = clamp(
        b.drag.ox + e.clientX - b.drag.x,
        b.bounds.left,
        b.bounds.right,
      );
      b.y = clamp(b.drag.oy + e.clientY - b.drag.y, -40, 45);
      b.vx = clamp(b.x - b.drag.lx, -16, 16);
      b.vy = clamp(b.y - b.drag.ly, -16, 16);
      b.drag.lx = b.x;
      b.drag.ly = b.y;
      b.r = b.x * 0.2;
      draw(b);
    });
    function release(e) {
      if (!b.drag || e.pointerId !== b.drag.pointerId) return;
      const pointerId = b.drag.pointerId;
      const tapped = e.type === "pointerup" && !b.drag.moved;
      const rest = b.drag.rest;
      b.drag = null;
      if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      b.vx *= 0.25;
      b.vy *= 0.25;
      if (tapped) {
        b.vx = 0;
        b.vy = -11;
        b.returnTo = rest;
      }
      startPhysics();
    }
    on(el, "pointerup", release);
    on(el, "pointercancel", release);
    on(el, "lostpointercapture", release);
  });
  function resetWordmark() {
    cancelAnimationFrame(physicsRAF);
    physicsRAF = 0;
    bodies.forEach((b) => {
      if (b.drag && b.el.hasPointerCapture(b.drag.pointerId))
        b.el.releasePointerCapture(b.drag.pointerId);
      b.x = b.y = b.r = b.vx = b.vy = 0;
      b.drag = null;
      b.returnTo = null;
      b.el.style.removeProperty("z-index");
      b.el.style.transition = "transform .65s cubic-bezier(.2,1.3,.4,1)";
      draw(b);
    });
  }
  on($(".reset"), "click", resetWordmark);
  const footerObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => !e.isIntersecting) && !visible(foot))
        resetWordmark();
    },
    { threshold: 0 },
  );
  footerObserver.observe(foot);
  $$(".pill").forEach((a) => {
    on(a, "pointermove", (e) => {
      if (
        e.pointerType === "touch" ||
        !matchMedia("(hover: hover) and (pointer: fine)").matches
      )
        return;
      const r = a.getBoundingClientRect();
      a.style.transform = `translate(${((e.clientX - r.left - r.width / 2) / r.width) * 7}px,${((e.clientY - r.top - r.height / 2) / r.height) * 4}px)`;
    });
    on(a, "pointerleave", () => (a.style.transform = ""));
  });
  return () => {
    abort.abort();
    frames.forEach(window.cancelAnimationFrame);
    ro.disconnect();
    footerObserver.disconnect();
    vhProbe.remove();
    track.style.removeProperty("transform");
    document.documentElement.dataset.motion = "stopped";
  };
}
