(function () {
  function setLanguage(mode) {
    document.documentElement.dataset.lang = mode;
    document.documentElement.lang = mode === "en" ? "en" : "zh-CN";

    document.querySelectorAll("[data-lang-filter]").forEach(function (button) {
      var isActive = button.dataset.langFilter === mode;
      button.setAttribute("aria-pressed", String(isActive));
    });

    try {
      window.localStorage.setItem("homepage-language", mode);
    } catch (error) {
      // Local storage may be disabled in some browsers; the page still works without it.
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var savedLanguage = "zh";

    try {
      savedLanguage = window.localStorage.getItem("homepage-language") === "en" ? "en" : "zh";
    } catch (error) {
      // Keep the default when local storage is unavailable.
    }

    document.querySelectorAll("[data-lang-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        setLanguage(button.dataset.langFilter);
      });
    });

    setLanguage(savedLanguage);
    document.querySelector(".language-switch").hidden = false;
  });
})();
