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

// Palette preview bar — only for choosing colours. Open any page with ?palette to show it,
// ?palette=off to hide it again. The choice is remembered in this browser only.
(function () {
  var P = [
    { name: "Current — Olive", bg: "#121212", accent: "#9aa36c", accentLight: "#c3cb98" },
    { name: "Old Wix", bg: "#181818", accent: "#7d8260", accentLight: "#a9ad8a" },
    { name: "Brass", bg: "#141210", accent: "#c9a45c", accentLight: "#e0c48a" },
    { name: "Gold", bg: "#0b0b0b", accent: "#d4af37", accentLight: "#e8cc6e" },
    { name: "Copper", bg: "#131110", accent: "#c77b4a", accentLight: "#e0a07a" },
    { name: "Burnt orange", bg: "#101010", accent: "#ff7a3d", accentLight: "#ffa47a" },
    { name: "Burgundy", bg: "#120e0f", accent: "#b5485a", accentLight: "#d98a97", onAccent: "#ffffff" },
    { name: "Sand", bg: "#12110f", accent: "#d6c29a", accentLight: "#e8dbbf" },
    { name: "Midnight blue", bg: "#0e1220", accent: "#6d8bff", accentLight: "#a3b5ff" },
    { name: "Steel blue", bg: "#111315", accent: "#7fa7c9", accentLight: "#b2cbe0" },
    { name: "Teal", bg: "#0f1314", accent: "#3fb5a8", accentLight: "#86d6cc" },
    { name: "Purple", bg: "#110f14", accent: "#9c7bff", accentLight: "#c3b0ff" },
    { name: "Mono", bg: "#111111", accent: "#e6e6e6", accentLight: "#ffffff" }
  ];
  var q = new URLSearchParams(location.search).get("palette");
  try {
    if (q === "off") { localStorage.removeItem("vlPaletteTool"); localStorage.removeItem("vlPalette"); }
    else if (q !== null) localStorage.setItem("vlPaletteTool", "1");
  } catch (e) {}
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function mix(hex, amt) { // lighten a dark colour towards white by amt (0–1)
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(c) { return Math.round(c + (255 - c) * amt); }
    return "#" + [m(r), m(g), m(b)].map(function (c) { return c.toString(16).padStart(2, "0"); }).join("");
  }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return (n >> 16) + ", " + ((n >> 8) & 255) + ", " + (n & 255); }
  function apply(p) {
    var s = document.documentElement.style;
    s.setProperty("--bg", p.bg);
    s.setProperty("--bg-rgb", rgb(p.bg));
    s.setProperty("--surface", mix(p.bg, 0.04));
    s.setProperty("--surface-2", mix(p.bg, 0.06));
    s.setProperty("--line", mix(p.bg, 0.07));
    s.setProperty("--line-2", mix(p.bg, 0.09));
    s.setProperty("--line-3", mix(p.bg, 0.13));
    s.setProperty("--accent", p.accent);
    s.setProperty("--accent-light", p.accentLight);
    s.setProperty("--on-accent", p.onAccent || p.bg);
  }
  var saved = get("vlPalette");
  var chosen = P.filter(function (p) { return p.name === saved; })[0];
  if (chosen) apply(chosen);
  if (get("vlPaletteTool") !== "1") return;

  var bar = document.createElement("div");
  bar.className = "palette-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Colour palettes");
  bar.innerHTML = '<span class="palette-bar__title">Colour palettes</span><div class="palette-bar__list"></div><span class="palette-bar__info"></span><button class="palette-bar__btn" type="button" data-act="reset">Reset</button><button class="palette-bar__btn" type="button" data-act="close">Close</button>';
  var list = bar.querySelector(".palette-bar__list");
  var info = bar.querySelector(".palette-bar__info");
  function showInfo(p) { info.textContent = p ? p.name + " · background " + p.bg + " · accent " + p.accent : "Current — Olive"; }
  P.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "palette-bar__item";
    b.setAttribute("aria-pressed", chosen && chosen.name === p.name ? "true" : "false");
    b.innerHTML = '<span class="palette-bar__dot" style="background: linear-gradient(135deg, ' + p.bg + ' 50%, ' + p.accent + ' 50%)"></span>' + p.name;
    b.addEventListener("click", function () {
      apply(p); set("vlPalette", p.name); showInfo(p);
      list.querySelectorAll(".palette-bar__item").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
    list.appendChild(b);
  });
  bar.querySelector('[data-act="reset"]').addEventListener("click", function () {
    document.documentElement.removeAttribute("style");
    try { localStorage.removeItem("vlPalette"); } catch (e) {}
    showInfo(null);
    list.querySelectorAll(".palette-bar__item").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
  });
  bar.querySelector('[data-act="close"]').addEventListener("click", function () {
    try { localStorage.removeItem("vlPaletteTool"); localStorage.removeItem("vlPalette"); } catch (e) {}
    document.documentElement.removeAttribute("style");
    bar.remove();
    document.body.classList.remove("has-palette");
  });
  showInfo(chosen || null);
  document.body.prepend(bar);
  document.body.classList.add("has-palette");
})();
