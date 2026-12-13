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
    { name: "Current — Olive", reset: true, swatch: ["#121212", "#595c47", "#9fa67d"] },
    { name: "Charcoal & Cream", bg: "#0f0e0b", surface: "#191813", text: "#f1eedf", muted: "#aaa592", soft: "#d9d5c4", heading: "#ccc7b0", link: "#868271", accent: "#59554b", onAccent: "#f2efe8", band: "#37352e", bandText: "#f1eedf", bandAccent: "#ccc7b0", swatch: ["#0f0e0b", "#191813", "#37352e", "#59554b", "#ccc7b0"] },
    { name: "Salt & Coffee", bg: "#22231a", surface: "#2c2d22", text: "#f1ebe4", muted: "#aca794", soft: "#d8d2c8", heading: "#cbc2b6", link: "#949183", accent: "#64503f", onAccent: "#f2efe8", band: "#38382e", bandText: "#f1ebe4", bandAccent: "#cbc2b6", swatch: ["#22231a", "#2c2d22", "#38382e", "#64503f", "#cbc2b6"] },
    { name: "Tangerine", bg: "#292c33", surface: "#303d34", heading: "#cc9152", link: "#bc7552", accent: "#76452e", onAccent: "#f2efe8", band: "#422924", bandText: "#ffffff", bandAccent: "#cc9152", swatch: ["#292c33", "#303d34", "#422924", "#76452e", "#cc9152"] },
    { name: "Sunburst Bass", bg: "#0a0a0a", surface: "#14191c", heading: "#b28249", link: "#a3b9cb", accent: "#7f5225", onAccent: "#f2efe8", band: "#492816", bandText: "#f3e6d6", bandAccent: "#b28249", swatch: ["#0a0a0a", "#14191c", "#492816", "#7f5225", "#b28249"] },
    { name: "Moss & Stone", bg: "#0a0a0a", surface: "#131313", heading: "#88926b", link: "#a19c92", accent: "#585e45", onAccent: "#f2efe8", band: "#34382e", bandText: "#ece7da", bandAccent: "#88926b", swatch: ["#0a0a0a", "#131313", "#34382e", "#585e45", "#88926b"] },
    { name: "Sage & Linen", bg: "#0a0a0a", surface: "#131313", heading: "#97a18a", link: "#c0b8a7", accent: "#525a49", onAccent: "#f2efe8", band: "#3b362b", bandText: "#efe9df", bandAccent: "#97a18a", swatch: ["#0a0a0a", "#131313", "#3b362b", "#525a49", "#97a18a"] },
    { name: "Forest & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#b4ac95", link: "#80967e", accent: "#4c594a", onAccent: "#f2efe8", band: "#2f372f", bandText: "#efe8d6", bandAccent: "#b4ac95", swatch: ["#0a0a0a", "#131313", "#2f372f", "#4c594a", "#b4ac95"] },
    { name: "Slate & Bone", bg: "#0a0a0a", surface: "#131313", heading: "#a69f95", link: "#7f878d", accent: "#4c5257", onAccent: "#f2efe8", band: "#2f3335", bandText: "#e9e4d8", bandAccent: "#a69f95", swatch: ["#0a0a0a", "#131313", "#2f3335", "#4c5257", "#a69f95"] },
    { name: "Coffee & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#b2a28d", link: "#8e8172", accent: "#5e5045", onAccent: "#f2efe8", band: "#352d27", bandText: "#efe3d1", bandAccent: "#b2a28d", swatch: ["#0a0a0a", "#131313", "#352d27", "#5e5045", "#b2a28d"] },
    { name: "Lichen", bg: "#0a0a0a", surface: "#131313", heading: "#a2a077", link: "#8d8c7b", accent: "#605f43", onAccent: "#f2efe8", band: "#38382e", bandText: "#f1eedf", bandAccent: "#a2a077", swatch: ["#0a0a0a", "#131313", "#38382e", "#605f43", "#a2a077"] },
    { name: "Pine & Smoke", bg: "#0a0a0a", surface: "#131313", heading: "#839c8e", link: "#969792", accent: "#485b53", onAccent: "#f2efe8", band: "#343432", bandText: "#efe9df", bandAccent: "#839c8e", swatch: ["#0a0a0a", "#131313", "#343432", "#485b53", "#839c8e"] },
    { name: "Driftwood", bg: "#0a0a0a", surface: "#131313", heading: "#a69d8a", link: "#86817a", accent: "#5a5449", onAccent: "#f2efe8", band: "#38352e", bandText: "#f2ece0", bandAccent: "#a69d8a", swatch: ["#0a0a0a", "#131313", "#38352e", "#5a5449", "#a69d8a"] },
    { name: "Olive & Charcoal", bg: "#0a0a0a", surface: "#131313", heading: "#908c68", link: "#85817a", accent: "#5d5b46", onAccent: "#f2efe8", band: "#292826", bandText: "#ece6d5", bandAccent: "#908c68", swatch: ["#0a0a0a", "#131313", "#292826", "#5d5b46", "#908c68"] },
    { name: "Juniper & Sand", bg: "#0a0a0a", surface: "#131313", heading: "#779189", link: "#b3a792", accent: "#4b5854", onAccent: "#f2efe8", band: "#3c362a", bandText: "#efe9df", bandAccent: "#779189", swatch: ["#0a0a0a", "#131313", "#3c362a", "#4b5854", "#779189"] }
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
