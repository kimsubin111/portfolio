(() => {
    const section = document.querySelector(".projects");
    const list = document.querySelector(".projects_list");
    const buttons = [...document.querySelectorAll(".filter_list button")];
    const items = [...document.querySelectorAll(".project_item")];
    const title = document.querySelector(".projects_title h1");
    const count = document.querySelector(".project_count");

    if (!section || !list || !title || !count) return;

    const titles = {
        all: "All Projects",
        design: "Design Projects",
        video: "Video Projects",
        web: "Web Projects",
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const desktop = window.matchMedia(
        "(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    /* ========================================
       애니메이션 시간
    ======================================== */

    const OUT = 900;
    const HOLD = 200;
    const IN = 900;

    let current = "all";
    let busy = false;
    let pending = null;

    /* ========================================
       3D 카드 위치 설정
    ======================================== */

    function setStackCards(visible) {
        const total = visible.length;

        const gap = Math.min(42, 128 / Math.max(total - 1, 1));

        list.style.setProperty("--stage-width", `${Math.min(1100, 700 + total * 85)}px`);

        visible.forEach((item, i) => {
            item.style.setProperty("--card-z", total - i);

            item.style.setProperty("--stack-y", `${i * -26}px`);

            item.style.setProperty("--stack-scale", Math.max(0.65, 1 - i * 0.055));

            item.style.setProperty("--spread-x", `${(i - (total - 1) / 2) * gap}%`);
        });
    }

    /* ========================================
       프로젝트 필터 적용
    ======================================== */

    function render(category) {
        const visible = [];

        list.classList.remove("is-expanded");

        /* 필터 버튼 활성화 */

        buttons.forEach((button) => {
            const active = button.dataset.filter === category;

            button.classList.toggle("active", active);

            button.setAttribute("aria-pressed", String(active));
        });

        /* 프로젝트 분류 */

        items.forEach((item) => {
            const show = category === "all" || item.dataset.category === category;

            item.hidden = !show;

            if (show) {
                visible.push(item);
            }
        });

        /* 제목 및 개수 변경 */

        title.textContent = titles[category];

        count.textContent = `(${String(visible.length).padStart(2, "0")})`;

        /* 카드 레이아웃 변경 */

        const stack = category !== "all" && visible.length > 0;

        list.classList.toggle("is-stack", stack);

        list.classList.toggle("is-single", stack && visible.length === 1);

        if (stack) {
            setStackCards(visible);
        }

        current = category;
    }

    /* ========================================
       애니메이션 종료 확인
    ======================================== */

    function waitForCards(name, ms) {
        return new Promise((resolve) => {
            let timer;

            function finish() {
                clearTimeout(timer);

                list.removeEventListener("animationend", onEnd);

                resolve();
            }

            function onEnd(event) {
                if (event.target === list && event.animationName === name) {
                    finish();
                }
            }

            list.addEventListener("animationend", onEnd);

            timer = setTimeout(finish, ms + 80);
        });
    }

    /* ========================================
       필터 전환 애니메이션
    ======================================== */

    async function changeFilter(category) {
        if (!Object.hasOwn(titles, category)) return;

        /* 연속 클릭 처리 */

        if (busy) {
            pending = category;
            return;
        }

        if (category === current) return;

        /* 움직임 감소 설정 */

        if (reduced.matches) {
            render(category);
            return;
        }

        busy = true;

        try {
            /* ====================================
               STEP 01 - 기존 콘텐츠 사라짐

               제목 : 0.25초
               구분선 : 0.5초
               사진 : 0.9초
            ==================================== */

            section.classList.add("is-filter-out");

            await waitForCards("cardsOut", OUT);

            /* ====================================
               STEP 02 - 빈 화면 유지 : 0.2초
            ==================================== */

            await new Promise((resolve) => {
                setTimeout(resolve, HOLD);
            });

            /* ====================================
               STEP 03 - 새 카드 배치

               대각선 이동 및 회전 방지
            ==================================== */

            list.classList.add("is-switching");

            render(category);

            /* 새로운 배치 확정 */

            void list.offsetWidth;

            section.classList.remove("is-filter-out");

            /* ====================================
               STEP 04 - 새로운 콘텐츠 등장

               제목 : 0.7초
               구분선 : 0.9초
               사진 : 0.9초
            ==================================== */

            section.classList.add("is-filter-in");

            void list.offsetWidth;

            await waitForCards("cardsIn", IN);
        } finally {
            section.classList.remove("is-filter-out", "is-filter-in");

            list.classList.remove("is-switching");

            busy = false;

            /* 마지막으로 선택한 필터 실행 */

            if (pending !== null) {
                const next = pending;

                pending = null;

                changeFilter(next);
            }
        }
    }

    /* ========================================
       마우스 / 키보드 입력 구분
       중복 카드 활성화 방지
    ======================================== */

    function hasKeyboardFocus() {
        return (
            !list.classList.contains("is-pointer-mode") &&
            Boolean(list.querySelector(".project_item a:focus-visible"))
        );
    }

    /* 마우스로 클릭하면 마우스 모드 활성화 */

    list.addEventListener("pointerdown", () => {
        list.classList.add("is-pointer-mode");
    });

    /* TAB 키로 이동하면 키보드 모드 활성화 */

    document.addEventListener("keydown", (event) => {
        if (event.key === "Tab") {
            list.classList.remove("is-pointer-mode");
        }
    });

    /* ========================================
       마우스 접근 시 45도 카드 회전
    ======================================== */

    list.addEventListener("pointermove", (event) => {
        if (
            !busy &&
            desktop.matches &&
            list.classList.contains("is-stack") &&
            event.pointerType !== "touch"
        ) {
            list.classList.add("is-pointer-mode", "is-expanded");
        }
    });

    /* ========================================
       마우스가 벗어나면 다시 겹치기
    ======================================== */

    list.addEventListener("pointerleave", () => {
        if (!busy && !hasKeyboardFocus()) {
            list.classList.remove("is-expanded");
        }
    });

    /* ========================================
       키보드 접근성
    ======================================== */

    list.addEventListener("focusin", (event) => {
        if (
            !busy &&
            desktop.matches &&
            list.classList.contains("is-stack") &&
            event.target instanceof Element &&
            event.target.matches("a:focus-visible") &&
            !list.classList.contains("is-pointer-mode")
        ) {
            list.classList.add("is-expanded");
        }
    });

    list.addEventListener("focusout", (event) => {
        if (!busy && !list.contains(event.relatedTarget) && !list.matches(":hover")) {
            list.classList.remove("is-expanded");
        }
    });

    /* ========================================
       페이지 이동 / 뒤로가기 시 카드 초기화
    ======================================== */

    function resetCardInteraction() {
        const focused = document.activeElement;

        /* 마우스로 클릭해 남은 카드 포커스만 해제 */

        if (
            focused instanceof HTMLElement &&
            focused.closest(".project_item") &&
            list.contains(focused) &&
            (list.classList.contains("is-pointer-mode") || !focused.matches(":focus-visible"))
        ) {
            focused.blur();
        }

        /* 카드 펼침 상태 초기화 */

        list.classList.remove("is-expanded");
    }

    /* 페이지를 떠나기 전에 이전 호버 상태 정리 */

    window.addEventListener("pagehide", resetCardInteraction);

    /* 뒤로가기 또는 앞으로가기 복원 시 재확인 */

    window.addEventListener("pageshow", (event) => {
        const navigation = performance.getEntriesByType("navigation")[0];

        if (!event.persisted && navigation?.type !== "back_forward") {
            return;
        }

        resetCardInteraction();

        /* 키보드 사용자의 유효한 포커스는 유지 */

        if (!busy && desktop.matches && list.classList.contains("is-stack") && hasKeyboardFocus()) {
            list.classList.add("is-expanded");
        }
    });

    /* ========================================
       화면 크기 변경 시 초기화
    ======================================== */

    desktop.addEventListener("change", () => {
        list.classList.remove("is-expanded", "is-pointer-mode");
    });

    /* ========================================
       필터 클릭 이벤트
    ======================================== */

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            changeFilter(button.dataset.filter);
        });
    });

    /* ========================================
       초기 화면
    ======================================== */

    render("all");
})();
