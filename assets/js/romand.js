/* ========================================
   ROMAND - JUICY LASTING TINT SWIPER
======================================== */

(() => {
    const slider = document.querySelector(".tint_swiper");
    const pagination = document.querySelector(".tint_pagination");

    if (!slider || !pagination || typeof Swiper === "undefined") {
        return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tintSwiper = new Swiper(slider, {
        // 슬라이드 설정
        slidesPerView: 1,
        slidesPerGroup: 1,
        spaceBetween: 0,

        // 무한 반복
        loop: true,

        // 슬라이드 전환 속도
        speed: reducedMotion ? 0 : 1000,

        // 마우스 드래그
        grabCursor: true,
        simulateTouch: true,

        // 자동 재생
        autoplay: reducedMotion
            ? false
            : {
                  delay: 3500,
                  disableOnInteraction: true,
                  pauseOnMouseEnter: true,
              },

        // 파란색 동그라미
        pagination: {
            el: pagination,
            clickable: true,
            type: "bullets",
            bulletElement: "button",
        },

        // 키보드 조작
        keyboard: {
            enabled: true,
            onlyInViewport: true,
        },

        // 접근성
        a11y: {
            enabled: true,
            paginationBulletMessage: "{{index}}번 배너 보기",
        },
    });

    // 페이지네이션 직접 선택 시 자동 재생 중지
    pagination.addEventListener("click", () => {
        if (tintSwiper.autoplay) {
            tintSwiper.autoplay.stop();
        }
    });

    // 키보드로 슬라이드에 접근할 때 자동 재생 중지
    slider.addEventListener("focusin", () => {
        if (tintSwiper.autoplay) {
            tintSwiper.autoplay.stop();
        }
    });
})();
