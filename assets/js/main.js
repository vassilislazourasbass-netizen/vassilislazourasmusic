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
