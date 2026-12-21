const header = document.querySelector("#header");
const darkSections = document.querySelectorAll('[data-header="dark"]');

function updateHeader() {
    if (!header) return;

    const headerCenter = header.offsetHeight / 2;

    const isDark = Array.from(darkSections).some((section) => {
        const rect = section.getBoundingClientRect();

        return rect.top <= headerCenter && rect.bottom > headerCenter;
    });

    header.classList.toggle("is-dark", isDark);
}

window.addEventListener("scroll", updateHeader, {
    passive: true,
});

window.addEventListener("resize", updateHeader);
window.addEventListener("load", updateHeader);

updateHeader();

document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    let lenis = null;

    const isHome = document.body.classList.contains("home_page");
    const isContact = document.body.classList.contains("contact_page");

    if (typeof Lenis !== "undefined" && !isHome && !isContact) {
        lenis = new Lenis({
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
                node instanceof Element &&
                Boolean(node.closest("#video_modal, .detail_nav, #mobile_menu")),
        });
    }

    const headerInner = document.querySelector("#header .header_inner");
    const desktopGnb = document.querySelector("#header .gnb");
    const originalLogo = document.querySelector(".header_logo_layer .logo");

    if (!headerInner || !desktopGnb || !originalLogo) {
        return;
    }

    if (document.querySelector("#mobile_menu")) {
        return;
    }

    if (
        typeof HTMLDialogElement === "undefined" ||
        typeof HTMLDialogElement.prototype.showModal !== "function"
    ) {
        return;
    }

    const mobileMedia = window.matchMedia("(max-width: 1024px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const MENU_OPEN_DELAY = 260;

    let menuTimer = null;

    const menuToggle = headerInner.querySelector(".menu_toggle");

    if (!menuToggle) return;

    const mobileMenu = document.createElement("dialog");

    mobileMenu.id = "mobile_menu";

    mobileMenu.setAttribute("aria-label", "모바일 메뉴");
    mobileMenu.setAttribute("data-lenis-prevent", "");

    mobileMenu.innerHTML = `
        <div class="mobile_menu_inner">
            <div class="mobile_menu_header">
                <button
                    type="button"
                    class="mobile_menu_close"
                    aria-label="메뉴 닫기"
                    autofocus
                >
                    <span class="menu_line" aria-hidden="true"></span>
                    <span class="menu_line" aria-hidden="true"></span>
                </button>
            </div>

            <nav
                class="mobile_gnb"
                aria-label="모바일 주 메뉴"
            ></nav>

            <div class="mobile_menu_footer">
                <p>GRAPHIC &amp; DIGITAL DESIGN PORTFOLIO</p>
                <p>© 2026 KIM SUBIN.</p>
            </div>
        </div>
    `;

    document.body.appendChild(mobileMenu);

    const mobileMenuHeader = mobileMenu.querySelector(".mobile_menu_header");
    const mobileLogo = originalLogo.cloneNode(true);

    mobileLogo.className = "mobile_menu_logo";
    mobileLogo.setAttribute("aria-label", "HOME");

    mobileMenuHeader.prepend(mobileLogo);

    const mobileGnb = mobileMenu.querySelector(".mobile_gnb");
    const desktopLinks = desktopGnb.querySelectorAll("a[href]");

    const menuItems = [
        {
            name: "HOME",
            href: originalLogo.getAttribute("href"),
            active: isHome,
            current: isHome ? "page" : null,
        },
    ];

    desktopLinks.forEach((link) => {
        menuItems.push({
            name: link.textContent.trim(),
            href: link.getAttribute("href"),

            active:
                link.classList.contains("active") || link.getAttribute("aria-current") === "page",

            current: link.getAttribute("aria-current"),
        });
    });

    const projectGroups = [
        {
            name: "DESIGN",
            items: [
                { name: "rom&nd", file: "romand.html" },
                { name: "lilybyred", file: "lilybyred.html" },
            ],
        },
        {
            name: "VIDEO",
            items: [
                { name: "TICK TOCK", file: "ticktock.html" },
                { name: "Cell Fusion C", file: "cellFusionC.html" },
                { name: "HYBE GLOBAL AUDITION", file: "hybeAudition.html" },
            ],
        },
        {
            name: "WEB",
            items: [{ name: "BIGHIT MUSIC", file: "bighitWeb.html" }],
        },
    ];

    const projectsKey = "observer_mobile_projects_expanded";

    let projectsExpanded = false;
    let projectsToggle = null;
    let projectsSubmenu = null;

    function restoreProjects() {
        try {
            projectsExpanded = sessionStorage.getItem(projectsKey) === "1";
        } catch {}

        setProjectsExpanded(projectsExpanded);
    }

    function setProjectsExpanded(expanded) {
        if (!projectsToggle || !projectsSubmenu) return;

        if (!expanded && projectsSubmenu.contains(document.activeElement)) {
            projectsToggle.focus({
                preventScroll: true,
            });
        }

        projectsToggle.setAttribute("aria-expanded", String(expanded));

        projectsToggle.setAttribute(
            "aria-label",
            expanded ? "프로젝트 하위 메뉴 접기" : "프로젝트 하위 메뉴 펼치기",
        );

        projectsSubmenu.classList.toggle("is-expanded", expanded);

        projectsSubmenu.inert = !expanded;

        projectsSubmenu.setAttribute("aria-hidden", String(!expanded));
    }

    menuItems.forEach((item) => {
        const menuItem = document.createElement("div");

        menuItem.className = "mobile_menu_item";

        const row = document.createElement("div");

        row.className = "mobile_menu_row";

        const link = document.createElement("a");

        link.className = "mobile_menu_link";
        link.href = item.href;

        const name = document.createElement("span");

        name.className = "mobile_menu_name";
        name.textContent = item.name;

        link.appendChild(name);

        const isProjects = item.name.toUpperCase() === "PROJECTS";

        if (item.active) {
            link.classList.add("active");
        }

        if (item.current) {
            link.setAttribute("aria-current", item.current);
        }

        row.appendChild(link);
        menuItem.appendChild(row);

        if (isProjects) {
            projectsToggle = document.createElement("button");

            projectsToggle.type = "button";
            projectsToggle.className = "mobile_projects_toggle";

            projectsToggle.setAttribute("aria-controls", "mobile_projects_submenu");

            row.appendChild(projectsToggle);

            projectsSubmenu = document.createElement("div");

            projectsSubmenu.id = "mobile_projects_submenu";
            projectsSubmenu.className = "mobile_projects_submenu";

            const inner = document.createElement("div");

            inner.className = "mobile_submenu_inner";

            const content = document.createElement("div");

            content.className = "mobile_submenu_content";

            const projectsUrl = new URL(item.href, document.baseURI);
            const currentUrl = new URL(window.location.href);

            projectGroups.forEach((group) => {
                const section = document.createElement("div");

                section.className = "mobile_submenu_group";

                const title = document.createElement("p");

                title.className = "mobile_submenu_title";
                title.textContent = group.name;

                section.appendChild(title);

                group.items.forEach((project) => {
                    const projectLink = document.createElement("a");

                    projectLink.className = "mobile_submenu_link";
                    projectLink.href = new URL(project.file, projectsUrl).href;
                    projectLink.textContent = project.name;

                    const projectUrl = new URL(projectLink.href);

                    if (
                        projectUrl.origin === currentUrl.origin &&
                        projectUrl.pathname === currentUrl.pathname
                    ) {
                        projectLink.classList.add("active");

                        projectLink.setAttribute("aria-current", "page");

                        link.classList.add("active");

                        link.removeAttribute("aria-current");
                    }

                    section.appendChild(projectLink);
                });

                content.appendChild(section);
            });

            inner.appendChild(content);
            projectsSubmenu.appendChild(inner);
            menuItem.appendChild(projectsSubmenu);

            restoreProjects();

            projectsToggle.addEventListener("click", () => {
                projectsExpanded = !projectsExpanded;

                setProjectsExpanded(projectsExpanded);

                try {
                    sessionStorage.setItem(projectsKey, projectsExpanded ? "1" : "0");
                } catch {}
            });
        }

        mobileGnb.appendChild(menuItem);
    });

    const closeButton = mobileMenu.querySelector(".mobile_menu_close");

    function resetLenis() {
        if (lenis && typeof lenis.reset === "function") {
            lenis.reset();
        }
    }

    function cancelMenuTimer() {
        if (menuTimer !== null) {
            window.clearTimeout(menuTimer);

            menuTimer = null;
        }
    }

    function showMenu() {
        menuTimer = null;

        if (!mobileMedia.matches || mobileMenu.open) {
            menuToggle.classList.remove("is-opening");

            return;
        }

        resetLenis();

        restoreProjects();

        mobileMenu.showModal();

        root.classList.add("mobile_menu_open");

        menuToggle.setAttribute("aria-expanded", "true");

        mobileMenu.scrollTop = 0;

        closeButton.focus({
            preventScroll: true,
        });
    }

    function openMenu() {
        if (!mobileMedia.matches || mobileMenu.open) {
            return;
        }

        if (menuTimer !== null) {
            cancelMenuTimer();

            menuToggle.classList.remove("is-opening");

            return;
        }

        menuToggle.classList.add("is-opening");

        if (reducedMotion.matches) {
            showMenu();

            return;
        }

        menuTimer = window.setTimeout(showMenu, MENU_OPEN_DELAY);
    }

    function resetMenuState() {
        const wasOpen = root.classList.contains("mobile_menu_open");

        cancelMenuTimer();

        root.classList.remove("mobile_menu_open");

        menuToggle.classList.remove("is-opening");

        menuToggle.setAttribute("aria-expanded", "false");

        if (wasOpen) {
            resetLenis();
        }

        updateHeader();
    }

    function closeMenu(restoreFocus = true) {
        cancelMenuTimer();

        if (mobileMenu.open) {
            mobileMenu.close();
        }

        resetMenuState();

        if (restoreFocus && mobileMedia.matches) {
            menuToggle.focus({
                preventScroll: true,
            });
        }
    }

    menuToggle.addEventListener("click", openMenu);

    closeButton.addEventListener("click", () => {
        closeMenu();
    });

    mobileMenu.addEventListener("cancel", (event) => {
        event.preventDefault();

        closeMenu();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuTimer !== null) {
            closeMenu();
        }
    });

    mobileMenu.addEventListener("close", () => {
        if (!mobileMenu.open && root.classList.contains("mobile_menu_open")) {
            resetMenuState();
        }
    });

    mobileMedia.addEventListener("change", (event) => {
        if (!event.matches && (mobileMenu.open || menuTimer !== null)) {
            closeMenu(false);
        }
    });

    reducedMotion.addEventListener("change", (event) => {
        if (event.matches && menuTimer !== null) {
            cancelMenuTimer();

            showMenu();
        }
    });

    window.addEventListener("pagehide", () => {
        cancelMenuTimer();
    });

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            closeMenu(false);
            restoreProjects();
        }
    });

    root.classList.add("has_mobile_menu");
});
