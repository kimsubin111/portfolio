/* ========================================
   HOME - 마우스 패럴랙스
======================================== */

(() => {
    const hero = document.querySelector(".home_page .hero");

    if (!hero) return;

    const desktop = window.matchMedia(
        "(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    /* ========================================
       마우스 이동량 및 움직임 설정
    ======================================== */

    const MAX_X = 12;
    const MAX_Y = 8;
    const EASE = 0.08;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let frameId = null;
    let lastTime = null;

    /* ========================================
       CSS 변수 업데이트
    ======================================== */

    function render() {
        hero.style.setProperty("--home-x", `${currentX.toFixed(3)}px`);

        hero.style.setProperty("--home-y", `${currentY.toFixed(3)}px`);
    }

    /* ========================================
       부드러운 패럴랙스 애니메이션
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
       애니메이션 시작
    ======================================== */

    function start() {
        if (frameId === null) {
            lastTime = null;

            frameId = requestAnimationFrame(animate);
        }
    }

    /* ========================================
       그래픽 원래 위치로 복귀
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
       마우스 위치 감지
    ======================================== */

    function move(event) {
        /* 태블릿 및 모바일 제외 */

        if (!desktop.matches || event.pointerType !== "mouse" || document.hidden) {
            return;
        }

        /* 모바일 메뉴가 열린 경우 제외 */

        if (document.documentElement.classList.contains("mobile_menu_open")) {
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
       마우스 이벤트 연결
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

    /* 브라우저 포커스 해제 대응 */

    window.addEventListener("blur", () => {
        reset(true);
    });

    /* 반응형 화면 전환 및 움직임 감소 설정 대응 */

    desktop.addEventListener("change", () => {
        reset(true);
    });

    /* ========================================
       비활성 브라우저 탭 대응
    ======================================== */

    function updateVisibility() {
        hero.classList.toggle("is-motion-paused", document.hidden);

        if (document.hidden) {
            reset(true);
        }
    }

    document.addEventListener("visibilitychange", updateVisibility);

    /* ========================================
       페이지 이동 및 복원 대응
    ======================================== */

    window.addEventListener("pagehide", () => {
        reset(true);

        hero.classList.add("is-motion-paused");
    });

    window.addEventListener("pageshow", () => {
        reset(true);

        updateVisibility();
    });

    /* 초기 상태 설정 */

    updateVisibility();
})();
/* ========================================
   HOME - LOADING INTRO
======================================== */

(() => {
    const root = document.documentElement;
    const loader = document.querySelector("#home_loader");

    if (!loader || !root.classList.contains("home-loading")) {
        return;
    }

    const bar = loader.querySelector(".loader_bar");
    const percent = loader.querySelector(".loader_percent");

    const DURATION = 1200;
    const FADE_DURATION = 350;

    const start = performance.now();

    function finishLoading() {
        loader.classList.add("is-finished");

        setTimeout(() => {
            root.classList.remove("home-loading");

            try {
                sessionStorage.setItem("observer_intro", "true");
            } catch (error) {
                // 저장소 접근 실패 시 무시
            }

            loader.remove();
        }, FADE_DURATION);
    }

    function updateLoading(now) {
        const progress = Math.min((now - start) / DURATION, 1);

        const value = Math.floor(progress * 100);

        bar.style.width = `${value}%`;

        percent.textContent = `${String(value).padStart(3, "0")}%`;

        if (progress < 1) {
            requestAnimationFrame(updateLoading);
        } else {
            finishLoading();
        }
    }

    requestAnimationFrame(updateLoading);
})();
