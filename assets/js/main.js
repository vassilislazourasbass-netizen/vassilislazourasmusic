// Menu for phones and tablets
(function () {
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  if (!btn || !menu) return;
  var close = menu.querySelector(".menu-close");
  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
    (open ? close : btn).focus();
  }
  btn.addEventListener("click", function () { setOpen(true); });
  close.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) setOpen(false);
  });
})();

// Forms: there is no server on GitHub Pages, so each form opens the visitor's
// email app with everything they typed, addressed to info@vassilislazourasmusic.com
(function () {
  var TO = "info@vassilislazourasmusic.com";
  document.querySelectorAll("form[data-subject]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var lines = [];
      form.querySelectorAll("input, select, textarea").forEach(function (el) {
        if (!el.name) return;
        if ((el.type === "radio" || el.type === "checkbox") && !el.checked) return;
        lines.push(el.name + ": " + el.value);
      });
      var name = form.querySelector("[name='Name']");
      var subject = form.dataset.subject + (name && name.value ? " — " + name.value : "");
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n\n"));
    });
  });
})();

// Discography player: one track plays at a time
(function () {
  var buttons = document.querySelectorAll(".track[data-src]");
  if (!buttons.length) return;
  var audio = new Audio();
  audio.preload = "none";
  var current = null;
  function setState(btn, playing) {
    btn.classList.toggle("is-playing", playing);
    var title = btn.querySelector(".track__t").textContent;
    btn.setAttribute("aria-label", (playing ? "Pause " : "Play ") + title);
  }
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (current === btn) {
        if (audio.paused) { audio.play(); setState(btn, true); } else { audio.pause(); setState(btn, false); }
        return;
      }
      if (current) { setState(current, false); current.style.removeProperty("--p"); }
      current = btn;
      audio.src = btn.dataset.src;
      audio.play();
      setState(btn, true);
    });
  });
  audio.addEventListener("timeupdate", function () {
    if (current && audio.duration) current.style.setProperty("--p", (audio.currentTime / audio.duration).toFixed(4));
  });
  audio.addEventListener("ended", function () {
    if (!current) return;
    setState(current, false);
    var all = Array.prototype.slice.call(buttons);
    var next = all[all.indexOf(current) + 1];
    var sameList = next && next.closest(".tracks") === current.closest(".tracks");
    current = null;
    if (sameList) next.click();
  });
})();

// Photo lightbox
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll("a[data-lightbox]"));
  if (!links.length) return;
  var box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML = '<img alt=""><button class="lb-close" type="button">Close</button><button class="lb-prev" type="button" aria-label="Previous photo">‹</button><button class="lb-next" type="button" aria-label="Next photo">›</button>';
  document.body.appendChild(box);
  var img = box.querySelector("img");
  var i = 0, opener = null;
  function show(n) {
    i = (n + links.length) % links.length;
    img.src = links[i].href;
    img.alt = (links[i].querySelector("img") || {}).alt || "";
  }
  function open(n) { opener = links[n]; show(n); box.hidden = false; document.body.classList.add("lb-open"); box.querySelector(".lb-close").focus(); }
  function close() { box.hidden = true; document.body.classList.remove("lb-open"); if (opener) opener.focus(); }
  links.forEach(function (a, n) { a.addEventListener("click", function (e) { e.preventDefault(); open(n); }); });
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", function () { show(i - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(i + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();

