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

// Colour palette bar — shown to every visitor on every page. Each visitor's choice is remembered in their own browser.
(function () {
  // bg = page, surface = cards, heading = section titles, link = links/labels, accent = buttons,
  // band = quote band, nav = current page in the top menu. Light palettes also set text colours.
  var P = [
    { name: "Current — Olive", reset: true, swatch: ["#121212", "#9aa36c", "#c3cb98"] },
    { name: "Charcoal & Cream", bg: "#0f0e0b", surface: "#23211a", text: "#f1eedf", muted: "#aaa592", soft: "#d9d5c4", heading: "#f1eedf", link: "#a59d82", accent: "#7a735a", onAccent: "#ffffff", band: "#3a372b", bandText: "#f1eedf", bandAccent: "#b8b096", swatch: ["#0f0e0b", "#23211a", "#3a372b", "#7a735a", "#f1eedf"] },
    { name: "Salt & Coffee", bg: "#22231a", surface: "#2e2f23", text: "#f1ebe4", muted: "#aca794", soft: "#d8d2c8", heading: "#f1ebe4", link: "#a29d86", accent: "#734e30", onAccent: "#f1ebe4", band: "#464831", bandText: "#f1ebe4", bandAccent: "#c9c4ae", swatch: ["#22231a", "#2e2f23", "#464831", "#87826e", "#734e30", "#f1ebe4"] },
    { name: "Tangerine", bg: "#292c33", surface: "#313e35", heading: "#fe9b33", link: "#e86726", accent: "#e86726", onAccent: "#1a1c20", band: "#b14b34", bandText: "#ffffff", bandAccent: "#ffd9b0", swatch: ["#292c33", "#313e35", "#b14b34", "#e86726", "#fe9b33"] },
    { name: "Sunburst Bass", bg: "#0a0a0a", surface: "#1c2428", heading: "#e8a04a", link: "#cee0f0", accent: "#e37300", onAccent: "#0a0a0a", band: "#5d2202", bandText: "#f3e6d6", bandAccent: "#e8a04a", swatch: ["#0a0a0a", "#28363c", "#5d2202", "#a05f23", "#e37300", "#cee0f0"] },
    { name: "Moss & Stone", bg: "#0a0a0a", surface: "#161616", heading: "#a9b77e", link: "#c4bfb2", accent: "#8a9a58", onAccent: "#0a0a0a", band: "#3b4430", bandText: "#ece7da", bandAccent: "#a9b77e" },
    { name: "Sage & Linen", bg: "#0a0a0a", surface: "#161616", heading: "#b7c4a8", link: "#e6dfd0", accent: "#9caf88", band: "#e6dfd0", bandText: "#0a0a0a" },
    { name: "Forest & Cream", bg: "#0a0a0a", surface: "#161616", heading: "#d9d0b8", link: "#9cb898", accent: "#5f7f5a", onAccent: "#ffffff", band: "#2f4030", bandText: "#efe8d6", bandAccent: "#c9d6b0" },
    { name: "Slate & Bone", bg: "#0a0a0a", surface: "#161616", heading: "#c9c3b6", link: "#9aa5ad", accent: "#8a98a2", onAccent: "#0a0a0a", band: "#2c3338", bandText: "#e9e4d8", bandAccent: "#c9c3b6" },
    { name: "Coffee & Cream", bg: "#0a0a0a", surface: "#161616", heading: "#d8c6ad", link: "#b09e88", accent: "#8a6a4f", onAccent: "#ffffff", band: "#3a2c22", bandText: "#efe3d1", bandAccent: "#d8c6ad" },
    { name: "Lichen", bg: "#0a0a0a", surface: "#161616", heading: "#c8c58f", link: "#aeac94", accent: "#b3b06b", band: "#4a4a33", bandText: "#f1eedf", bandAccent: "#c8c58f" },
    { name: "Pine & Smoke", bg: "#0a0a0a", surface: "#161616", heading: "#9fbfae", link: "#b6b8b2", accent: "#4f7a68", onAccent: "#ffffff", band: "#b6b8b2", bandText: "#0a0a0a" },
    { name: "Driftwood", bg: "#0a0a0a", surface: "#161616", heading: "#cbbfa8", link: "#a39b8f", accent: "#a89a80", band: "#57503f", bandText: "#f2ece0", bandAccent: "#cbbfa8" },
    { name: "Olive & Charcoal", bg: "#0a0a0a", surface: "#161616", heading: "#b5b07a", link: "#a39f94", accent: "#8c8650", onAccent: "#0a0a0a", band: "#2a2925", bandText: "#ece6d5", bandAccent: "#b5b07a" },
    { name: "Juniper & Sand", bg: "#0a0a0a", surface: "#161616", heading: "#8fb3a8", link: "#d8ccb4", accent: "#6e9488", onAccent: "#0a0a0a", band: "#d8ccb4", bandText: "#0a0a0a" }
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
