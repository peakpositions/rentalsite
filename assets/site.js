/* Rent Exhibits USA — redesigned home page behaviour (vanilla JS, no dependencies).
   Navbar (solid once scrolled, tucks away on scroll-down), desktop menu panels, mobile drawer,
   "What We Do" accordion, click-to-play video, portfolio "Load More" + lightbox, scroll reveal.
   Every piece of content is present in the HTML without JavaScript; this file only adds interaction. */
(function () {
  "use strict";
  var root = document.querySelector(".rx-home");
  if (!root) return;
  var $ = function (sel, ctx) { return (ctx || root).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || root).querySelectorAll(sel)); };

  /* ---------------- navbar: scrolled / hidden ---------------- */
  var nav = $("[data-nav]");
  var openPanel = null;
  var lastY = window.scrollY || 0;
  function onScroll() {
    var y = window.scrollY || 0;
    nav.setAttribute("data-scrolled", y > 24 ? "true" : "false");
    nav.setAttribute("data-hidden", y > 160 && y > lastY && openPanel === null ? "true" : "false");
    lastY = y;
  }
  if (nav) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- desktop panels (Booth Rentals mega, Service Areas, search) ---------------- */
  var panels = $$("[data-menu-panel]");
  var timer = null;
  function setOpen(key) {
    openPanel = key;
    panels.forEach(function (p) {
      var on = p.getAttribute("data-menu-panel") === key;
      p.setAttribute("data-open", on ? "true" : "false");
      p.setAttribute("aria-hidden", on ? "false" : "true");
    });
    $$("[data-menu-toggle]").forEach(function (b) {
      var on = b.getAttribute("data-menu-toggle") === key;
      b.setAttribute("aria-expanded", on ? "true" : "false");
      var link = b.parentNode && b.parentNode.querySelector(".nav-link");
      if (link) { if (on) link.setAttribute("data-active", "true"); else link.removeAttribute("data-active"); }
    });
    if (key === "search") {
      var input = $('[data-menu-panel="search"] input');
      if (input) setTimeout(function () { input.focus(); }, 60);
    }
  }
  function schedule(key, delay) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { setOpen(key); }, delay);
  }
  $$("[data-menu-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-menu-toggle");
      setOpen(openPanel === key ? null : key);
    });
  });
  // Hover intent on the nav items that own a panel (120 ms in, 260 ms out — as in the preview).
  $$("[data-nav-item]").forEach(function (item) {
    var key = item.getAttribute("data-nav-item");
    if (!panels.some(function (p) { return p.getAttribute("data-menu-panel") === key; })) return;
    item.addEventListener("mouseenter", function () { schedule(key, 120); });
    item.addEventListener("mouseleave", function () { schedule(null, 260); });
  });
  panels.forEach(function (p) {
    var key = p.getAttribute("data-menu-panel");
    if (key === "search") return;
    p.addEventListener("mouseenter", function () { schedule(key, 0); });
    p.addEventListener("mouseleave", function () { schedule(null, 260); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openPanel !== null) setOpen(null); });
  document.addEventListener("pointerdown", function (e) { if (nav && !nav.contains(e.target)) setOpen(null); });
  if (nav) nav.addEventListener("focusout", function (e) { if (!nav.contains(e.relatedTarget)) setOpen(null); });

  // Booth Rentals: preview photo follows the hovered / focused link.
  var previews = $$(".mega-preview .pv");
  function showPreview(i) {
    previews.forEach(function (im) { im.classList.toggle("is-on", im.getAttribute("data-tile") === String(i)); });
  }
  $$("[data-preview]").forEach(function (a) {
    var i = a.getAttribute("data-preview");
    a.addEventListener("mouseenter", function () { showPreview(i); });
    a.addEventListener("focus", function () { showPreview(i); });
  });

  /* ---------------- mobile drawer ---------------- */
  var drawer = $("[data-drawer]");
  var drawerPanel = drawer && $(".rx-drawer-panel", drawer);
  var lastFocus = null;
  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.setAttribute("data-open", "true"); });
    document.body.classList.add("rx-lock");
    $$("[data-drawer-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    if (drawerPanel) drawerPanel.focus();
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.setAttribute("data-open", "false");
    document.body.classList.remove("rx-lock");
    $$("[data-drawer-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    setTimeout(function () { drawer.hidden = true; }, 330);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$("[data-drawer-open]").forEach(function (b) { b.addEventListener("click", openDrawer); });
  $$("[data-drawer-close]").forEach(function (b) { b.addEventListener("click", closeDrawer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  $$("[data-disclosure]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-expanded") === "true";
      // One group open at a time, as in the preview.
      $$("[data-disclosure]").forEach(function (o) {
        o.setAttribute("aria-expanded", "false");
        var p = document.getElementById(o.getAttribute("aria-controls"));
        if (p) p.hidden = true;
      });
      if (!on) {
        b.setAttribute("aria-expanded", "true");
        var panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) panel.hidden = false;
      }
    });
  });

  /* ---------------- accordion (What We Do) ---------------- */
  $$("[data-acc-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-expanded") === "true";
      var body = document.getElementById(b.getAttribute("aria-controls"));
      b.setAttribute("aria-expanded", on ? "false" : "true");
      b.setAttribute("aria-label", (on ? "Expand " : "Collapse ") + b.getAttribute("data-title"));
      if (body) body.hidden = on;
    });
  });

  /* ---------------- video: poster → iframe on click ---------------- */
  $$("[data-video-play]").forEach(function (b) {
    b.addEventListener("click", function () {
      var card = b.closest("[data-video]");
      if (!card) return;
      var id = card.getAttribute("data-video");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
      f.title = card.getAttribute("data-video-title") || "";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.setAttribute("allowfullscreen", "");
      card.innerHTML = "";
      card.appendChild(f);
    });
  });

  /* ---------------- portfolio: Load More + lightbox ---------------- */
  var grid = $("[data-portfolio]");
  if (grid) {
    var items = $$("li", grid);
    var step = parseInt(grid.getAttribute("data-step"), 10) || 15;
    var shown = items.filter(function (li) { return !li.hidden; }).length;
    var moreBtn = $("[data-load-more]");
    var moreWrap = $("[data-load-more-wrap]");
    function syncMore() { if (moreWrap) moreWrap.hidden = shown >= items.length; }
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        var next = Math.min(items.length, shown + step);
        for (var i = shown; i < next; i++) items[i].hidden = false;
        shown = next;
        syncMore();
      });
    }
    syncMore();

    var dlg = $("[data-lightbox]");
    var buttons = $$(".pf-item", grid);
    var active = null;
    function render() {
      var b = buttons[active];
      var im = $("[data-lb-img]", dlg);
      im.src = b.getAttribute("data-full");
      im.alt = b.getAttribute("data-alt");
      $("[data-lb-title]", dlg).textContent = b.getAttribute("data-alt");
      $("[data-lb-count]", dlg).textContent = active + 1 + " / " + buttons.length;
    }
    function openLb(i) {
      if (!dlg) return;
      active = i;
      render();
      if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
      document.body.classList.add("rx-lock");
    }
    function closeLb() {
      if (!dlg) return;
      if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
      document.body.classList.remove("rx-lock");
      var im = $("[data-lb-img]", dlg);
      im.removeAttribute("src");
      if (active !== null && buttons[active]) buttons[active].focus();
      active = null;
    }
    function stepLb(d) { if (active === null) return; active = (active + d + buttons.length) % buttons.length; render(); }
    buttons.forEach(function (b, i) { b.addEventListener("click", function () { openLb(i); }); });
    if (dlg) {
      $("[data-lb-prev]", dlg).addEventListener("click", function () { stepLb(-1); });
      $("[data-lb-next]", dlg).addEventListener("click", function () { stepLb(1); });
      $("[data-lb-close]", dlg).addEventListener("click", closeLb);
      dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeLb(); });
      dlg.addEventListener("close", function () { document.body.classList.remove("rx-lock"); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) closeLb(); });
      document.addEventListener("keydown", function (e) {
        if (active === null) return;
        if (e.key === "ArrowRight") stepLb(1);
        if (e.key === "ArrowLeft") stepLb(-1);
      });
    }
  }

  /* ---------------- scroll reveal (progressive; content is visible without it) ---------------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    var pending = $$("[data-reveal]");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) show(en.target); });
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    var show = function (el) {
      el.classList.add("in");
      pending = pending.filter(function (p) { return p !== el; });
      io.unobserve(el);
    };
    var ticking = false;
    var sweep = function () {
      ticking = false;
      var line = window.innerHeight * 0.96;
      pending.slice().forEach(function (el) { if (el.getBoundingClientRect().top < line) show(el); });
    };
    var onReveal = function () { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } };
    pending.forEach(function (el) { io.observe(el); });
    sweep();
    window.addEventListener("scroll", onReveal, { passive: true });
    window.addEventListener("resize", onReveal);
  }
})();


/* Inner-page interactions — appended to home.js to form site.js. Plain ES5, no dependencies.
   Covers: product thumbnail switcher, LED slider, a shared lightbox for every .pf-item (galleries, product
   image, LED slides) and "Load More" for long galleries. The home-page script already handles the navbar,
   mega menus, drawer, click-to-play video and the home portfolio grid ([data-portfolio]). */
