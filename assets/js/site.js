// Phone menu
(function () {
  var menu = document.getElementById("mmenu");
  if (!menu) return;
  function set(open) { menu.hidden = !open; document.body.classList.toggle("menu-open", open); }
  document.querySelectorAll(".menu-open").forEach(function (b) { b.addEventListener("click", function () { set(true); }); });
  menu.querySelector(".mmenu-x").addEventListener("click", function () { set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
})();

// Back to top
document.querySelectorAll(".totop").forEach(function (b) {
  b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
});

// Forms: open the visitor's email app with what they typed
(function () {
  var TO = "info@vassilislazourasmusic.com";
  document.querySelectorAll("button.sub").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = btn.closest(".d, .m");
      var fields = box.querySelectorAll('.f[data-form="' + btn.dataset.form + '"]');
      if (!fields.length) return;
      var lines = [], ok = true, name = "";
      fields.forEach(function (f) {
        if (f.type === "radio" && !f.checked) return;
        if (f.required && !f.value.trim()) { ok = false; f.style.borderColor = "#c0392b"; }
        else f.style.borderColor = "";
        if (f.value.trim()) lines.push(f.name + ": " + f.value);
        if (/name/i.test(f.name) && !name) name = f.value;
      });
      if (!ok) return;
      var subj = (document.title.split("|")[0].trim() || "Website") + " enquiry" + (name ? " — " + name : "");
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(lines.join("\n\n"));
    });
  });
})();

// YouTube: clicking a video picture plays it in place
document.querySelectorAll("img[data-yt]").forEach(function (img) {
  img.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.className = img.className;
    f.setAttribute("style", img.getAttribute("style"));
    f.style.border = "0";
    f.style.zIndex = "6";
    f.src = "https://www.youtube-nocookie.com/embed/" + img.dataset.yt + "?autoplay=1";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    img.replaceWith(f);
  });
});

// Lightbox for the gallery
(function () {
  var lb = document.getElementById("lb");
  if (!lb) return;
  var img = lb.querySelector("img"), list = [], i = 0;
  function show(k) { i = (k + list.length) % list.length; img.src = list[i]; }
  function open(group, k) { list = group; show(k); lb.hidden = false; document.body.classList.add("lb-open"); }
  function close() { lb.hidden = true; img.src = ""; document.body.classList.remove("lb-open"); }
  function wire(nodes, getSrc) {
    var group = Array.prototype.map.call(nodes, getSrc);
    nodes.forEach(function (n, k) { n.addEventListener("click", function (e) { e.preventDefault(); open(group, k); }); });
  }
  document.querySelectorAll(".d, .m").forEach(function (box) {
    wire(box.querySelectorAll("img[data-full]"), function (n) { return n.dataset.full; });
    wire(box.querySelectorAll("a[data-lb]"), function (n) { return n.getAttribute("href"); });
  });
  lb.querySelector(".lb-x").addEventListener("click", close);
  lb.querySelector(".lb-p").addEventListener("click", function () { show(i - 1); });
  lb.querySelector(".lb-n").addEventListener("click", function () { show(i + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();

// Music players: one track plays at a time across the page
(function () {
  var players = document.querySelectorAll(".mw");
  if (!players.length) return;
  var audio = new Audio(); audio.preload = "none";
  var active = null;
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2); }
  var PLAY = players[0].querySelector(".mw-play").innerHTML;
  var PAUSE = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
  function state(w, playing) { w.querySelector(".mw-play").innerHTML = playing ? PAUSE : w._play; }
  function load(w, k, play) {
    var tr = w._tracks;
    k = (k + tr.length) % tr.length;
    if (active && active !== w) { state(active, false); active.querySelectorAll(".mw-row").forEach(function (r) { r.classList.remove("on"); }); }
    active = w; w._k = k;
    audio.src = tr[k].src;
    var t = w.querySelector(".mw-title"); if (t) t.textContent = tr[k].t;
    w.querySelector(".tot").textContent = tr[k].d;
    w.querySelector(".cur").textContent = "00:00";
    w.querySelectorAll(".mw-row").forEach(function (r, j) { r.classList.toggle("on", j === k); });
    if (play) { audio.play(); state(w, true); }
  }
  players.forEach(function (w) {
    w._tracks = JSON.parse(w.dataset.tracks); w._k = 0; w._play = w.querySelector(".mw-play").innerHTML;
    w.querySelector(".mw-play").addEventListener("click", function () {
      if (active !== w) { load(w, w._k, true); return; }
      if (audio.paused) { audio.play(); state(w, true); } else { audio.pause(); state(w, false); }
    });
    w.querySelector(".mw-prev").addEventListener("click", function () { load(w, w._k - 1, true); });
    w.querySelector(".mw-next").addEventListener("click", function () { load(w, w._k + 1, true); });
    w.querySelectorAll(".mw-row").forEach(function (r) { r.addEventListener("click", function () { load(w, +r.dataset.i, true); }); });
    w.querySelector(".mw-bar").addEventListener("click", function (e) {
      if (active !== w || !audio.duration) return;
      var b = this.getBoundingClientRect();
      audio.currentTime = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * audio.duration;
    });
  });
  audio.addEventListener("timeupdate", function () {
    if (!active) return;
    var p = audio.duration ? audio.currentTime / audio.duration : 0;
    active.querySelector(".mw-fill").style.width = (p * 100) + "%";
    active.querySelector(".mw-knob").style.left = (p * 100) + "%";
    active.querySelector(".cur").textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("ended", function () {
    if (!active) return;
    if (active._k < active._tracks.length - 1) load(active, active._k + 1, true);
    else { state(active, false); }
  });
})();

// Video slider arrows (Media page)
document.querySelectorAll(".slide-prev, .slide-next").forEach(function (b) {
  b.addEventListener("click", function () {
    var s = b.parentElement.querySelector(".slider");
    if (s) s.scrollBy({ left: (b.classList.contains("slide-next") ? 1 : -1) * 702, behavior: "smooth" });
  });
});

// In-page anchors (Teaching / Recording buttons)
(function () {
  function go(name, smooth) {
    var boxes = document.querySelectorAll(".d, .m"), box = null;
    boxes.forEach(function (b) { if (b.offsetParent !== null || getComputedStyle(b).display !== "none") box = box || (getComputedStyle(b).display !== "none" ? b : null); });
    if (!box) return false;
    var a = box.querySelector('[data-anchor="' + name + '"]');
    if (!a) return false;
    window.scrollTo({ top: a.getBoundingClientRect().top + window.scrollY, behavior: smooth ? "smooth" : "auto" });
    return true;
  }
  document.querySelectorAll('a[href*="#"]').forEach(function (l) {
    l.addEventListener("click", function (e) {
      var u = new URL(l.href, location.href);
      if (u.pathname === location.pathname && u.hash.length > 1 && go(u.hash.slice(1), true)) e.preventDefault();
    });
  });
  if (location.hash.length > 1) window.addEventListener("load", function () { go(location.hash.slice(1), false); });
})();

// Teaching promo video
(function () {
  var v = document.getElementById("vbox");
  if (!v) return;
  var video = v.querySelector("video");
  function close() { video.pause(); v.hidden = true; document.body.classList.remove("lb-open"); }
  document.querySelectorAll(".play-promo").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); v.hidden = false; document.body.classList.add("lb-open"); video.play(); });
  });
  v.querySelector(".lb-x").addEventListener("click", close);
  v.addEventListener("click", function (e) { if (e.target === v) close(); });
})();

