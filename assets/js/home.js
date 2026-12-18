/* ========================================
   HOME - 공통 설정
======================================== */

(() => {
    const root = document.documentElement;
    const hero = document.querySelector(".home_page .hero");

    if (!hero) return;

    const loader = document.querySelector("#home_loader");
    const logo = hero.querySelector(".main_logo");
    const image = logo?.querySelector("img");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const desktop = matchMedia(
        "(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    /* ========================================
       HOME - 로딩 화면
    ======================================== */

    let loadingFrame;
    let loadingTimer;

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

        const start = performance.now();

        function update(now) {
            if (!root.classList.contains("home-loading")) {
                closeLoader();
                return;
            }

            const value = Math.min(100, Math.floor((now - start) / 12));

            bar.style.width = value + "%";

            percent.textContent = String(value).padStart(3, "0") + "%";

            if (value < 100) {
                loadingFrame = requestAnimationFrame(update);
            } else {
                loader.classList.add("is-finished");

                loadingTimer = setTimeout(() => {
                    closeLoader(true);
                }, 350);
            }
        }

        loadingFrame = requestAnimationFrame(update);
    }

    initLoader();

    /* ========================================
       HOME - 메인 로고 실버 하이라이트
    ======================================== */

    const light = document.createElement("span");
    const spot = document.createElement("span");

    /* 기존 WebP 이미지를 마스크로 사용 */

    const mask = 'url("' + (image?.currentSrc || image?.src) + '") center / 100% 100% no-repeat';

    if (image && (CSS.supports("mask", mask) || CSS.supports("-webkit-mask", mask))) {
        light.setAttribute("aria-hidden", "true");

        /* 로고 모양 마스크 레이어 */

        light.style.cssText = `
            position: absolute;
            inset: 0;

            overflow: hidden;
            pointer-events: none;

            opacity: 0;
            transition: opacity 0.28s ease;

            -webkit-mask: ${mask};
            mask: ${mask};
        `;

        /* 마우스를 따라다니는 실버 빛 */

        spot.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;

            width: clamp(220px, 21vw, 400px);
            aspect-ratio: 1;

            border-radius: 50%;

            background: radial-gradient(
                circle,
                #f4f6ff 0%,
                #a5a9ce 20%,
                rgba(100, 111, 205, 0.45) 42%,
                rgba(43, 47, 242, 0.12) 60%,
                transparent 70%
            );
        `;

        light.append(spot);
        logo.append(light);
    }

    /* ========================================
       HOME - 마우스 패럴랙스 설정
    ======================================== */

    let x = 0;
    let y = 0;

    let targetX = 0;
    let targetY = 0;

    let mouseX = 0;
    let mouseY = 0;

    let lightX = 0;
    let lightY = 0;

    let frame = 0;
    let last = 0;

    let tracking = false;

    /* CSS 변수 업데이트 */

    function render() {
        hero.style.setProperty("--home-x", x.toFixed(3) + "px");

        hero.style.setProperty("--home-y", y.toFixed(3) + "px");
    }

    /* ========================================
       HOME - 로고 하이라이트 위치 계산
    ======================================== */

    function updateLight(ease) {
        if (!light.isConnected || !tracking) {
            return false;
        }

        const rect = logo.getBoundingClientRect();

        const px = mouseX - rect.left;
        const py = mouseY - rect.top;

        /* 최초 로고 등장 모션 확인 */

        const entering = image
            .getAnimations?.()
            .some(
                (animation) =>
                    animation.animationName === "homeLogoIn" && animation.playState !== "finished",
            );

        /* 로고 영역을 벗어나면 빛 제거 */

        if (
            entering ||
            !image.naturalWidth ||
            px < 0 ||
            py < 0 ||
            px > rect.width ||
            py > rect.height
        ) {
            light.style.opacity = "0";

            return false;
        }

        /* 최초 진입 위치 */

        if (light.style.opacity === "0") {
            lightX = px;
            lightY = py;
        }

        /* 부드럽게 마우스 추적 */

        lightX += (px - lightX) * ease;
        lightY += (py - lightY) * ease;

        spot.style.transform = `
            translate3d(${lightX}px, ${lightY}px, 0)
            translate(-50%, -50%)
        `;

        /* 하이라이트 밝기 */

        light.style.opacity = "0.5";

        return Math.hypot(px - lightX, py - lightY) > 0.1;
    }

    /* ========================================
       HOME - 패럴랙스 및 빛 애니메이션
    ======================================== */

    function animate(now) {
        frame = 0;

        const dt = last ? Math.min(now - last, 50) : 16.67;

        last = now;

        const ease = 1 - Math.pow(0.935, dt / 16.67);

        x += (targetX - x) * ease;
        y += (targetY - y) * ease;

        const moving = Math.hypot(targetX - x, targetY - y) > 0.025;

        if (!moving) {
            x = targetX;
            y = targetY;
        }

        render();

        /* 하이라이트 마우스 추적 속도 */

        const shining = updateLight(1 - Math.exp(-dt / 75));

        /* 움직임 종료 시 애니메이션 정지 */

        if (moving || shining) {
            start();
        } else {
            last = 0;
        }
    }

    /* 애니메이션 시작 */

    function start() {
        if (!frame) {
            frame = requestAnimationFrame(animate);
        }
    }

    /* ========================================
       HOME - 그래픽 초기 위치 복귀
    ======================================== */

    function reset(immediate = false) {
        tracking = false;

        light.style.opacity = "0";

        targetX = 0;
        targetY = 0;

        if (!immediate && desktop.matches) {
            start();
            return;
        }

        cancelAnimationFrame(frame);

        frame = 0;
        last = 0;

        x = 0;
        y = 0;

        render();
    }

    /* ========================================
       HOME - 마우스 위치 감지
    ======================================== */

    window.addEventListener(
        "pointermove",
        (event) => {
            if (
                !desktop.matches ||
                event.pointerType !== "mouse" ||
                document.hidden ||
                root.classList.contains("home-loading") ||
                root.classList.contains("mobile_menu_open")
            ) {
                return;
            }

            tracking = true;

            mouseX = event.clientX;
            mouseY = event.clientY;

            /* 기존 패럴랙스 이동 거리 */

            targetX = ((mouseX / innerWidth) * 2 - 1) * 16;

            targetY = ((mouseY / innerHeight) * 2 - 1) * 10;

            start();
        },
        { passive: true },
    );

    /* ========================================
       HOME - 로고 등장 완료 및 위치 갱신
    ======================================== */

    function refreshLight() {
        if (tracking) {
            start();
        }
    }

    image?.addEventListener("animationend", refreshLight);

    image?.addEventListener("load", refreshLight);

    window.addEventListener("scroll", refreshLight, { passive: true });

    /* 마우스가 화면을 벗어나는 경우 */

    window.addEventListener("pointerout", (event) => {
        if (event.pointerType === "mouse" && !event.relatedTarget) {
            reset();
        }
    });

    /* ========================================
       HOME - 반응형 및 브라우저 대응
    ======================================== */

    window.addEventListener("blur", () => {
        reset(true);
    });

    window.addEventListener("resize", () => {
        reset(true);
    });

    desktop.addEventListener("change", () => {
        reset(true);
    });

    /* 움직임 감소 설정 */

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
