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
