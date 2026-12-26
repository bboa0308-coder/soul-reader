/* =========================================================
   SOUL READER — SHARED SCRIPT
   script.js

   固定影音架構：

   INDEX.HTML
   -----------------------------------------
   #bgVideo = bg_video.mp4
   影片本身有聲音
   頁面沒有 #bgMusic

   喇叭：
   → 控制 bgVideo.muted


   ENTER_STORY.HTML
   -----------------------------------------
   #bgVideo = entervideo.mp4
   #bgMusic = music1.mp3

   entervideo.mp4 永遠保持 muted

   喇叭：
   → 控制 bgMusic play / pause


   同時處理：

   - autoplay recovery
   - Chrome / Safari / Edge
   - iPhone Safari
   - Android Chrome
   - language memory
   - Canvas particles
   - resize debounce
   - prefers-reduced-motion
   - visibilitychange
   - pageshow
   - pagehide
   - BFCache
========================================================= */

(() => {

    "use strict";


    /* =====================================================
       DOM ELEMENTS
    ====================================================== */

    const bgVideo =
        document.getElementById(
            "bgVideo"
        );


    const bgMusic =
        document.getElementById(
            "bgMusic"
        );


    const muteBtn =
        document.getElementById(
            "muteBtn"
        );


    const muteIcon =
        muteBtn?.querySelector(
            ".icon"
        );



    /* =====================================================
       PAGE LANGUAGE
    ====================================================== */

    const pageLanguage =
        (
            document.documentElement.lang ||
            "zh-Hant"
        ).toLowerCase();


    const isEnglish =
        pageLanguage.startsWith(
            "en"
        );



    /* =====================================================
       LANGUAGE SWITCH MEMORY
    ====================================================== */

    const switchEn =
        document.getElementById(
            "switch-en"
        );


    const switchZh =
        document.getElementById(
            "switch-zh"
        );


    switchEn?.addEventListener(
        "click",
        () => {

            try {

                localStorage.setItem(
                    "soulReaderLang",
                    "en"
                );

            } catch (error) {

                /*
                    localStorage 被限制時，
                    不阻止正常跳頁。
                */

            }

        }
    );



    switchZh?.addEventListener(
        "click",
        () => {

            try {

                localStorage.setItem(
                    "soulReaderLang",
                    "zh"
                );

            } catch (error) {

                /*
                    localStorage 被限制時，
                    不阻止正常跳頁。
                */

            }

        }
    );



    /* =====================================================
       DETECT AUDIO MODE
    ====================================================== */

    /*
        如果存在 #bgMusic：

        → enter_story 類型頁面
        → 使用獨立背景音樂


        如果不存在 #bgMusic：

        → index 類型頁面
        → 使用影片本身音軌
    */

    const hasSeparateMusic =
        Boolean(
            bgMusic
        );



    /* =====================================================
       BACKGROUND VIDEO
    ====================================================== */

    const attemptVideoPlay =
        async () => {

            if (!bgVideo) {

                return;

            }


            try {

                await bgVideo.play();

            } catch (error) {

                /*
                    autoplay 被瀏覽器限制時，
                    不影響網站其他功能。

                    HTML 已經設定 muted，
                    一般情況下瀏覽器會允許播放。
                */

                console.warn(
                    "[SOUL READER] Background video autoplay blocked.",
                    error
                );

            }

        };



    if (bgVideo) {

        /*
            所有頁面的背景影片
            首次載入一律 muted autoplay。
        */

        bgVideo.muted =
            true;


        bgVideo.defaultMuted =
            true;


        bgVideo.playsInline =
            true;



        /*
            首頁使用影片本身音效。

            設定預設音量，
            但因 muted=true，
            首頁進入時仍不會出聲。
        */

        if (
            !hasSeparateMusic
        ) {

            bgVideo.volume =
                0.72;

        }



        /*
            序章有獨立 bgMusic。

            背景影片必須永遠靜音。
        */

        if (
            hasSeparateMusic
        ) {

            bgVideo.muted =
                true;

        }



        /*
            開始背景影片。
        */

        if (
            bgVideo.readyState >= 2
        ) {

            attemptVideoPlay();

        } else {

            bgVideo.addEventListener(
                "canplay",
                attemptVideoPlay,
                {
                    once: true
                }
            );

        }

    }



    /* =====================================================
       SEPARATE BACKGROUND MUSIC
    ====================================================== */

    if (bgMusic) {

        /*
            music1.mp3 不 autoplay。

            使用者必須先點喇叭，
            才能開始播放。
        */

        bgMusic.volume =
            0.72;


        bgMusic.muted =
            false;

    }



    /* =====================================================
       CURRENT SOUND STATE
    ====================================================== */

    const isSoundEnabled =
        () => {

            /*
                =====================================
                ENTER_STORY MODE
                =====================================

                有 #bgMusic 時，
                喇叭狀態完全依據 bgMusic。
            */

            if (bgMusic) {

                return Boolean(

                    !bgMusic.paused &&

                    !bgMusic.ended &&

                    !bgMusic.muted &&

                    bgMusic.volume > 0

                );

            }



            /*
                =====================================
                INDEX MODE
                =====================================

                沒有 #bgMusic，
                判斷影片本身是否有聲。
            */

            return Boolean(

                bgVideo &&

                !bgVideo.muted &&

                bgVideo.volume > 0

            );

        };



    /* =====================================================
       AUDIO BUTTON TEXT
    ====================================================== */

    const getAudioText =
        (
            enabled
        ) => {

            /*
                英文頁
            */

            if (isEnglish) {

                if (
                    hasSeparateMusic
                ) {

                    return enabled
                        ? {
                            label:
                                "Turn background music off",

                            title:
                                "Turn background music off"
                        }

                        : {
                            label:
                                "Turn background music on",

                            title:
                                "Turn background music on"
                        };

                }


                return enabled
                    ? {
                        label:
                            "Turn background sound off",

                        title:
                            "Turn background sound off"
                    }

                    : {
                        label:
                            "Turn background sound on",

                        title:
                            "Turn background sound on"
                    };

            }



            /*
                中文頁
            */

            if (
                hasSeparateMusic
            ) {

                return enabled
                    ? {
                        label:
                            "關閉背景音樂",

                        title:
                            "關閉背景音樂"
                    }

                    : {
                        label:
                            "開啟背景音樂",

                        title:
                            "開啟背景音樂"
                    };

            }


            return enabled
                ? {
                    label:
                        "關閉背景音效",

                    title:
                        "關閉背景音效"
                }

                : {
                    label:
                        "開啟背景音效",

                    title:
                        "開啟背景音效"
                };

        };



    /* =====================================================
       RENDER AUDIO BUTTON
    ====================================================== */

    const renderAudioState =
        () => {

            if (!muteBtn) {

                return;

            }


            const enabled =
                isSoundEnabled();


            const text =
                getAudioText(
                    enabled
                );


            muteBtn.setAttribute(
                "aria-pressed",
                enabled
                    ? "true"
                    : "false"
            );


            muteBtn.setAttribute(
                "aria-label",
                text.label
            );


            muteBtn.title =
                text.title;


            if (muteIcon) {

                muteIcon.textContent =
                    enabled
                        ? "🔊"
                        : "🔇";

            }

        };



    /*
        頁面初始化後，
        同步一次喇叭顯示。
    */

    renderAudioState();



    /* =====================================================
       AUDIO BUTTON CONTROL
    ====================================================== */

    let audioToggleBusy =
        false;



    muteBtn?.addEventListener(
        "click",
        async () => {

            /*
                避免快速連點造成：

                play()
                pause()
                play()

                Promise互相衝突。
            */

            if (
                audioToggleBusy
            ) {

                return;

            }


            audioToggleBusy =
                true;


            try {


                /* =================================================
                   ENTER_STORY MODE
                   有 bgMusic

                   喇叭只控制獨立音樂。
                ================================================= */

                if (
                    bgMusic
                ) {

                    /*
                        序章背景影片必須永遠靜音。
                    */

                    if (bgVideo) {

                        bgVideo.muted =
                            true;

                    }



                    /*
                        音樂目前沒有播放。
                    */

                    if (
                        bgMusic.paused ||
                        bgMusic.ended
                    ) {

                        bgMusic.muted =
                            false;


                        if (
                            bgMusic.volume <= 0
                        ) {

                            bgMusic.volume =
                                0.72;

                        }


                        /*
                            使用者 click 屬於 user gesture。

                            Chrome / Safari / iPhone
                            才允許在此時啟動聲音。
                        */

                        await bgMusic.play();

                    } else {

                        /*
                            再按一次：

                            暫停 music1.mp3。
                        */

                        bgMusic.pause();

                    }

                }



                /* =================================================
                   INDEX MODE
                   沒有 bgMusic

                   喇叭直接控制影片本身聲音。
                ================================================= */

                else if (
                    bgVideo
                ) {

                    /*
                        目前影片靜音
                        → 開啟聲音
                    */

                    if (
                        bgVideo.muted ||
                        bgVideo.volume <= 0
                    ) {

                        if (
                            bgVideo.volume <= 0
                        ) {

                            bgVideo.volume =
                                0.72;

                        }


                        /*
                            解除靜音。
                        */

                        bgVideo.muted =
                            false;


                        /*
                            重新確認影片正在播放。

                            此時在使用者 click event 中，
                            因此瀏覽器允許有聲播放。
                        */

                        await bgVideo.play();

                    } else {

                        /*
                            再按一次：

                            只靜音，
                            不停止背景影片。
                        */

                        bgVideo.muted =
                            true;

                    }

                }



                /* =================================================
                   NO AUDIO SOURCE
                ================================================= */

                else {

                    console.warn(
                        "[SOUL READER] No audio source found."
                    );

                }

            } catch (error) {

                console.warn(
                    "[SOUL READER] Audio playback failed.",
                    error
                );


                /*
                    發生播放問題時，
                    回到安全狀態。
                */

                if (bgMusic) {

                    try {

                        bgMusic.pause();

                    } catch (pauseError) {

                        /*
                            不影響網站。
                        */

                    }

                }



                /*
                    首頁播放失敗時，
                    恢復 muted。
                */

                if (
                    bgVideo &&
                    !bgMusic
                ) {

                    bgVideo.muted =
                        true;

                }

            } finally {

                audioToggleBusy =
                    false;


                renderAudioState();

            }

        }
    );



    /* =====================================================
       AUDIO EVENT SYNCHRONIZATION
    ====================================================== */

    /*
        music1.mp3：
        播放、暫停、音量改變時
        更新喇叭 icon。
    */

    bgMusic?.addEventListener(
        "play",
        renderAudioState
    );


    bgMusic?.addEventListener(
        "playing",
        renderAudioState
    );


    bgMusic?.addEventListener(
        "pause",
        renderAudioState
    );


    bgMusic?.addEventListener(
        "ended",
        renderAudioState
    );


    bgMusic?.addEventListener(
        "volumechange",
        renderAudioState
    );



    /*
        首頁影片：

        muted / volume 改變時
        更新喇叭 icon。
    */

    bgVideo?.addEventListener(
        "volumechange",
        renderAudioState
    );



    /* =====================================================
       MEDIA ERROR HANDLING
    ====================================================== */

    bgVideo?.addEventListener(
        "error",
        () => {

            console.warn(
                "[SOUL READER] Background video failed to load."
            );

        }
    );



    bgMusic?.addEventListener(
        "error",
        () => {

            console.warn(
                "[SOUL READER] Background music failed to load."
            );


            renderAudioState();

        }
    );



    /* =====================================================
       VIDEO RECOVERY
    ====================================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            /*
                使用者回到頁面時，
                如果背景影片被瀏覽器暫停，
                嘗試恢復播放。
            */

            if (
                !document.hidden &&
                bgVideo?.paused
            ) {

                attemptVideoPlay();

            }



            /*
                序章模式：
                無論如何都再次確保
                bgVideo 保持靜音。
            */

            if (
                hasSeparateMusic &&
                bgVideo
            ) {

                bgVideo.muted =
                    true;

            }

        }
    );



    /* =====================================================
       PARTICLE CANVAS
    ====================================================== */

    const canvas =
        document.getElementById(
            "particleCanvas"
        );


    /*
        如果某一頁沒有粒子 Canvas，
        到這裡停止。

        前面的影片、音訊與語言功能
        已經完成初始化，不受影響。
    */

    if (!canvas) {

        return;

    }



    const context =
        canvas.getContext(
            "2d",
            {
                alpha: true
            }
        );


    if (!context) {

        return;

    }



    /* =====================================================
       PARTICLE VARIABLES
    ====================================================== */

    let width =
        0;


    let height =
        0;


    let pixelRatio =
        1;


    let particles =
        [];


    let animationFrame =
        0;


    let resizeTimer =
        null;


    let particleAnimationRunning =
        false;



    /* =====================================================
       REDUCED MOTION
    ====================================================== */

    const reducedMotionQuery =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );



    /* =====================================================
       PARTICLE COUNT
    ====================================================== */

    const particleCount =
        () => {

            /*
                手機
            */

            if (
                window.innerWidth <= 600
            ) {

                return 26;

            }



            /*
                平板 / 小型桌機
            */

            if (
                window.innerWidth <= 1000
            ) {

                return 38;

            }



            /*
                桌機
            */

            return 54;

        };



    /* =====================================================
       CREATE PARTICLE
    ====================================================== */

    const makeParticle =
        (
            randomY = true
        ) => {

            return {

                x:
                    Math.random() *
                    width,


                y:
                    randomY
                        ? Math.random() *
                          height

                        : height +
                          Math.random() *
                          30,


                radius:
                    0.35 +
                    Math.random() *
                    1.15,


                speed:
                    0.045 +
                    Math.random() *
                    0.16,


                drift:
                    (
                        Math.random() -
                        0.5
                    ) *
                    0.055,


                alpha:
                    0.12 +
                    Math.random() *
                    0.42,


                phase:
                    Math.random() *
                    Math.PI *
                    2

            };

        };



    /* =====================================================
       REBUILD PARTICLES
    ====================================================== */

    const rebuildParticles =
        () => {

            particles =
                Array.from(

                    {
                        length:
                            particleCount()
                    },

                    () =>
                        makeParticle(
                            true
                        )

                );

        };



    /* =====================================================
       RESIZE CANVAS
    ====================================================== */

    const resizeCanvas =
        () => {

            width =
                window.innerWidth;


            height =
                window.innerHeight;



            /*
                高解析手機螢幕的 DPR
                可能是 3 或更高。

                Canvas 若完全按照 DPR 建立，
                GPU 負擔會非常高。

                因此限制為 1.6。
            */

            pixelRatio =
                Math.min(

                    window.devicePixelRatio ||
                    1,

                    1.6

                );



            canvas.width =
                Math.round(
                    width *
                    pixelRatio
                );


            canvas.height =
                Math.round(
                    height *
                    pixelRatio
                );


            canvas.style.width =
                `${width}px`;


            canvas.style.height =
                `${height}px`;



            context.setTransform(
                pixelRatio,
                0,
                0,
                pixelRatio,
                0,
                0
            );


            rebuildParticles();

        };



    /* =====================================================
       DRAW PARTICLE
    ====================================================== */

    const drawParticle =
        (
            particle,
            time
        ) => {

            const pulse =
                0.70 +
                Math.sin(

                    time *
                    0.00055 +

                    particle.phase

                ) *
                0.30;



            context.beginPath();



            context.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );



            context.fillStyle =
                `rgba(
                    155,
                    229,
                    255,
                    ${
                        Math.max(
                            0,
                            particle.alpha *
                            pulse
                        )
                    }
                )`;


            context.fill();

        };



    /* =====================================================
       PARTICLE ANIMATION
    ====================================================== */

    const animateParticles =
        (
            time
        ) => {

            if (
                !particleAnimationRunning
            ) {

                return;

            }



            context.clearRect(
                0,
                0,
                width,
                height
            );



            particles.forEach(
                (
                    particle
                ) => {

                    particle.y -=
                        particle.speed;


                    particle.x +=
                        particle.drift;



                    /*
                        粒子離開畫面時，
                        從底部重新產生。
                    */

                    if (
                        particle.y < -10 ||

                        particle.x < -12 ||

                        particle.x >
                        width + 12
                    ) {

                        Object.assign(

                            particle,

                            makeParticle(
                                false
                            )

                        );

                    }



                    drawParticle(
                        particle,
                        time
                    );

                }
            );



            animationFrame =
                window.requestAnimationFrame(
                    animateParticles
                );

        };



    /* =====================================================
       START PARTICLES
    ====================================================== */

    const startParticles =
        () => {

            /*
                使用者設定「減少動態效果」，
                不啟動 JS 粒子動畫。
            */

            if (
                reducedMotionQuery.matches
            ) {

                return;

            }



            /*
                防止重複啟動多條
                requestAnimationFrame。
            */

            if (
                particleAnimationRunning
            ) {

                return;

            }



            particleAnimationRunning =
                true;



            animationFrame =
                window.requestAnimationFrame(
                    animateParticles
                );

        };



    /* =====================================================
       STOP PARTICLES
    ====================================================== */

    const stopParticles =
        () => {

            particleAnimationRunning =
                false;



            if (
                animationFrame
            ) {

                window.cancelAnimationFrame(
                    animationFrame
                );


                animationFrame =
                    0;

            }

        };



    /* =====================================================
       INITIALIZE PARTICLES
    ====================================================== */

    resizeCanvas();


    startParticles();



    /* =====================================================
       RESIZE DEBOUNCE
    ====================================================== */

    window.addEventListener(
        "resize",
        () => {

            clearTimeout(
                resizeTimer
            );


            resizeTimer =
                window.setTimeout(
                    resizeCanvas,
                    120
                );

        },
        {
            passive: true
        }
    );



    /* =====================================================
       PAGE VISIBILITY / PERFORMANCE
    ====================================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            /*
                背景分頁：

                暫停粒子動畫，
                降低 CPU / GPU 使用。
            */

            if (
                document.hidden
            ) {

                stopParticles();

            } else {

                startParticles();

            }

        }
    );



    /* =====================================================
       REDUCED MOTION CHANGE
    ====================================================== */

    const handleReducedMotion =
        () => {

            if (
                reducedMotionQuery.matches
            ) {

                stopParticles();


                context.clearRect(
                    0,
                    0,
                    width,
                    height
                );

            } else {

                startParticles();

            }

        };



    /*
        現代瀏覽器
    */

    if (
        typeof reducedMotionQuery
            .addEventListener ===
        "function"
    ) {

        reducedMotionQuery
            .addEventListener(
                "change",
                handleReducedMotion
            );

    }

    /*
        舊版 Safari fallback
    */

    else if (
        typeof reducedMotionQuery
            .addListener ===
        "function"
    ) {

        reducedMotionQuery
            .addListener(
                handleReducedMotion
            );

    }



    /* =====================================================
       BFCACHE / PAGE RESTORE
    ====================================================== */

    window.addEventListener(
        "pageshow",
        () => {

            /*
                Safari / Chrome
                使用上一頁 / 下一頁時，

                頁面可能直接由 BFCache
                還原，而不是重新載入。
            */

            if (
                bgVideo?.paused
            ) {

                attemptVideoPlay();

            }



            /*
                序章：

                即使從 BFCache 返回，
                背景影片仍必須靜音。
            */

            if (
                hasSeparateMusic &&
                bgVideo
            ) {

                bgVideo.muted =
                    true;

            }



            renderAudioState();


            startParticles();

        }
    );



    /* =====================================================
       PAGE HIDE
    ====================================================== */

    window.addEventListener(
        "pagehide",
        () => {

            stopParticles();

        }
    );


})();