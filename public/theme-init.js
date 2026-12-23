(function () {
  try {
    var stored = localStorage.getItem("alqaed-theme");
    var theme = stored === "dark" ? "dark" : "light";
    var root = document.documentElement;
    root.classList.remove("theme-light", "theme-dark", "theme-gold", "theme-emerald", "theme-sapphire", "theme-ruby");
    root.classList.add(theme === "dark" ? "theme-dark" : "theme-light");
  } catch (e) {
    document.documentElement.classList.add("theme-light");
  }
})();
