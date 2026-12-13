/*
  links-ring
  Shared footer ring for misoverstood's personal sites.
  https://github.com/misoverstood/links-ring

  Add a site: append it to SITES. Every footer updates within about 10 minutes.
  Change format: set MODE to "list" (all sites inline) or "ring" (prev / random / next).

  Mount point: any element with a data-links-ring attribute. It is filled at load,
  and any that appear later (app-style sites that re-render their footer) are
  filled as they appear. Filled elements get data-links-ring-filled.

  Current site: its link gets aria-current="page" on the site's home page and
  aria-current="true" on any other page. Sites style it with a[aria-current].

  Separators render as: space, <span class="sep" aria-hidden="true">(middle dot)</span>, space.
  Sites can style .sep if they want; sites that don't see a plain middle dot.
*/
(function () {
  "use strict";

  // Load once, even if a page includes the script tag twice.
  if (window.__linksRing) return;
  window.__linksRing = true;

  var MODE = "list";

  // Fixed order. New sites go at the end.
  var SITES = [
    "muhummud.org",
    "thatstheworst.com",
    "flemingdon.org",
    "naseema.net",
    "iseentit.com",
    "kholvad.org"
  ];

  // Ring mode needs at least two distinct sites; otherwise fall back to the list.
  function validMode() {
    var seen = {};
    for (var i = 0; i < SITES.length; i++) {
      if (seen[SITES[i]]) {
        if (window.console) console.warn("links-ring: duplicate site in SITES: " + SITES[i]);
        return "list";
      }
      seen[SITES[i]] = true;
    }
    return MODE === "ring" && SITES.length >= 2 ? "ring" : "list";
  }

  function hereIndex() {
    var host = (location.hostname || "").toLowerCase().replace(/^www\./, "");
    return SITES.indexOf(host);
  }

  function currentValue() {
    var path = location.pathname || "/";
    return path === "/" || path === "/index.html" ? "page" : "true";
  }

  function makeLink(domain, label, isCurrent, ariaLabel) {
    var a = document.createElement("a");
    a.href = "https://" + domain + "/";
    a.textContent = label;
    if (ariaLabel) a.setAttribute("aria-label", ariaLabel);
    if (label !== domain) a.title = domain;
    if (isCurrent) a.setAttribute("aria-current", CURRENT);
    return a;
  }

  function addSep(nav) {
    var s = document.createElement("span");
    s.className = "sep";
    s.setAttribute("aria-hidden", "true");
    s.textContent = "\u00B7";
    nav.appendChild(document.createTextNode(" "));
    nav.appendChild(s);
    nav.appendChild(document.createTextNode(" "));
  }

  function renderList(nav, here) {
    SITES.forEach(function (domain, i) {
      if (i > 0) addSep(nav);
      nav.appendChild(makeLink(domain, domain, i === here));
    });
  }

  function renderRing(nav, here) {
    var n = SITES.length;
    var prev = here === -1 ? n - 1 : (here - 1 + n) % n;
    var next = (here + 1) % n;
    var others = SITES.filter(function (_, i) { return i !== here; });
    var rand = others[Math.floor(Math.random() * others.length)];
    nav.appendChild(makeLink(SITES[prev], "\u2190 prev", false, "Previous site: " + SITES[prev]));
    addSep(nav);
    nav.appendChild(makeLink(rand, "random", false, "Random site: " + rand));
    addSep(nav);
    nav.appendChild(makeLink(SITES[next], "next \u2192", false, "Next site: " + SITES[next]));
  }

  var HERE = -1, CURRENT = "page", RENDER_MODE = "list";

  function fillAll() {
    var navs = document.querySelectorAll("[data-links-ring]:not([data-links-ring-filled])");
    for (var i = 0; i < navs.length; i++) {
      var nav = navs[i];
      nav.textContent = "";
      if (RENDER_MODE === "ring") renderRing(nav, HERE);
      else renderList(nav, HERE);
      nav.setAttribute("data-links-ring-filled", "");
    }
  }

  // Only rescan when an added element is, or contains, an unfilled mount point.
  function hasNewMount(mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var added = mutations[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var node = added[j];
        if (node.nodeType !== 1) continue;
        if (node.hasAttribute("data-links-ring") && !node.hasAttribute("data-links-ring-filled")) return true;
        if (node.querySelector && node.querySelector("[data-links-ring]:not([data-links-ring-filled])")) return true;
      }
    }
    return false;
  }

  function init() {
    HERE = hereIndex();
    CURRENT = currentValue();
    RENDER_MODE = validMode();
    fillAll();
    if (window.MutationObserver) {
      new MutationObserver(function (mutations) {
        if (hasNewMount(mutations)) fillAll();
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