// Colour palette bar — shown to every visitor on every page. Each visitor's choice is remembered in their own browser.
(function () {
  // bg = page, surface = cards, heading = section titles, link = links/labels, accent = buttons,
  // band = quote band, nav = current page in the top menu. Light palettes also set text colours.
  var P = [
    { name: "Current — Olive", reset: true, swatch: ["#0a0a0a", "#b8c757", "#c4d08b"] },
    { name: "Charcoal & Cream", bg: "#0a0a0a", surface: "#191813", text: "#f1eedf", muted: "#aaa592", soft: "#d9d5c4", heading: "#d7c884", link: "#cec2a1", accent: "#c7a957", onAccent: "#0a0a0a", band: "#9b8b3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#191813", "#9b8b3b", "#c7a957", "#d7c884"] },
    { name: "Salt & Coffee", bg: "#0a0a0a", surface: "#2c2d22", text: "#f1ebe4", muted: "#aca794", soft: "#d8d2c8", heading: "#d0b38b", link: "#ceb6a1", accent: "#d4894a", onAccent: "#0a0a0a", band: "#9b9b3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#2c2d22", "#9b9b3b", "#d4894a", "#d0b38b"] },
    { name: "Tangerine", bg: "#0a0a0a", surface: "#303d34", heading: "#ffb05c", link: "#fe9f71", accent: "#ff671f", onAccent: "#0a0a0a", band: "#bd361a", bandText: "#ffffff", bandAccent: "#ffd3a3", swatch: ["#0a0a0a", "#303d34", "#bd361a", "#ff671f", "#ffb05c"] },
    { name: "Sunburst Bass", bg: "#0a0a0a", surface: "#14191c", heading: "#ffb55c", link: "#8bbce4", accent: "#ff8f1f", onAccent: "#0a0a0a", band: "#d64c00", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#14191c", "#d64c00", "#ff8f1f", "#ffb55c"] },
    { name: "Moss & Stone", bg: "#0a0a0a", surface: "#131313", heading: "#bed08b", link: "#c3cea1", accent: "#abc757", onAccent: "#0a0a0a", band: "#789b3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#789b3b", "#abc757", "#bed08b"] },
    { name: "Sage & Linen", bg: "#0a0a0a", surface: "#131313", heading: "#b2d08b", link: "#d3c29c", accent: "#91c757", onAccent: "#0a0a0a", band: "#9b7c3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b7c3b", "#91c757", "#b2d08b"] },
    { name: "Forest & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#d0bd8b", link: "#a4cea1", accent: "#67c757", onAccent: "#0a0a0a", band: "#499b3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#499b3b", "#67c757", "#d0bd8b"] },
    { name: "Slate & Bone", bg: "#0a0a0a", surface: "#131313", heading: "#8badd0", link: "#a1b8ce", accent: "#578fc7", onAccent: "#0a0a0a", band: "#3b6b9b", bandText: "#e9e4d8", bandAccent: "#bed1e5", swatch: ["#0a0a0a", "#131313", "#3b6b9b", "#578fc7", "#8badd0"] },
    { name: "Coffee & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#d3b288", link: "#cebaa1", accent: "#c78857", onAccent: "#0a0a0a", band: "#9b633b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b633b", "#c78857", "#d3b288"] },
    { name: "Lichen", bg: "#0a0a0a", surface: "#131313", heading: "#d2cf89", link: "#cecda1", accent: "#c7c257", onAccent: "#0a0a0a", band: "#9b9b3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b9b3b", "#c7c257", "#d2cf89"] },
    { name: "Pine & Smoke", bg: "#0a0a0a", surface: "#131313", heading: "#8bd0a9", link: "#a1cebc", accent: "#57c799", onAccent: "#0a0a0a", band: "#3b9b74", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#3b9b74", "#57c799", "#8bd0a9"] },
    { name: "Driftwood", bg: "#0a0a0a", surface: "#131313", heading: "#d0ba8b", link: "#cebfa1", accent: "#c7a057", onAccent: "#0a0a0a", band: "#9b7d3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b7d3b", "#c7a057", "#d0ba8b"] },
    { name: "Olive & Charcoal", bg: "#0a0a0a", surface: "#131313", heading: "#d0c98b", link: "#cecaa1", accent: "#c7bc57", onAccent: "#0a0a0a", band: "#9b923b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b923b", "#c7bc57", "#d0c98b"] },
    { name: "Juniper & Sand", bg: "#0a0a0a", surface: "#131313", heading: "#8bd0ba", link: "#d4c09b", accent: "#57c7a7", onAccent: "#0a0a0a", band: "#9b7c3b", bandText: "#0a0a0a", bandAccent: "#0a0a0a", swatch: ["#0a0a0a", "#131313", "#9b7c3b", "#57c7a7", "#8bd0ba"] }
  ];
  try { localStorage.removeItem("vlPaletteHidden"); } catch (e) {} // clear the old "hidden" setting
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function rgbArr(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function toHex(a) { return "#" + a.map(function (c) { return Math.round(c).toString(16).padStart(2, "0"); }).join(""); }
  function shift(hex, amt, dark) { // move a colour towards white (or black for light palettes)
    return toHex(rgbArr(hex).map(function (c) { return dark ? c * (1 - amt) : c + (255 - c) * amt; }));
  }
  function apply(p) {
    var root = document.documentElement;
    root.removeAttribute("style");
    if (p.reset) return;
    var s = root.style, d = !!p.light;
    var v = {
      "--bg": p.bg, "--bg-rgb": rgbArr(p.bg).join(", "),
      "--surface": p.surface, "--surface-2": shift(p.surface, 0.04, d),
      "--line": shift(p.bg, d ? 0.08 : 0.07, d), "--line-2": shift(p.bg, d ? 0.11 : 0.09, d), "--line-3": shift(p.bg, d ? 0.18 : 0.13, d),
      "--text": p.text || "#f2f2f2", "--muted": p.muted || "#b0b0b0", "--soft": p.soft || "#dcdcdc",
      "--accent": p.accent, "--accent-hover": shift(p.accent, 0.08, d), "--accent-light": p.link, "--on-accent": p.onAccent || p.bg,
      "--heading": p.heading, "--nav-current": p.nav || p.heading,
      "--band": p.band, "--band-text": p.bandText, "--band-accent": p.bandAccent || p.bandText,
      "--logo-filter": d ? "invert(1)" : "none"
    };
    Object.keys(v).forEach(function (k) { s.setProperty(k, v[k]); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", p.bg);
  }
  var saved = get("vlPalette");
  var chosen = P.filter(function (p) { return p.name === saved; })[0];
  if (chosen) apply(chosen); else if (saved) del("vlPalette");

  var bar = document.createElement("div");
  bar.className = "palette-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Colour palettes");
  bar.innerHTML = '<span class="palette-bar__title">Colour palettes</span><div class="palette-bar__list"></div>';
  var list = bar.querySelector(".palette-bar__list");
  function mark(name) {
    list.querySelectorAll(".palette-bar__item").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.name === name ? "true" : "false"); });
  }
  P.forEach(function (p) {
    var sw = p.swatch || [p.bg, p.accent, p.heading, p.band];
    var b = document.createElement("button");
    b.type = "button";
    b.className = "palette-bar__item";
    b.dataset.name = p.name;
    b.innerHTML = '<span class="palette-bar__sw" aria-hidden="true">' + sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</span>" + p.name;
    b.addEventListener("click", function () {
      apply(p);
      if (p.reset) del("vlPalette"); else set("vlPalette", p.name);
      mark(p.name);
    });
    list.appendChild(b);
  });
  mark(chosen ? chosen.name : "Current — Olive");
  document.body.prepend(bar);
  document.body.classList.add("has-palette");
  var on = list.querySelector('[aria-pressed="true"]');
  if (on) list.scrollLeft = on.offsetLeft - 120;
})();

