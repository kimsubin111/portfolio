/* ========================================
   VIDEO MODAL - 공통 재생 스크립트
======================================== */

(() => {
    const modal = document.querySelector("#video_modal");

    if (!modal) return;

    const video = modal.querySelector(".modal_video");
    const closeButton = modal.querySelector(".video_close");
    const errorMessage = modal.querySelector(".video_error");

    if (!video || !closeButton) return;

    let opener = null;

    /* ========================================
       영상 재생
    ======================================== */

    document.querySelectorAll("[data-video-src]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
            if (modal.open) return;

            const src = trigger.dataset.videoSrc;

            if (!src) return;

            opener = trigger;

            const title = trigger.dataset.videoTitle || "프로젝트";

            const ratio = Number(trigger.dataset.videoRatio) || 16 / 9;

            /* 영상별 비율 설정 */

            modal.style.setProperty("--video-ratio", ratio);

            modal.setAttribute("aria-label", `${title} 영상 재생`);

            video.setAttribute("aria-label", `${title} 영상`);

            if (errorMessage) {
                errorMessage.hidden = true;
            }

            /* 모달 열기 */

            modal.showModal();

            /* 배경 스크롤 방지 */

            document.documentElement.classList.add("video_modal_open");

            /* 클릭 이후에만 실제 영상 불러오기 */

            video.src = src;

            video.play().catch(() => {
                // 자동 재생이 제한되면
                // 영상 컨트롤로 직접 재생 가능
            });
        });
    });

    /* ========================================
       모달 닫기
    ======================================== */

    function closeModal() {
        if (modal.open) {
            modal.close();
        }
    }

    /* X 버튼 클릭 */

    closeButton.addEventListener("click", closeModal);

    /* 영상 영역 바깥 클릭 */

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    /* ========================================
       모달 종료 후 초기화
       ESC 키 닫기는 dialog 기본 동작 사용
    ======================================== */

    modal.addEventListener("close", () => {
        /* 영상과 소리 정지 */

        video.pause();

        /* 영상 파일 연결 해제 */

        video.removeAttribute("src");
        video.load();

        /* 배경 스크롤 복구 */

        document.documentElement.classList.remove("video_modal_open");

        /* 기존 재생 버튼으로 포커스 복구 */

        opener?.focus({
            preventScroll: true,
        });

        opener = null;
    });

    /* ========================================
       영상 파일 로딩 오류
    ======================================== */

    video.addEventListener("error", () => {
        if (modal.open && errorMessage) {
            errorMessage.hidden = false;
        }
    });
})();
