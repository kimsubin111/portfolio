/* ========================================
   HOME - 공통 설정
======================================== */

(() => {
    const root = document.documentElement;
    const hero = document.querySelector(".home_page .hero");
    const loader = document.querySelector("#home_loader");

    if (!hero) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const desktop = window.matchMedia(
        "(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    /* ========================================
       HOME - 로딩 화면
    ======================================== */

    const LOADING_DURATION = 1200;
    const FADE_DURATION = 350;

    let loadingFrame = null;
    let loadingTimer = null;

    function closeLoader(save = false) {
        cancelAnimationFrame(loadingFrame);
        clearTimeout(loadingTimer);

        root.classList.remove("home-loading");

        loader?.remove();

        if (save) {
            try {
                sessionStorage.setItem("observer_intro", "true");
            } catch {
                // 저장소 접근 실패 시 무시
            }
        }
    }

    function initLoader() {
        const bar = loader?.querySelector(".loader_bar");
        const percent = loader?.querySelector(".loader_percent");

        if (!bar || !percent || reduced.matches || !root.classList.contains("home-loading")) {
            closeLoader();
            return;
        }

        const startTime = performance.now();

        function updateLoading(now) {
            if (!root.classList.contains("home-loading")) {
                closeLoader();
                return;
            }

            const progress = Math.min((now - startTime) / LOADING_DURATION, 1);

            const value = Math.floor(progress * 100);

            bar.style.width = `${value}%`;

            percent.textContent = `${String(value).padStart(3, "0")}%`;

            if (progress < 1) {
                loadingFrame = requestAnimationFrame(updateLoading);
            } else {
                loader.classList.add("is-finished");

                loadingTimer = setTimeout(() => {
                    closeLoader(true);
                }, FADE_DURATION);
            }
        }

        loadingFrame = requestAnimationFrame(updateLoading);
    }

    initLoader();

    /* ========================================
       HOME - 마우스 패럴랙스 설정
    ======================================== */

    const MAX_X = 20;
    const MAX_Y = 12;
    const EASE = 0.08;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let frameId = null;
    let lastTime = null;

    /* CSS 변수 업데이트 */

    function render() {
        hero.style.setProperty("--home-x", `${currentX.toFixed(3)}px`);

        hero.style.setProperty("--home-y", `${currentY.toFixed(3)}px`);
    }

    /* ========================================
       HOME - 부드러운 패럴랙스
    ======================================== */

    function animate(time) {
        frameId = null;

        const elapsed = lastTime === null ? 16.67 : Math.min(time - lastTime, 50);

        lastTime = time;

        const easing = 1 - Math.pow(1 - EASE, elapsed / 16.67);

        currentX += (targetX - currentX) * easing;
        currentY += (targetY - currentY) * easing;

        /* 목표 위치에 도달하면 애니메이션 정지 */

        if (Math.abs(targetX - currentX) < 0.025 && Math.abs(targetY - currentY) < 0.025) {
            currentX = targetX;
            currentY = targetY;

            render();

            lastTime = null;

            return;
        }

        render();

        frameId = requestAnimationFrame(animate);
    }

    /* ========================================
       HOME - 애니메이션 시작
    ======================================== */

    function start() {
        if (frameId !== null) return;

        lastTime = null;

        frameId = requestAnimationFrame(animate);
    }

    /* ========================================
       HOME - 그래픽 원래 위치 복귀
    ======================================== */

    function reset(immediate = false) {
        targetX = 0;
        targetY = 0;

        if (immediate || !desktop.matches) {
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
            }

            frameId = null;
            lastTime = null;

            currentX = 0;
            currentY = 0;

            render();
        } else {
            start();
        }
    }

    /* ========================================
       HOME - 마우스 위치 감지
    ======================================== */

    function move(event) {
        if (
            !desktop.matches ||
            event.pointerType !== "mouse" ||
            document.hidden ||
            root.classList.contains("home-loading") ||
            root.classList.contains("mobile_menu_open")
        ) {
            return;
        }

        /* 화면 중앙을 기준으로 좌표 계산 */

        const x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;

        const y = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;

        targetX = Math.max(-1, Math.min(1, x)) * MAX_X;

        targetY = Math.max(-1, Math.min(1, y)) * MAX_Y;

        start();
    }

    /* ========================================
       HOME - 마우스 이벤트
    ======================================== */

    window.addEventListener("pointermove", move, {
        passive: true,
    });

    /* 마우스가 화면을 벗어나면 원래 위치로 복귀 */

    window.addEventListener("pointerout", (event) => {
        if (event.pointerType === "mouse" && !event.relatedTarget) {
            reset();
        }
    });

    /* 브라우저 포커스 해제 */

    window.addEventListener("blur", () => {
        reset(true);
    });

    /* ========================================
       HOME - 반응형 및 움직임 감소 설정
    ======================================== */

    window.addEventListener("resize", () => {
        reset(true);
    });

    desktop.addEventListener("change", () => {
        reset(true);
    });

    reduced.addEventListener("change", () => {
        reset(true);

        if (reduced.matches) {
            closeLoader();
        }
    });

    /* ========================================
       HOME - 비활성 브라우저 대응
    ======================================== */

    function updateVisibility() {
        hero.classList.toggle("is-motion-paused", document.hidden);

        if (document.hidden) {
            reset(true);
        }
    }

    document.addEventListener("visibilitychange", updateVisibility);

    /* ========================================
       HOME - 페이지 이동 및 복원
    ======================================== */

    window.addEventListener("pagehide", () => {
        reset(true);

        hero.classList.add("is-motion-paused");
    });

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            reset(true);
            closeLoader();
        }

        updateVisibility();
    });

    updateVisibility();
})();
