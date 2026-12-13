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
    { name: "Current — Olive", reset: true, swatch: ["#0a0a0a", "#696e49", "#a7b271"] },
    { name: "Charcoal & Cream", bg: "#0a0a0a", surface: "#191813", text: "#f1eedf", muted: "#aaa592", soft: "#d9d5c4", heading: "#d4cca8", link: "#8c866b", accent: "#6e6754", onAccent: "#f2efe8", band: "#464334", bandText: "#f1eedf", bandAccent: "#d4cca8", swatch: ["#0a0a0a", "#191813", "#464334", "#6e6754", "#d4cca8"] },
    { name: "Salt & Coffee", bg: "#0a0a0a", surface: "#2c2d22", text: "#f1ebe4", muted: "#aca794", soft: "#d8d2c8", heading: "#d1c3b0", link: "#99947e", accent: "#845e3e", onAccent: "#f2efe8", band: "#474734", bandText: "#f1ebe4", bandAccent: "#d1c3b0", swatch: ["#0a0a0a", "#2c2d22", "#474734", "#845e3e", "#d1c3b0"] },
    { name: "Tangerine", bg: "#0a0a0a", surface: "#303d34", heading: "#f1922d", link: "#dc6a32", accent: "#a5481c", onAccent: "#f2efe8", band: "#5a2a20", bandText: "#ffffff", bandAccent: "#f1922d", swatch: ["#0a0a0a", "#303d34", "#5a2a20", "#a5481c", "#f1922d"] },
    { name: "Sunburst Bass", bg: "#0a0a0a", surface: "#14191c", heading: "#d28529", link: "#97bad7", accent: "#a3570b", onAccent: "#f2efe8", band: "#712e09", bandText: "#f3e6d6", bandAccent: "#d28529", swatch: ["#0a0a0a", "#14191c", "#712e09", "#a3570b", "#d28529"] },
    { name: "Moss & Stone", bg: "#0a0a0a", surface: "#131313", heading: "#8e9e5f", link: "#a59e8e", accent: "#657043", onAccent: "#f2efe8", band: "#404734", bandText: "#ece7da", bandAccent: "#8e9e5f", swatch: ["#0a0a0a", "#131313", "#404734", "#657043", "#8e9e5f"] },
    { name: "Sage & Linen", bg: "#0a0a0a", surface: "#131313", heading: "#98a883", link: "#c8bb9f", accent: "#5f6e4f", onAccent: "#f2efe8", band: "#4d432e", bandText: "#efe9df", bandAccent: "#98a883", swatch: ["#0a0a0a", "#131313", "#4d432e", "#5f6e4f", "#98a883"] },
    { name: "Forest & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#bdb08c", link: "#7a9d77", accent: "#576f53", onAccent: "#f2efe8", band: "#364436", bandText: "#efe8d6", bandAccent: "#bdb08c", swatch: ["#0a0a0a", "#131313", "#364436", "#576f53", "#bdb08c"] },
    { name: "Slate & Bone", bg: "#0a0a0a", surface: "#131313", heading: "#aba090", link: "#7b8891", accent: "#57616b", onAccent: "#f2efe8", band: "#374043", bandText: "#e9e4d8", bandAccent: "#aba090", swatch: ["#0a0a0a", "#131313", "#374043", "#57616b", "#aba090"] },
    { name: "Coffee & Cream", bg: "#0a0a0a", surface: "#131313", heading: "#bda382", link: "#96826a", accent: "#795e49", onAccent: "#f2efe8", band: "#4c3b2f", bandText: "#efe3d1", bandAccent: "#bda382", swatch: ["#0a0a0a", "#131313", "#4c3b2f", "#795e49", "#bda382"] },
    { name: "Lichen", bg: "#0a0a0a", surface: "#131313", heading: "#afac6a", link: "#929176", accent: "#6c6a3c", onAccent: "#f2efe8", band: "#474734", bandText: "#f1eedf", bandAccent: "#afac6a", swatch: ["#0a0a0a", "#131313", "#474734", "#6c6a3c", "#afac6a"] },
    { name: "Pine & Smoke", bg: "#0a0a0a", surface: "#131313", heading: "#7ba48d", link: "#979890", accent: "#4e7364", onAccent: "#f2efe8", band: "#40403b", bandText: "#efe9df", bandAccent: "#7ba48d", swatch: ["#0a0a0a", "#131313", "#40403b", "#4e7364", "#7ba48d"] },
    { name: "Driftwood", bg: "#0a0a0a", surface: "#131313", heading: "#aea082", link: "#8a8276", accent: "#716651", onAccent: "#f2efe8", band: "#474134", bandText: "#f2ece0", bandAccent: "#aea082", swatch: ["#0a0a0a", "#131313", "#474134", "#716651", "#aea082"] },
    { name: "Olive & Charcoal", bg: "#0a0a0a", surface: "#131313", heading: "#9c965c", link: "#888277", accent: "#6e6a45", onAccent: "#f2efe8", band: "#413e39", bandText: "#ece6d5", bandAccent: "#9c965c", swatch: ["#0a0a0a", "#131313", "#413e39", "#6e6a45", "#9c965c"] },
    { name: "Juniper & Sand", bg: "#0a0a0a", surface: "#131313", heading: "#6f998c", link: "#bdaa88", accent: "#546d66", onAccent: "#f2efe8", band: "#4e432c", bandText: "#efe9df", bandAccent: "#6f998c", swatch: ["#0a0a0a", "#131313", "#4e432c", "#546d66", "#6f998c"] }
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
