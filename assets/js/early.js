// Runs in <head> before the page is drawn: sets the light / dark theme and the language, so the page never flashes
// in the wrong one. site.js does the rest (buttons, texts). Choices are remembered in localStorage.
(function () {
  "use strict";
  var root = document.documentElement;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var q = new URLSearchParams(location.search);

  // theme: ?theme=dark|light in the address, else the visitor's choice, else what their device is set to
  var theme = q.get("theme");
  if (theme === "dark" || theme === "light") { try { localStorage.setItem("hg-theme", theme); } catch (e) { /* private mode */ } }
  else theme = get("hg-theme");
  if (theme !== "dark" && theme !== "light") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  root.setAttribute("data-theme", theme);

  // language: ?lang=en|vi in the address (a link to the English page), else the visitor's choice, else Vietnamese
  var lang = q.get("lang");
  if (lang === "en" || lang === "vi") { try { localStorage.setItem("hg-lang", lang); } catch (e) { /* private mode */ } }
  else lang = get("hg-lang");
  if (lang === "en") {
    // hidden until site.js has put the English texts in (at most 3 s: if the script fails, show Vietnamese)
    root.classList.add("i18n-wait");
    setTimeout(function () { root.classList.remove("i18n-wait"); }, 3000);
  }
  root.setAttribute("data-lang", lang === "en" ? "en" : "vi");
})();
