/* =========================================
   NOIRÉ — MAIN.JS
   Part 01: Basic interface
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    /* =====================================
       01. CURRENT YEAR
    ===================================== */

    const yearElement = document.querySelector("#year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    /* =====================================
       02. MOBILE NAVIGATION
    ===================================== */

    const menuToggle = document.querySelector("#menu-toggle");
    const navigation = document.querySelector("#navigation");
    const navLinks = document.querySelectorAll(".nav-link");

    if (!menuToggle || !navigation) return;

    const closeMenu = () => {
        menuToggle.classList.remove("is-open");
        navigation.classList.remove("is-open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
    };

    const openMenu = () => {
        menuToggle.classList.add("is-open");
        navigation.classList.add("is-open");

        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Close navigation");
    };

    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    /* =========================================
   PART 05 — LENIS SMOOTH SCROLL
========================================= */

    function initLenis() {
        if (!window.Lenis || !window.gsap || !window.ScrollTrigger) {
            console.warn("Lenis or GSAP unavailable. Using native scrolling.");
            return;
        }

        // Respect the user's motion preference.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        // Avoid creating multiple Lenis instances.
        if (window.noireLenis) return;

        const lenis = new window.Lenis({
            duration: 1.15,
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.9,
            touchMultiplier: 1.2,
            anchors: true,
            autoRaf: false,
        });

        // Keep GSAP and Lenis synchronized.
        lenis.on("scroll", window.ScrollTrigger.update);

        // Use GSAP's ticker as the single animation loop.
        const updateLenis = (time) => {
            lenis.raf(time * 1000);
        };

        window.gsap.ticker.add(updateLenis);

        // Disable GSAP's lag smoothing for consistent scroll timing.
        window.gsap.ticker.lagSmoothing(0);

        window.noireLenis = lenis;
        window.noireLenisTicker = updateLenis;

        // Refresh once Lenis is ready.
        requestAnimationFrame(() => {
            window.ScrollTrigger.refresh();
        });

        console.log("NOIRÉ — Lenis initialized");
    }

    /* =========================================
   PART 04 — SCROLL ANIMATIONS
========================================= */

    function initScrollAnimations() {
        const gsap = window.gsap;
        const ScrollTrigger = window.ScrollTrigger;

        if (!gsap || !ScrollTrigger) return;

        gsap.registerPlugin(ScrollTrigger);

        // Prevent duplicate initialization.
        if (window.noireScrollAnimations) {
            window.noireScrollAnimations.revert();
        }

        const media = gsap.matchMedia();

        media.add(
            {
                reduceMotion: "(prefers-reduced-motion: reduce)",
                desktop: "(min-width: 900px)",
            },
            (context) => {
                const { reduceMotion, desktop } = context.conditions;

                if (reduceMotion) return;

                /* ---------------------------------
               01. HERO — PARALLAX
            --------------------------------- */

                const hero = document.querySelector("#home");
                const heroImage = hero?.querySelector(".hero-background img");

                if (hero && heroImage) {
                    gsap.to(heroImage, {
                        yPercent: 14,
                        scale: 1.12,
                        ease: "none",
                        scrollTrigger: {
                            trigger: hero,
                            start: "top top",
                            end: "bottom top",
                            scrub: 1.2,
                        },
                    });
                }

                /* ---------------------------------
               02. STORY — IMAGE REVEAL
            --------------------------------- */

                const story = document.querySelector("#story");
                const storyImage = story?.querySelector(
                    ".story-image img, img.story-image, .story-image",
                );

                if (story && storyImage) {
                    gsap.fromTo(
                        storyImage,
                        {
                            scale: 1.16,
                            yPercent: 5,
                        },
                        {
                            scale: 1,
                            yPercent: 0,
                            ease: "none",
                            scrollTrigger: {
                                trigger: story,
                                start: "top 80%",
                                end: "center center",
                                scrub: 1,
                            },
                        },
                    );
                }

                // Reveal story text independently.
                const storyText = story?.querySelectorAll(
                    ".story-eyebrow, p, .story-button",
                );

                if (storyText?.length) {
                    gsap.from(storyText, {
                        y: 45,
                        autoAlpha: 0,
                        stagger: 0.14,
                        duration: 1,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: story,
                            start: "top 65%",
                            once: true,
                        },
                    });
                }

                /* ---------------------------------
               04. CAMPAIGN — PINNED CINEMA
            --------------------------------- */

                if (desktop) {
                    const campaign = document.querySelector("#campaign");

                    const campaignImage = campaign?.querySelector(
                        ".campaign-image img, img.campaign-image, .campaign-image",
                    );

                    const campaignText = campaign?.querySelectorAll(
                        ".campaign-content, p, .campaign-button",
                    );

                    if (campaign && campaignImage) {
                        const campaignTimeline = gsap.timeline({
                            scrollTrigger: {
                                trigger: campaign,
                                start: "top top",
                                end: "+=100%",
                                scrub: 1,
                                pin: true,
                                pinSpacing: true,
                                anticipatePin: 1,
                            },
                        });

                        campaignTimeline.fromTo(
                            campaignImage,
                            {
                                scale: 1.2,
                                yPercent: 5,
                            },
                            {
                                scale: 1,
                                yPercent: -3,
                                ease: "none",
                            },
                            0,
                        );

                        if (campaignText?.length) {
                            campaignTimeline.from(
                                campaignText,
                                {
                                    y: 55,
                                    autoAlpha: 0,
                                    stagger: 0.12,
                                    ease: "power2.out",
                                },
                                0.15,
                            );
                        }
                    }
                }

                /* ---------------------------------
               05. CRAFT — FEATURE REVEALS
            --------------------------------- */

                const craft = document.querySelector("#craft");
                const craftImage = craft?.querySelector(
                    ".craft-image img, img.craft-image, .craft-image",
                );

                if (craft && craftImage) {
                    gsap.from(craftImage, {
                        scale: 1.13,
                        autoAlpha: 0,
                        duration: 1.4,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: craft,
                            start: "top 70%",
                            once: true,
                        },
                    });
                }

                const craftFeatures = gsap.utils.toArray(
                    "#craft .craft-feature",
                );

                if (craftFeatures.length) {
                    gsap.from(craftFeatures, {
                        x: 45,
                        autoAlpha: 0,
                        stagger: 0.18,
                        duration: 1,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: craft,
                            start: "top 65%",
                            once: true,
                        },
                    });
                }

                /* ---------------------------------
               06. CONTACT — FINAL REVEAL
            --------------------------------- */

                const contact = document.querySelector("#contact");

                if (contact) {
                    const contactElements =
                        contact.querySelectorAll("p, a, button");

                    if (contactElements.length) {
                        gsap.from(contactElements, {
                            y: 50,
                            autoAlpha: 0,
                            stagger: 0.12,
                            duration: 1,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: contact,
                                start: "top 70%",
                                once: true,
                            },
                        });
                    }
                }
            },
        );

        window.noireScrollAnimations = media;

        window.addEventListener("load", () => ScrollTrigger.refresh(), {
            once: true,
        });

        document.querySelectorAll("img").forEach((image) => {
            if (!image.complete) {
                image.addEventListener("load", () => ScrollTrigger.refresh(), {
                    once: true,
                });
            }
        });
    }

    /* =========================================
   PART 06 — EDITORIAL ANIMATIONS
========================================= */

    function initEditorialAnimations() {
        const gsap = window.gsap;
        const ScrollTrigger = window.ScrollTrigger;
        const SplitText = window.SplitText;

        if (!gsap || !ScrollTrigger || !SplitText) {
            console.warn("SplitText unavailable. Editorial animation skipped.");
            return;
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        // Prevent duplicate initialization.
        if (window.noireEditorialContext) {
            window.noireEditorialContext.revert();
        }

        const ctx = gsap.context(() => {
            const headings = gsap.utils.toArray("[data-editorial-title]");

            headings.forEach((heading) => {
                const split = new SplitText(heading, {
                    type: "lines",
                    linesClass: "editorial-line",
                    mask: "lines",
                });

                gsap.from(split.lines, {
                    yPercent: 110,
                    autoAlpha: 0,
                    stagger: 0.12,
                    duration: 1.15,
                    ease: "power4.out",
                    scrollTrigger: {
                        trigger: heading,
                        start: "top 82%",
                        once: true,
                    },
                });
            });

            /* ---------------------------------
           IMAGE MASK REVEALS
        --------------------------------- */

            const imageReveals = gsap.utils.toArray(".image-reveal");

            imageReveals.forEach((wrapper) => {
                gsap.fromTo(
                    wrapper,
                    {
                        clipPath: "inset(0 0 100% 0)",
                    },
                    {
                        clipPath: "inset(0 0 0% 0)",
                        duration: 1.4,
                        ease: "power3.inOut",
                        scrollTrigger: {
                            trigger: wrapper,
                            start: "top 82%",
                            once: true,
                        },
                    },
                );
            });
        });

        window.noireEditorialContext = ctx;
    }

    /* =====================================
       03. CLOSE MENU WITH ESCAPE
    ===================================== */

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
            menuToggle.focus();
        }
    });

    /* =====================================
       04. CLOSE MENU WHEN CLICKING OUTSIDE
    ===================================== */

    document.addEventListener("click", (event) => {
        const clickedInsideNavigation = navigation.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideNavigation && !clickedToggle) {
            closeMenu();
        }
    });

    /* =====================================
       05. RESPONSIVE NAVIGATION RESET
    ===================================== */

    const desktopQuery = window.matchMedia("(min-width: 769px)");

    desktopQuery.addEventListener("change", (event) => {
        if (event.matches) {
            closeMenu();
        }
    });

    /* =====================================
       06. FIXED HEADER & FOOTER CONTROLLER
    ===================================== */

    const header = document.querySelector("#header");
    const floatingFooter = document.querySelector("#floating-footer");

    const progressFill = document.querySelector("#scroll-progress-fill");
    const progressValue = document.querySelector("#scroll-progress-value");

    const backTopButton = document.querySelector("#footer-back-top");

    let scrollTicking = false;

    const updateScrollUI = () => {
        const scrollY = window.scrollY;

        const scrollHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        // Calculate scroll progress
        const progress =
            scrollHeight > 0
                ? Math.min(100, Math.max(0, (scrollY / scrollHeight) * 100))
                : 0;

        // Shared glass state
        const isScrolled = scrollY > 50;

        header?.classList.toggle("is-scrolled", isScrolled);

        floatingFooter?.classList.toggle("is-scrolled", isScrolled);

        // Progress bar
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        if (progressValue) {
            progressValue.textContent = `${Math.round(progress)
                .toString()
                .padStart(2, "0")}%`;
        }

        scrollTicking = false;
    };

    const requestScrollUpdate = () => {
        if (!scrollTicking) {
            scrollTicking = true;

            requestAnimationFrame(updateScrollUI);
        }
    };

    // Scroll listener
    window.addEventListener("scroll", requestScrollUpdate, {
        passive: true,
    });

    // Initial state
    updateScrollUI();

    /* =========================================
   PART 07 — HORIZONTAL COLLECTION
========================================= */

    function initHorizontalCollection() {
        const gsap = window.gsap;
        const ScrollTrigger = window.ScrollTrigger;

        if (!gsap || !ScrollTrigger) return;

        if (window.noireCollectionContext) {
            window.noireCollectionContext.revert();
        }

        const section = document.querySelector("#collection");
        const gallery = section?.querySelector(".collection-gallery");
        const track = section?.querySelector(".collection-track");
        const progressFill = section?.querySelector(
            ".collection-progress-fill",
        );
        const progressCount = section?.querySelector(
            ".collection-progress-count",
        );

        if (!section || !gallery || !track) return;

        const media = gsap.matchMedia();

        media.add(
            {
                desktop: "(min-width: 900px)",
                reduceMotion: "(prefers-reduced-motion: reduce)",
            },
            (context) => {
                const { desktop, reduceMotion } = context.conditions;

                if (reduceMotion || !desktop) {
                    // Native horizontal scrolling instead of a pinned animation.
                    gallery.style.overflowX = "auto";
                    track.style.width = "max-content";

                    const updateNativeProgress = () => {
                        const maxScroll =
                            gallery.scrollWidth - gallery.clientWidth;
                        const progress =
                            maxScroll > 0 ? gallery.scrollLeft / maxScroll : 0;

                        if (progressFill) {
                            gsap.set(progressFill, { scaleX: progress });
                        }
                    };

                    gallery.addEventListener("scroll", updateNativeProgress, {
                        passive: true,
                    });

                    updateNativeProgress();

                    return () => {
                        gallery.removeEventListener(
                            "scroll",
                            updateNativeProgress,
                        );
                        gallery.style.overflowX = "";
                        track.style.width = "";
                    };
                }

                const items = track.querySelectorAll(".collection-item");

                const totalProducts =
                    section.querySelectorAll(".collection-item").length;

                if (!desktop) {
                    // Native touch scrolling on mobile.
                    const updateMobileProgress = () => {
                        const maxScroll =
                            gallery.scrollWidth - gallery.clientWidth;

                        const progress =
                            maxScroll > 0 ? gallery.scrollLeft / maxScroll : 0;

                        if (progressFill) {
                            gsap.set(progressFill, {
                                scaleX: progress,
                            });
                        }

                        if (progressCount) {
                            const current = Math.min(
                                totalProducts,
                                Math.floor(progress * totalProducts) + 1,
                            );

                            progressCount.textContent = `0${current} — 0${totalProducts}`;
                        }
                    };

                    gallery.addEventListener("scroll", updateMobileProgress, {
                        passive: true,
                    });

                    updateMobileProgress();

                    return () => {
                        gallery.removeEventListener(
                            "scroll",
                            updateMobileProgress,
                        );
                    };
                }

                // Desktop: pinned horizontal gallery.
                gsap.set(track, {
                    x: 0,
                });

                gsap.set(progressFill, {
                    scaleX: 0,
                });

                const getDistance = () =>
                    Math.max(0, track.scrollWidth - gallery.clientWidth);

                const horizontalTween = gsap.to(track, {
                    x: () => -getDistance(),
                    ease: "none",
                    scrollTrigger: {
                        trigger: section,
                        start: "top top",
                        end: () => `+=${getDistance()}`,
                        pin: true,
                        pinSpacing: true,
                        scrub: 1,
                        anticipatePin: 1,
                        invalidateOnRefresh: true,

                        onUpdate: (self) => {
                            const progress = self.progress;

                            if (progressFill) {
                                gsap.set(progressFill, {
                                    scaleX: progress,
                                });
                            }

                            if (progressCount) {
                                const current = Math.min(
                                    totalProducts,
                                    Math.floor(progress * totalProducts) + 1,
                                );

                                progressCount.textContent = `0${current} — 0${totalProducts}`;
                            }
                        },
                    },
                });

                // Keep the tween reference available for debugging.
                window.noireCollectionTween = horizontalTween;
            },
        );

        window.noireCollectionContext = media;
    }

    /* =========================================
   PART 08 — NAVIGATION SCROLL TRACKING
========================================= */

    function initNavigationEffects() {
        if (!window.gsap || !window.ScrollTrigger) return;

        const { gsap, ScrollTrigger } = window;

        // Remove previous triggers if reinitialized.
        if (window.noireNavigationTriggers) {
            window.noireNavigationTriggers.forEach((trigger) => {
                trigger.kill();
            });
        }

        const navigationLinks = [
            ...document.querySelectorAll(".nav-link[href^='#']"),
        ];

        if (!navigationLinks.length) return;

        const sections = navigationLinks
            .map((link) => {
                const target = document.querySelector(
                    link.getAttribute("href"),
                );

                return target ? { link, target } : null;
            })
            .filter(Boolean);

        const setActiveLink = (activeLink) => {
            navigationLinks.forEach((link) => {
                const isActive = link === activeLink;

                link.classList.toggle("is-active", isActive);

                if (isActive) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        };

        const triggers = sections.map(({ link, target }) => {
            return ScrollTrigger.create({
                trigger: target,

                start: "top center",
                end: "bottom center",

                onEnter: () => setActiveLink(link),
                onEnterBack: () => setActiveLink(link),
            });
        });

        // Initial state.
        const initialLink =
            sections.find(({ target }) => target.id === "home")?.link ||
            sections[0].link;

        setActiveLink(initialLink);

        window.noireNavigationTriggers = triggers;

        return () => {
            triggers.forEach((trigger) => trigger.kill());

            navigationLinks.forEach((link) => {
                link.classList.remove("is-active");
                link.removeAttribute("aria-current");
            });
        };
    }

    /* =====================================
       07. BACK TO TOP
    ===================================== */

    if (backTopButton) {
        backTopButton?.addEventListener("click", () => {
            if (window.noireLenis) {
                window.noireLenis.scrollTo(0, {
                    duration: 1.5,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                });
            } else {
                window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                });
            }
        });
    }

    /* =====================================
       08. RESIZE UPDATE
    ===================================== */

    window.addEventListener("resize", requestScrollUpdate, {
        passive: true,
    });

    /* =====================================
       09. GSAP REGISTRATION
    ===================================== */

    if (!window.gsap) {
        console.warn("GSAP unavailable. Intro skipped.");

        document.querySelector("#preloader")?.remove();

        return;
    }

    const { gsap } = window;

    const hasScrollTrigger = !!window.ScrollTrigger;
    const hasSplitText = !!window.SplitText;

    if (hasScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    if (hasSplitText) {
        gsap.registerPlugin(SplitText);
    }

    /* =====================================
       10. ANIMATION ELEMENTS
    ===================================== */

    const preloader = document.querySelector("#preloader");

    const hero = document.querySelector("#home");
    const heroImage = document.querySelector(".hero-background img");
    const heroTitle = document.querySelector(".hero-title");

    const heroEyebrow = document.querySelector(".hero-eyebrow");
    const heroDescription = document.querySelector(".hero-description");
    const heroButton = document.querySelector(".hero-button");

    const heroTopline = document.querySelector(".hero-topline");
    const heroBottom = document.querySelector(".hero-bottom");

    const headerLogo = document.querySelector(".header .logo");
    const headerNavigation = document.querySelectorAll(".header .nav-link");
    const headerActions = document.querySelector(".header .header-actions");

    /* =====================================
       11. ASSET READINESS
    ===================================== */

    const waitForHeroImage = () => {
        if (!heroImage || heroImage.complete) {
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            heroImage.addEventListener("load", resolve, { once: true });
            heroImage.addEventListener("error", resolve, { once: true });
        });
    };

    const waitForAssets = async () => {
        await Promise.all([
            document.fonts?.ready || Promise.resolve(),
            waitForHeroImage(),
        ]);
    };

    /* =====================================
       12. PRELOADER ANIMATION
    ===================================== */

    const startIntro = async () => {
        if (!preloader || !hero) return;

        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        // Respect accessibility preferences.
        if (prefersReducedMotion) {
            preloader.remove();

            initHorizontalCollection();
            initScrollAnimations();

            initEditorialAnimations();

            initNavigationEffects();

            if (hasScrollTrigger) {
                ScrollTrigger.refresh();
            }

            return;
        }

        await waitForAssets();

        const preloaderLogo = preloader.querySelector(".preloader-logo");
        const preloaderSubtitle = preloader.querySelector(
            ".preloader-subtitle",
        );
        const preloaderLine = preloader.querySelector(".preloader-line-fill");

        const topPanel = preloader.querySelector(".preloader-panel-top");
        const bottomPanel = preloader.querySelector(".preloader-panel-bottom");

        const preloaderContent = preloader.querySelector(".preloader-content");

        const heroBackground = document.querySelector(".hero-background");
        const heroOverlay = document.querySelector(".hero-overlay");

        const heroWatermark = document.querySelector(".hero-watermark");

        // Set initial animation states.
        gsap.set(preloaderLogo, {
            y: 25,
            opacity: 0,
        });

        gsap.set(preloaderSubtitle, {
            y: 12,
            opacity: 0,
        });

        gsap.set(preloaderLine, {
            scaleX: 0,
            transformOrigin: "left center",
        });

        gsap.set(
            [
                heroEyebrow,
                heroDescription,
                heroButton,
                heroTopline,
                heroBottom,
                headerLogo,
                headerNavigation,
                headerActions,
            ],
            {
                opacity: 0,
                y: 25,
            },
        );

        gsap.set(heroWatermark, {
            opacity: 0,
            y: 60,
        });

        gsap.set(heroImage, {
            scale: 1.2,
            transformOrigin: "center center",
        });

        gsap.set(heroContentTarget(), {
            y: 35,
        });

        // Split headline into individual lines.
        let heroSplit = null;

        if (heroTitle && hasSplitText) {
            heroSplit = new SplitText(heroTitle, {
                type: "lines",
                linesClass: "hero-line",
                mask: "lines",
            });

            gsap.set(heroSplit.lines, {
                yPercent: 110,
            });
        } else if (heroTitle) {
            gsap.set(heroTitle, {
                opacity: 0,
                y: 50,
            });
        }

        // INTRO TIMELINE
        const introTimeline = gsap.timeline({
            defaults: {
                ease: "power3.out",
            },

            onComplete: () => {
                preloader.remove();

                initHorizontalCollection();
                initScrollAnimations();

                initEditorialAnimations();

                initNavigationEffects();

                ScrollTrigger.refresh();
            },
        });

        // Brand appearance
        introTimeline
            .to(preloaderLogo, {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: "power3.out",
            })

            .to(
                preloaderSubtitle,
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.6,
                },
                "-=0.4",
            )

            .to(
                preloaderLine,
                {
                    scaleX: 1,
                    duration: 0.9,
                    ease: "power2.inOut",
                },
                "-=0.15",
            )

            // Hold the brand briefly
            .to(
                preloaderContent,
                {
                    opacity: 0,
                    y: -20,
                    duration: 0.5,
                    ease: "power2.in",
                },
                "+=0.2",
            )

            // Open the curtain
            .to(
                topPanel,
                {
                    yPercent: -100,
                    duration: 1.3,
                    ease: "power4.inOut",
                },
                "-=0.1",
            )

            .to(
                bottomPanel,
                {
                    yPercent: 100,
                    duration: 1.3,
                    ease: "power4.inOut",
                },
                "<",
            )

            // Remove the curtain
            .to(
                preloader,
                {
                    backgroundColor: "rgba(8,8,7,0)",
                    duration: 0.2,
                },
                "<+=0.9",
            )

            // Hero image reveal
            .to(
                heroImage,
                {
                    scale: 1,
                    duration: 2,
                    ease: "power3.out",
                },
                "-=1.0",
            )

            // Hero content composition
            .to(
                heroContentTarget(),
                {
                    y: 0,
                    duration: 1.4,
                    ease: "power3.out",
                },
                "-=1.5",
            )

            // Hero eyebrow
            .to(
                heroEyebrow,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=1.45",
            )

            // Headline reveal
            .to(
                heroSplit ? heroSplit.lines : heroTitle,
                heroSplit
                    ? {
                          yPercent: 0,
                          duration: 1.25,
                          stagger: 0.16,
                          ease: "power4.out",
                      }
                    : {
                          opacity: 1,
                          y: 0,
                          duration: 1.2,
                          ease: "power4.out",
                      },
                "-=0.65",
            )

            // Description and CTA
            .to(
                heroDescription,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=0.65",
            )

            .to(
                heroButton,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=0.55",
            )

            // Navigation
            .to(
                headerLogo,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=1.0",
            )

            .to(
                headerNavigation,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    stagger: 0.08,
                },
                "-=0.65",
            )

            .to(
                headerActions,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                },
                "<",
            )

            // Hero details
            .to(
                heroTopline,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=0.55",
            )

            .to(
                heroBottom,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=0.55",
            )

            .to(
                heroWatermark,
                {
                    opacity: 1,
                    y: 0,
                    duration: 1.2,
                    ease: "power2.out",
                },
                "<",
            );

        // Store reference for future animation control.
        window.noireIntroTimeline = introTimeline;
    };

    // Returns the hero content container.
    function heroContentTarget() {
        return document.querySelector(".hero-content");
    }

    /* =====================================
       13. START INTRO
    ===================================== */

    startIntro().catch((error) => {
        console.error("NOIRÉ intro animation failed:", error);

        if (preloader) {
            preloader.remove();
        }
    });

    initLenis();
});
