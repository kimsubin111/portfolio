const header = document.querySelector("#header");
const darkSections = document.querySelectorAll('[data-header="dark"]');

function updateHeader() {
    const headerCenter = header.offsetHeight / 2;

    const isDark = Array.from(darkSections).some((section) => {
        const rect = section.getBoundingClientRect();

        return rect.top <= headerCenter && rect.bottom > headerCenter;
    });

    header.classList.toggle("is-dark", isDark);
}

window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader);
window.addEventListener("load", updateHeader);

updateHeader();

/* ========================================
   COMMON - LENIS SMOOTH SCROLL
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (typeof Lenis === "undefined") return;

    /* HOME, CONTACT 제외 */

    if (
        document.body.classList.contains("home_page") ||
        document.body.classList.contains("contact_page")
    ) {
        return;
    }

    const lenis = new Lenis({
        autoRaf: true,
        autoResize: true,

        lerp: 0.08,

        smoothWheel: true,
        wheelMultiplier: 1,

        syncTouch: false,
        infinite: false,

        anchors: true,
        autoToggle: true,
        respectReducedMotion: true,
        stopInertiaOnNavigate: true,

        prevent: (node) =>
            node instanceof Element && Boolean(node.closest("#video_modal, .detail_nav")),
    });
});