(function () {
  var root = document.querySelector(".rx-home.rx-inner");
  if (!root) return;
  var $ = function (sel, ctx) { return (ctx || root).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || root).querySelectorAll(sel)); };

  /* ---------------- product: thumbnails swap the main image ---------------- */
  $$("[data-prod]").forEach(function (prod) {
    var main = $("[data-prod-main]", prod);
    var mainImg = main && main.querySelector("img");
    var thumbs = $$("[data-prod-thumb]", prod);
    thumbs.forEach(function (t) {
      var pick = function () {
        if (!mainImg) return;
        var im = t.querySelector("img");
        mainImg.src = im.currentSrc || im.src;
        mainImg.alt = im.alt;
        main.setAttribute("data-full", t.getAttribute("data-full"));
        main.setAttribute("data-alt", t.getAttribute("data-alt"));
        thumbs.forEach(function (o) { o.setAttribute("aria-selected", o === t ? "true" : "false"); });
      };
      t.addEventListener("click", pick);
      t.addEventListener("focus", pick);
    });
  });

  /* ---------------- LED slider ---------------- */
  $$("[data-led]").forEach(function (led) {
    var slides = $$("[data-led-slide]", led);
    var thumbs = $$("[data-led-thumb]", led);
    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        slides.forEach(function (s, j) { s.hidden = j !== i; });
        thumbs.forEach(function (o, j) { o.setAttribute("aria-selected", j === i ? "true" : "false"); });
      });
    });
  });

  /* ---------------- galleries: Load More ---------------- */
  $$("[data-gallery][data-step]").forEach(function (gal) {
    var items = $$("li", gal);
    var step = parseInt(gal.getAttribute("data-step"), 10) || 15;
    var shown = items.filter(function (li) { return !li.hidden; }).length;
    var moreBtn = $("[data-load-more]", gal);
    var moreWrap = $("[data-load-more-wrap]", gal);
    function sync() { if (moreWrap) moreWrap.hidden = shown >= items.length; }
    if (moreBtn) moreBtn.addEventListener("click", function () {
      var next = Math.min(items.length, shown + step);
      for (var i = shown; i < next; i++) items[i].hidden = false;
      shown = next;
      sync();
    });
    sync();
  });

  /* ---------------- shared lightbox for every .pf-item on the page ---------------- */
  var dlg = $("[data-lightbox]");
  var buttons = $$(".pf-item[data-full]").filter(function (b) { return !b.closest("[data-portfolio]"); });
  if (!dlg || !buttons.length) return;
  var active = null;
  function visibleButtons() { return buttons.filter(function (b) { return !b.hidden && !(b.closest("li") && b.closest("li").hidden); }); }
  function render(list) {
    var b = list[active];
    var im = $("[data-lb-img]", dlg);
    im.src = b.getAttribute("data-full");
    im.alt = b.getAttribute("data-alt") || "";
    $("[data-lb-title]", dlg).textContent = b.getAttribute("data-alt") || "";
    $("[data-lb-count]", dlg).textContent = active + 1 + " / " + list.length;
  }
  var current = [];
  function openLb(b) {
    current = buttons.filter(function (x) { return x.closest("[data-led]") ? x.closest("[data-led]") === b.closest("[data-led]") : true; });
    if (b.closest("[data-led]")) current = $$("[data-led-slide]", b.closest("[data-led]"));
    else if (b.closest("[data-prod]")) current = [b];
    else current = visibleButtons().filter(function (x) { return !x.closest("[data-led]") && !x.closest("[data-prod]"); });
    active = current.indexOf(b);
    if (active < 0) { current = [b]; active = 0; }
    render(current);
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    document.body.classList.add("rx-lock");
  }
  function closeLb() {
    if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
    document.body.classList.remove("rx-lock");
    var im = $("[data-lb-img]", dlg);
    im.removeAttribute("src");
    if (active !== null && current[active]) current[active].focus();
    active = null;
  }
  function stepLb(d) { if (active === null || current.length < 2) return; active = (active + d + current.length) % current.length; render(current); }
  buttons.forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openLb(b); }); });
  $("[data-lb-prev]", dlg).addEventListener("click", function () { stepLb(-1); });
  $("[data-lb-next]", dlg).addEventListener("click", function () { stepLb(1); });
  $("[data-lb-close]", dlg).addEventListener("click", closeLb);
  dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeLb(); });
  dlg.addEventListener("close", function () { document.body.classList.remove("rx-lock"); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (active === null) return;
    if (e.key === "ArrowRight") stepLb(1);
    if (e.key === "ArrowLeft") stepLb(-1);
  });
})();