// YouTube videos: show the picture first, load the video only when clicked (faster pages)
document.querySelectorAll(".yt[data-yt]").forEach(function (b) {
  b.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1";
    f.title = b.getAttribute("aria-label").replace("Play video: ", "");
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    b.replaceWith(f);
  });
});

// Subtle motion: content fades up as it scrolls into view; photo bands drift slowly
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var sel = "main .section .wrap > *, main .grid > *, main .squares > *, main .tracks--featured > li, main .skills > *, .photo-band__cap, .band .wrap > *, .venues .wrap > *";
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add("is-in");
      io.unobserve(el);
      setTimeout(function () { el.classList.remove("reveal", "is-in"); el.style.removeProperty("--d"); }, 1300); // hand back to normal hover effects
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  var vh = window.innerHeight;
  document.querySelectorAll(sel).forEach(function (el) {
    if (el.matches(".grid, .squares, .tracks--featured, .skills") || el.querySelector(".grid, .squares, .tracks--featured, .skills")) return; // animate the items, not their container
    if (el.getBoundingClientRect().top < vh) return; // already on screen: leave as is
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty("--d", (Math.min(sib % 4, 3) * 0.08) + "s");
    el.classList.add("reveal");
    io.observe(el);
  });
  var bands = document.querySelectorAll(".photo-band img");
  if (!bands.length) return;
  var ticking = false;
  function drift() {
    ticking = false;
    var h = window.innerHeight;
    bands.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      var t = (r.top + r.height / 2 - h / 2) / (h + r.height); // -0.5 .. 0.5
      img.style.transform = "translate3d(0," + (t * -18).toFixed(2) + "%,0)";
    });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
  window.addEventListener("resize", drift);
  drift();
})();

// Header: becomes a slim frosted bar once you scroll
(function () {
  var h = document.querySelector(".site-header");
  if (!h) return;
  function check() { h.classList.toggle("is-scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", check, { passive: true });
  check();
})();