// Media slider: Wix hides the back arrow at the start; show one once you've moved on
(function () {
  var next = document.querySelector(".d .slide-next"), s = document.querySelector(".d .slider");
  if (!next || !s || document.querySelector(".d .slide-prev")) return;
  var prev = next.cloneNode(true);
  prev.classList.remove("slide-next"); prev.classList.add("slide-prev");
  prev.setAttribute("aria-label", "Previous");
  prev.style.right = ""; prev.style.left = "calc(50% - 708px)"; prev.style.transform = "scaleX(-1)";
  prev.style.display = "none";
  next.parentElement.appendChild(prev);
  prev.addEventListener("click", function () { s.scrollBy({ left: -702, behavior: "smooth" }); });
  s.addEventListener("scroll", function () { prev.style.display = s.scrollLeft > 10 ? "" : "none"; next.style.display = s.scrollLeft + s.clientWidth < s.scrollWidth - 10 ? "" : "none"; });
})();

// Media page: the gallery grows with the window, so the footer follows it
(function () {
  var g = document.querySelector(".d .gal-d");
  if (!g) return;
  var d = g.closest(".d");
  function set() { d.style.setProperty("--gb", (g.offsetTop + g.offsetHeight) + "px"); }
  set(); window.addEventListener("resize", set); window.addEventListener("load", set);
})();

// My Gear: pedal grid adds/removes columns with the window width; what's below follows
(function () {
  var g = document.querySelector(".d .pedals");
  if (!g) return;
  var d = g.closest(".d"), n = g.children.length;
  function set() {
    var W = g.clientWidth, cols = Math.max(1, Math.round((W - 200) / 248));
    g.style.setProperty("--cols", cols);
    var rows = Math.ceil(n / cols), cell = (W - 200) / cols;
    d.style.setProperty("--gs", Math.max(rows * (cell + 81) - 987, -191) + "px");
  }
  set(); window.addEventListener("resize", set);
})();

// Entrance animations: each group plays once when it scrolls into view
(function () {
  var els = document.querySelectorAll('[style*="animation:motion-"]');
  if (!els.length) return;
  var groups = {};
  els.forEach(function (el) {
    var k = el.style.getPropertyValue("--mo").trim() || Math.random();
    (groups[k] = groups[k] || []).push(el); el._mo = k;
  });
  function play(k) { (groups[k] || []).forEach(function (e) { e.style.animationPlayState = "running"; }); delete groups[k]; }
  if (!("IntersectionObserver" in window)) { Object.keys(groups).forEach(play); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.target.offsetParent !== null) { io.unobserve(en.target); if (groups[en.target._mo]) play(en.target._mo); }
    });
  }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
  els.forEach(function (el) { io.observe(el); });
})();
