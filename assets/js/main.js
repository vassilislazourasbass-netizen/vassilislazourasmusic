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
      if (current) setState(current, false);
      current = btn;
      audio.src = btn.dataset.src;
      audio.play();
      setState(btn, true);
    });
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

// Colour palette bar — shown to every visitor. Each visitor's choice is remembered in their own browser.
// "Close" hides the bar for that visitor (their colours stay); opening any page with ?palette brings it back.
(function () {
  // bg = page, surface = cards, heading = section titles, link = links/labels, accent = buttons,
  // band = quote band, nav = current page in the top menu. Light palettes also set text colours.
  var P = [
    { name: "Current — Olive", reset: true, swatch: ["#121212", "#9aa36c", "#c3cb98"] },
    { name: "Old Wix", bg: "#181818", surface: "#1e1e1e", heading: "#a9ad8a", link: "#a9ad8a", accent: "#7d8260", band: "#57554a", bandText: "#f2f2f2", bandAccent: "#d6d3c4" },
    { name: "Navy & Coral", bg: "#0f1a2e", surface: "#172540", heading: "#ffb4a2", link: "#7fd1c7", accent: "#ff7a59", band: "#ff7a59", bandText: "#0f1a2e" },
    { name: "Wine & Gold", bg: "#2a0f17", surface: "#3a1621", heading: "#e8c36a", link: "#f2a6b3", accent: "#e8c36a", band: "#e8c36a", bandText: "#2a0f17" },
    { name: "Plum & Mint", bg: "#241532", surface: "#301d42", heading: "#9ff0c8", link: "#f6b3ff", accent: "#9ff0c8", band: "#9ff0c8", bandText: "#241532" },
    { name: "Teal & Mustard", bg: "#0d2b2e", surface: "#13393d", heading: "#ffd166", link: "#9fe7e0", accent: "#ffd166", band: "#ef476f", bandText: "#ffffff" },
    { name: "Midnight & Neon", bg: "#0b0d21", surface: "#14173a", heading: "#00e5ff", link: "#ff4fd8", accent: "#ff4fd8", band: "#00e5ff", bandText: "#0b0d21" },
    { name: "Sunset", bg: "#1f1023", surface: "#2c1631", heading: "#ffb347", link: "#ff6f91", accent: "#ff6f91", band: "#ffb347", bandText: "#1f1023" },
    { name: "Ocean", bg: "#08263a", surface: "#0e3550", heading: "#7ee8fa", link: "#ffd6a5", accent: "#7ee8fa", band: "#ffd6a5", bandText: "#08263a" },
    { name: "Cream & Olive", light: true, bg: "#f5f1e8", surface: "#ffffff", text: "#1d1d1b", muted: "#5d5a52", soft: "#3a3833", heading: "#5e6638", link: "#7a5c2e", accent: "#5e6638", onAccent: "#ffffff", band: "#5e6638", bandText: "#ffffff", nav: "#c3cb98" },
    { name: "Paper & Ink", light: true, bg: "#fafafa", surface: "#ffffff", text: "#111827", muted: "#4b5563", soft: "#1f2937", heading: "#1e3a8a", link: "#b91c1c", accent: "#1e3a8a", onAccent: "#ffffff", band: "#1e3a8a", bandText: "#ffffff", nav: "#93c5fd" },
    { name: "Peach & Teal", light: true, bg: "#fdf0e8", surface: "#fff8f3", text: "#2b1d16", muted: "#6b5348", soft: "#3d2a21", heading: "#c2410c", link: "#0f766e", accent: "#c2410c", onAccent: "#ffffff", band: "#0f766e", bandText: "#ffffff", nav: "#fdba74" },
    { name: "Mint & Plum", light: true, bg: "#eef7f2", surface: "#ffffff", text: "#1b2421", muted: "#4a5a54", soft: "#26332e", heading: "#6b21a8", link: "#047857", accent: "#6b21a8", onAccent: "#ffffff", band: "#6b21a8", bandText: "#ffffff", nav: "#d8b4fe" },
    { name: "Sand & Terracotta", light: true, bg: "#f3ece2", surface: "#fbf7f1", text: "#2a2420", muted: "#6b5f55", soft: "#3b332d", heading: "#b4532a", link: "#2f5d62", accent: "#b4532a", onAccent: "#ffffff", band: "#2f5d62", bandText: "#ffffff", nav: "#f4a582" },
    { name: "Lavender & Rose", light: true, bg: "#f3f0fa", surface: "#ffffff", text: "#1f1b2e", muted: "#5b5570", soft: "#2d2840", heading: "#5b3cc4", link: "#c2185b", accent: "#5b3cc4", onAccent: "#ffffff", band: "#c2185b", bandText: "#ffffff", nav: "#c4b5fd" }
  ];
  var q = new URLSearchParams(location.search).get("palette");
  try { if (q !== null) localStorage.removeItem("vlPaletteHidden"); } catch (e) {}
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
      "--accent": p.accent, "--accent-light": p.link, "--on-accent": p.onAccent || p.bg,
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
  if (get("vlPaletteHidden") === "1") return;

  var bar = document.createElement("div");
  bar.className = "palette-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Colour palettes");
  bar.innerHTML = '<span class="palette-bar__title">Colour palettes</span><div class="palette-bar__list"></div><button class="palette-bar__btn" type="button" data-act="reset">Reset</button><button class="palette-bar__btn" type="button" data-act="close">Close</button>';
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
  bar.querySelector('[data-act="reset"]').addEventListener("click", function () { apply(P[0]); del("vlPalette"); mark(P[0].name); });
  bar.querySelector('[data-act="close"]').addEventListener("click", function () {
    set("vlPaletteHidden", "1");
    bar.remove();
    document.body.classList.remove("has-palette");
  });
  document.body.prepend(bar);
  document.body.classList.add("has-palette");
  var on = list.querySelector('[aria-pressed="true"]');
  if (on) list.scrollLeft = on.offsetLeft - 120;
})();
