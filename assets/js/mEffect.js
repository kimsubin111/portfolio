/* ========================================
   CUSTOM CURSOR - 기본 설정
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    const cursorMedia = window.matchMedia(
        "(min-width: 1025px) and (hover: hover) and (pointer: fine)",
    );

    const root = document.documentElement;
    const videoModal = document.querySelector("#video_modal");

    /* 커서 중복 생성 방지 */

    if (document.querySelector(".custom_cursor")) return;

    /* ========================================
       CUSTOM CURSOR - 요소 자동 생성
    ======================================== */

    const cursor = document.createElement("div");

    cursor.className = "custom_cursor";
    cursor.setAttribute("aria-hidden", "true");

    document.body.appendChild(cursor);

    /* ========================================
       CUSTOM CURSOR - 비활성화
    ======================================== */

    function hideCursor() {
        root.classList.remove("custom_cursor_enabled");
        cursor.classList.remove("active");
    }

    /* ========================================
       CUSTOM CURSOR - 영상 모달 상태 확인
    ======================================== */

    function isModalOpen() {
        return root.classList.contains("video_modal_open") || Boolean(videoModal?.open);
    }

    /* ========================================
       CUSTOM CURSOR - 화면 크기 변경 감지
    ======================================== */

    hideCursor();

    cursorMedia.addEventListener("change", hideCursor);

    /* ========================================
       CUSTOM CURSOR - 마우스 위치 추적
    ======================================== */

    document.addEventListener("pointermove", (e) => {
        /* 모바일 및 터치 환경 비활성화 */

        if (!cursorMedia.matches || e.pointerType !== "mouse" || isModalOpen()) {
            hideCursor();
            return;
        }

        /* 마우스 좌표 적용 */

        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;

        /* 링크 및 버튼 Hover 감지 */

        const isInteractive =
            e.target instanceof Element && Boolean(e.target.closest("a, button, [role='button']"));

        cursor.classList.toggle("active", isInteractive);

        /* 마우스 위치 확인 후 커서 활성화 */

        root.classList.add("custom_cursor_enabled");
    });

    /* ========================================
       CUSTOM CURSOR - 이미지 기본 드래그 방지
    ======================================== */

    document.addEventListener("dragstart", (e) => {
        if (!cursorMedia.matches || isModalOpen()) return;

        if (e.target instanceof Element && e.target.closest("img, a")) {
            e.preventDefault();
        }
    });

    /* ========================================
       CUSTOM CURSOR - 화면 밖으로 이동
    ======================================== */

    root.addEventListener("pointerleave", hideCursor);

    /* ========================================
       CUSTOM CURSOR - 브라우저 포커스 해제
    ======================================== */

    window.addEventListener("blur", hideCursor);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            hideCursor();
        }
    });

    /* ========================================
       CUSTOM CURSOR - 영상 모달 상태 감지
    ======================================== */

    if (videoModal) {
        const modalObserver = new MutationObserver(() => {
            hideCursor();
        });

        modalObserver.observe(videoModal, {
            attributes: true,
            attributeFilter: ["open"],
        });
    }
});

/* // CUSTOM CURSOR */
