/* ========================================
   COMMON - 헤더 색상 상태 감지
======================================== */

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

/* ========================================
   COMMON - 초기화
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    let lenis = null;

    /* ========================================
       COMMON - LENIS SMOOTH SCROLL
    ======================================== */

    const isHome = document.body.classList.contains("home_page");
    const isContact = document.body.classList.contains("contact_page");

    /* HOME, CONTACT 제외 */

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

    /* ========================================
       COMMON - 모바일 메뉴 기본 설정
    ======================================== */

    const headerInner = document.querySelector("#header .header_inner");
    const desktopGnb = document.querySelector("#header .gnb");
    const originalLogo = document.querySelector(".header_logo_layer .logo");

    if (!headerInner || !desktopGnb || !originalLogo) {
        return;
    }

    /* 중복 생성 방지 */

    if (document.querySelector("#mobile_menu")) {
        return;
    }

    /* dialog 지원 여부 확인 */

    if (
        typeof HTMLDialogElement === "undefined" ||
        typeof HTMLDialogElement.prototype.showModal !== "function"
    ) {
        return;
    }

    /* 반응형 및 움직임 감소 설정 */

    const mobileMedia = window.matchMedia("(max-width: 1024px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* 햄버거 X 전환 이후 메뉴 등장 시간 */

    const MENU_OPEN_DELAY = 260;

    let menuTimer = null;

    /* ========================================
       COMMON - 햄버거 버튼 연결
    ======================================== */

    const menuToggle = headerInner.querySelector(".menu_toggle");

    if (!menuToggle) return;

    /* ========================================
       COMMON - 모바일 메뉴 자동 생성
    ======================================== */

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

    /* ========================================
       COMMON - 모바일 메뉴 내부 로고
    ======================================== */

    const mobileMenuHeader = mobileMenu.querySelector(".mobile_menu_header");
    const mobileLogo = originalLogo.cloneNode(true);

    mobileLogo.className = "mobile_menu_logo";

    mobileLogo.setAttribute("aria-label", "HOME");

    mobileMenuHeader.prepend(mobileLogo);

    /* ========================================
       COMMON - 모바일 메뉴 링크 생성
    ======================================== */

    const mobileGnb = mobileMenu.querySelector(".mobile_gnb");
    const desktopLinks = desktopGnb.querySelectorAll("a[href]");

    /* HOME 링크 및 현재 페이지 활성화 */

    const menuItems = [
        {
            name: "HOME",

            href: originalLogo.getAttribute("href"),

            active: isHome,
            current: isHome ? "page" : null,
        },
    ];

    /* 기존 GNB 링크 및 활성화 상태 가져오기 */

    desktopLinks.forEach((link) => {
        menuItems.push({
            name: link.textContent.trim(),

            href: link.getAttribute("href"),

            active:
                link.classList.contains("active") || link.getAttribute("aria-current") === "page",

            current: link.getAttribute("aria-current"),
        });
    });

    /* ========================================
       COMMON - 프로젝트 하위 메뉴
    ======================================== */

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

    let projectsToggle = null;
    let projectsSubmenu = null;

    /* ========================================
       COMMON - 프로젝트 하위 메뉴 상태
    ======================================== */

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

    /* ========================================
       COMMON - 주 메뉴 및 하위 메뉴 생성
    ======================================== */

    menuItems.forEach((item) => {
        const menuItem = document.createElement("div");

        menuItem.className = "mobile_menu_item";

        const row = document.createElement("div");

        row.className = "mobile_menu_row";

        const link = document.createElement("a");

        link.className = "mobile_menu_link";
        link.href = item.href;

        /* 메뉴 이름 */

        const name = document.createElement("span");

        name.className = "mobile_menu_name";
        name.textContent = item.name;

        link.appendChild(name);

        const isProjects = item.name.toUpperCase() === "PROJECTS";

        /* 현재 페이지 활성화 */

        if (item.active) {
            link.classList.add("active");
        }

        if (item.current) {
            link.setAttribute("aria-current", item.current);
        }

        row.appendChild(link);
        menuItem.appendChild(row);

        /* ========================================
           PROJECTS 전용 아코디언
        ======================================== */

        if (isProjects) {
            /* + / - 버튼 */

            projectsToggle = document.createElement("button");

            projectsToggle.type = "button";
            projectsToggle.className = "mobile_projects_toggle";

            projectsToggle.setAttribute("aria-controls", "mobile_projects_submenu");

            row.appendChild(projectsToggle);

            /* 하위 메뉴 영역 */

            projectsSubmenu = document.createElement("div");

            projectsSubmenu.id = "mobile_projects_submenu";
            projectsSubmenu.className = "mobile_projects_submenu";

            const inner = document.createElement("div");

            inner.className = "mobile_submenu_inner";

            const content = document.createElement("div");

            content.className = "mobile_submenu_content";

            /* 상대 경로 자동 처리 */

            const projectsUrl = new URL(item.href, document.baseURI);
            const currentUrl = new URL(window.location.href);

            /* 프로젝트 카테고리 생성 */

            projectGroups.forEach((group) => {
                const section = document.createElement("div");

                section.className = "mobile_submenu_group";

                const title = document.createElement("p");

                title.className = "mobile_submenu_title";
                title.textContent = group.name;

                section.appendChild(title);

                /* 프로젝트 상세 페이지 링크 생성 */

                group.items.forEach((project) => {
                    const projectLink = document.createElement("a");

                    projectLink.className = "mobile_submenu_link";

                    projectLink.href = new URL(project.file, projectsUrl).href;

                    projectLink.textContent = project.name;

                    const projectUrl = new URL(projectLink.href);

                    /* 현재 프로젝트 활성화 */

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

            /* 최초에는 접힌 상태 */

            setProjectsExpanded(false);

            /* + / - 버튼 클릭 이벤트 */

            projectsToggle.addEventListener("click", () => {
                const expanded = projectsToggle.getAttribute("aria-expanded") === "true";

                setProjectsExpanded(!expanded);
            });
        }

        mobileGnb.appendChild(menuItem);
    });

    /* ========================================
       COMMON - 모바일 메뉴 닫기 버튼
    ======================================== */

    const closeButton = mobileMenu.querySelector(".mobile_menu_close");

    /* ========================================
       COMMON - LENIS 관성 초기화
    ======================================== */

    function resetLenis() {
        if (lenis && typeof lenis.reset === "function") {
            lenis.reset();
        }
    }

    /* ========================================
       COMMON - 메뉴 타이머 초기화
    ======================================== */

    function cancelMenuTimer() {
        if (menuTimer !== null) {
            window.clearTimeout(menuTimer);

            menuTimer = null;
        }
    }

    /* ========================================
       COMMON - 풀스크린 메뉴 표시
    ======================================== */

    function showMenu() {
        menuTimer = null;

        /* 화면 전환 및 중복 실행 방지 */

        if (!mobileMedia.matches || mobileMenu.open) {
            menuToggle.classList.remove("is-opening");

            return;
        }

        /* 기존 스크롤 관성 정리 */

        resetLenis();

        /* 풀스크린 메뉴 열기 */

        mobileMenu.showModal();

        /* 배경 스크롤 차단 */

        root.classList.add("mobile_menu_open");

        menuToggle.setAttribute("aria-expanded", "true");

        /* 하위 메뉴와 스크롤 위치 초기화 */

        setProjectsExpanded(false);

        mobileMenu.scrollTop = 0;

        /* 키보드 포커스 이동 */

        closeButton.focus({
            preventScroll: true,
        });
    }

    /* ========================================
       COMMON - 모바일 메뉴 열기
    ======================================== */

    function openMenu() {
        if (!mobileMedia.matches || mobileMenu.open) {
            return;
        }

        /* 애니메이션 도중 다시 클릭하면 취소 */

        if (menuTimer !== null) {
            cancelMenuTimer();

            menuToggle.classList.remove("is-opening");

            return;
        }

        /* STEP 01 - 햄버거를 X자로 전환 */

        menuToggle.classList.add("is-opening");

        /* STEP 02 - 움직임 감소 설정 대응 */

        if (reducedMotion.matches) {
            showMenu();

            return;
        }

        /* STEP 03 - 0.26초 후 풀스크린 메뉴 등장 */

        menuTimer = window.setTimeout(showMenu, MENU_OPEN_DELAY);
    }

    /* ========================================
       COMMON - 메뉴 상태 초기화
    ======================================== */

    function resetMenuState() {
        const wasOpen = root.classList.contains("mobile_menu_open");

        cancelMenuTimer();

        /* 배경 스크롤 복원 */

        root.classList.remove("mobile_menu_open");

        /* X에서 햄버거로 복귀 */

        menuToggle.classList.remove("is-opening");

        menuToggle.setAttribute("aria-expanded", "false");

        /* 메뉴가 열려 있었을 때만 관성 초기화 */

        if (wasOpen) {
            resetLenis();
        }

        updateHeader();
    }

    /* ========================================
       COMMON - 모바일 메뉴 닫기
    ======================================== */

    function closeMenu(restoreFocus = true) {
        cancelMenuTimer();

        if (mobileMenu.open) {
            mobileMenu.close();
        }

        resetMenuState();

        /* 햄버거 버튼으로 포커스 복귀 */

        if (restoreFocus && mobileMedia.matches) {
            menuToggle.focus({
                preventScroll: true,
            });
        }
    }

    /* ========================================
       COMMON - 햄버거 클릭 이벤트
    ======================================== */

    menuToggle.addEventListener("click", openMenu);

    /* ========================================
       COMMON - 닫기 버튼 클릭 이벤트
    ======================================== */

    closeButton.addEventListener("click", () => {
        closeMenu();
    });

    /* ========================================
       COMMON - ESC 키 대응
    ======================================== */

    mobileMenu.addEventListener("cancel", (event) => {
        event.preventDefault();

        closeMenu();
    });

    /* 메뉴 등장 전 ESC 키를 누르는 경우 */

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuTimer !== null) {
            closeMenu();
        }
    });

    /* ========================================
       COMMON - 외부에서 메뉴가 닫힌 경우
    ======================================== */

    mobileMenu.addEventListener("close", () => {
        if (!mobileMenu.open && root.classList.contains("mobile_menu_open")) {
            resetMenuState();
        }
    });

    /* ========================================
       COMMON - 반응형 화면 전환
    ======================================== */

    mobileMedia.addEventListener("change", (event) => {
        /* 데스크톱으로 전환되면 메뉴 닫기 */

        if (!event.matches && (mobileMenu.open || menuTimer !== null)) {
            closeMenu(false);
        }
    });

    /* ========================================
       COMMON - 움직임 감소 설정 변경 대응
    ======================================== */

    reducedMotion.addEventListener("change", (event) => {
        if (event.matches && menuTimer !== null) {
            cancelMenuTimer();

            showMenu();
        }
    });

    /* ========================================
       COMMON - 페이지 이동 및 복원 대응
    ======================================== */

    window.addEventListener("pagehide", () => {
        cancelMenuTimer();
    });

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            closeMenu(false);
        }
    });

    /* ========================================
       COMMON - 모바일 메뉴 초기화 완료
    ======================================== */

    root.classList.add("has_mobile_menu");
});
