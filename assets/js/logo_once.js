(() => {
    const root = document.documentElement;
    const logo = document.querySelector(".home_page .main_logo img");
    if (!logo) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const original = logo.getAttribute("src");
    const animated = new URL("../img/observer_once.webp", document.currentScript.src).href;
    const key = "observer_logo_once";
    logo.style.animation = "none";

    try {
        if (
            reduced.matches ||
            sessionStorage.getItem(key) ||
            sessionStorage.getItem("observer_intro")
        )
            return;
    } catch {
        return;
    }

    const observer = new MutationObserver(start);
    let timer;

    function restore() {
        observer.disconnect();
        clearTimeout(timer);
        logo.removeEventListener("error", restore);
        logo.removeEventListener("load", loaded);
        if (logo.getAttribute("src") !== original) logo.setAttribute("src", original);
        reduced.removeEventListener("change", restore);
        window.removeEventListener("pagehide", restore);
    }

    function loaded() {
        if (logo.currentSrc !== animated) return;
        try {
            sessionStorage.setItem(key, "1");
        } catch {}
        timer = setTimeout(restore, 3000);
    }

    function start() {
        if (root.classList.contains("home-loading")) return;
        observer.disconnect();
        logo.addEventListener("error", restore);
        logo.addEventListener("load", loaded);
        logo.src = animated;
    }

    reduced.addEventListener("change", restore);
    window.addEventListener("pagehide", restore);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    start();
})();
