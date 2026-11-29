/* =========================================
   NOIRÉ — THE ART OF LUXURY
   Main JavaScript

   Architecture:
   01. Configuration & DOM
   02. Utilities
   03. Navigation
   04. Header & Floating Footer
   05. Back To Top
   06. Lenis Smooth Scroll
   07. Horizontal Collection
   08. ScrollTrigger Storytelling
   09. Editorial Typography & Image Reveals
   10. Navigation Scroll Tracking
   11. Asset Readiness
   12. Preloader & Hero Intro
   13. Application Initialization
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    /* =========================================
       01. CONFIGURATION & DOM ELEMENTS
    ========================================= */

    const CONFIG = {
        desktopBreakpoint: 900,
        headerScrollThreshold: 50,
        lenisDuration: 1.15,
    };

    const SELECTORS = {
        preloader: "#preloader",
        header: "#header",
        navigation: "#navigation",
        menuToggle: "#menu-toggle",
        closeMenu: "#close-menu",
        floatingFooter: "#floating-footer",
        collection: "#collection",
        hero: "#home",
    };

    const elements = {
        year: document.querySelector("#year"),

        // Navigation
        menuToggle: document.querySelector(SELECTORS.menuToggle),
        closeMenu: document.querySelector(SELECTORS.closeMenu),
        navigation: document.querySelector(SELECTORS.navigation),
        navLinks: document.querySelectorAll(".nav-link"),

        // Header and footer
        header: document.querySelector(SELECTORS.header),
        floatingFooter: document.querySelector(SELECTORS.floatingFooter),
        progressFill: document.querySelector("#scroll-progress-fill"),
        progressValue: document.querySelector("#scroll-progress-value"),
        backTopButton: document.querySelector("#footer-back-top"),

        // Intro
        preloader: document.querySelector(SELECTORS.preloader),
        hero: document.querySelector(SELECTORS.hero),
        heroImage: document.querySelector(".hero-background img"),
        heroTitle: document.querySelector(".hero-title"),
    };

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const SplitText = window.SplitText;

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    );

    const desktopQuery = window.matchMedia(
        `(min-width: ${CONFIG.desktopBreakpoint}px)`,
    );

    /* =========================================
       02. SHARED UTILITIES
    ========================================= */

    // Return all existing elements from a collection.
    const existingElements = (collection) => {
        return Array.from(collection).filter(Boolean);
    };

    // Safely refresh ScrollTrigger after layout changes.
    const refreshScrollTrigger = () => {
        if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh();
        }
    };

    // Shared animation initialization.
    const registerGSAPPlugins = () => {
        if (!gsap) return;

        const plugins = [];

        if (ScrollTrigger) plugins.push(ScrollTrigger);
        if (SplitText) plugins.push(SplitText);

        if (plugins.length) {
            gsap.registerPlugin(...plugins);
        }
    };

    // Returns the hero content container.
    function heroContentTarget() {
        return document.querySelector(".hero-content");
    }

    /* =========================================
       03. CURRENT YEAR
    ========================================= */

    const initCurrentYear = () => {
        if (elements.year) {
            elements.year.textContent = new Date().getFullYear();
        }
    };

    /* =========================================
       04. MOBILE NAVIGATION
    ========================================= */

    const initNavigation = () => {
        const { menuToggle, navigation, navLinks } = elements;

        // Navigation is optional. Other modules should still work without it.
        if (!menuToggle || !navigation) return;

        const closeMenu = () => {
            menuToggle.classList.remove("is-open");
            navigation.classList.remove("is-open");
            header.classList.remove("is-open");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");
        };

        const openMenu = () => {
            menuToggle.classList.add("is-open");
            navigation.classList.add("is-open");
            header.classList.add("is-open");

            menuToggle.setAttribute("aria-expanded", "true");
            menuToggle.setAttribute("aria-label", "Close navigation");
        };

        // Toggle menu.
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Close after selecting a navigation link.
        navLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        // Close with Escape and return focus to the toggle.
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;

            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
                menuToggle.focus();
            }
        });

        // Close when clicking outside the menu.
        document.addEventListener("click", (event) => {
            const clickedInsideNavigation = navigation.contains(event.target);
            const clickedToggle = menuToggle.contains(event.target);

            if (!clickedInsideNavigation && !clickedToggle) {
                closeMenu();
            }
        });

        // Reset menu when switching to desktop layout.
        desktopQuery.addEventListener("change", (event) => {
            if (event.matches) {
                closeMenu();
            }
        });
    };

    /* =========================================
       05. HEADER & FLOATING FOOTER
    ========================================= */

    const initScrollUI = () => {
        const { header, floatingFooter, progressFill, progressValue } =
            elements;

        let scrollTicking = false;

        const updateScrollUI = () => {
            const scrollY = window.scrollY;

            const scrollHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            // Calculate page scroll percentage.
            const progress =
                scrollHeight > 0
                    ? Math.min(100, Math.max(0, (scrollY / scrollHeight) * 100))
                    : 0;

            // Apply the shared scrolled state.
            const isScrolled = scrollY > CONFIG.headerScrollThreshold;

            header?.classList.toggle("is-scrolled", isScrolled);
            floatingFooter?.classList.toggle("is-scrolled", isScrolled);

            // Update progress bar.
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }

            // Update percentage label.
            if (progressValue) {
                progressValue.textContent = `${Math.round(progress).toString().padStart(2, "0")}%`;
            }

            scrollTicking = false;
        };

        // Avoid running layout calculations on every scroll event.
        const requestScrollUpdate = () => {
            if (scrollTicking) return;

            scrollTicking = true;
            requestAnimationFrame(updateScrollUI);
        };

        window.addEventListener("scroll", requestScrollUpdate, {
            passive: true,
        });

        window.addEventListener("resize", requestScrollUpdate, {
            passive: true,
        });

        // Initial state.
        updateScrollUI();

        // Expose the updater for debugging or future use.
        window.noireUpdateScrollUI = requestScrollUpdate;
    };

    /* =========================================
       06. BACK TO TOP
    ========================================= */

    const initBackToTop = () => {
        const button = elements.backTopButton;

        if (!button) return;

        button.addEventListener("click", () => {
            if (window.noireLenis) {
                window.noireLenis.scrollTo(0, {
                    duration: 1.5,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                });
            } else {
                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion.matches
                        ? "instant"
                        : "smooth",
                });
            }
        });
    };

    /* =========================================
       07. LENIS SMOOTH SCROLL
    ========================================= */

    const initLenis = () => {
        // Native scrolling is used when dependencies are unavailable.
        if (!window.Lenis || !gsap || !ScrollTrigger) {
            console.warn(
                "NOIRÉ: Lenis or GSAP unavailable. Using native scrolling.",
            );
            return;
        }

        // Respect accessibility preferences.
        if (prefersReducedMotion.matches) return;

        // Avoid duplicate instances.
        if (window.noireLenis) return;

        const lenis = new window.Lenis({
            duration: CONFIG.lenisDuration,
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.9,
            touchMultiplier: 1.2,
            anchors: true,
            autoRaf: false,
        });

        // Synchronize Lenis with ScrollTrigger.
        lenis.on("scroll", ScrollTrigger.update);

        // Use GSAP ticker as the single animation loop.
        const updateLenis = (time) => {
            lenis.raf(time * 1000);
        };

        gsap.ticker.add(updateLenis);

        // Keep scroll timing consistent.
        gsap.ticker.lagSmoothing(0);

        // Store references for future control.
        window.noireLenis = lenis;
        window.noireLenisTicker = updateLenis;

        console.log("NOIRÉ — Lenis initialized");
    };

    /* =========================================
       08. HORIZONTAL COLLECTION
    ========================================= */

    const initHorizontalCollection = () => {
        if (!gsap || !ScrollTrigger) return;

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

        // Remove a previous instance before rebuilding.
        window.noireCollectionContext?.revert();

        const totalProducts =
            section.querySelectorAll(".collection-item").length;

        const media = gsap.matchMedia();

        media.add(
            {
                desktop: `(min-width: ${CONFIG.desktopBreakpoint}px)`,
                reduceMotion: "(prefers-reduced-motion: reduce)",
            },
            (context) => {
                const { desktop, reduceMotion } = context.conditions;

                /* ---------------------------------
                   MOBILE / REDUCED MOTION
                --------------------------------- */

                if (!desktop || reduceMotion) {
                    // Use native horizontal scrolling.
                    gallery.style.overflowX = "auto";
                    track.style.width = "max-content";

                    const updateNativeProgress = () => {
                        const maxScroll =
                            gallery.scrollWidth - gallery.clientWidth;

                        const progress =
                            maxScroll > 0 ? gallery.scrollLeft / maxScroll : 0;

                        if (progressFill) {
                            gsap.set(progressFill, {
                                scaleX: progress,
                            });
                        }

                        if (progressCount && totalProducts > 0) {
                            const current = Math.min(
                                totalProducts,
                                Math.floor(progress * totalProducts) + 1,
                            );

                            progressCount.textContent = `0${current} — 0${totalProducts}`;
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

                /* ---------------------------------
                   DESKTOP — PINNED HORIZONTAL SCROLL
                --------------------------------- */

                gsap.set(track, { x: 0 });

                if (progressFill) {
                    gsap.set(progressFill, {
                        scaleX: 0,
                        transformOrigin: "left center",
                    });
                }

                // Distance the track must travel.
                const getDistance = () => {
                    return Math.max(0, track.scrollWidth - gallery.clientWidth);
                };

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

                            if (progressCount && totalProducts > 0) {
                                const current = Math.min(
                                    totalProducts,
                                    Math.floor(progress * totalProducts) + 1,
                                );

                                progressCount.textContent = `0${current} — 0${totalProducts}`;
                            }
                        },
                    },
                });

                window.noireCollectionTween = horizontalTween;
            },
        );

        window.noireCollectionContext = media;

        console.log("NOIRÉ — Horizontal collection initialized");
    };

    /* =========================================
       09. SCROLLTRIGGER STORYTELLING
    ========================================= */

    const initScrollAnimations = () => {
        if (!gsap || !ScrollTrigger) return;

        // Remove previous animation instances.
        window.noireScrollAnimations?.revert();

        const media = gsap.matchMedia();

        media.add(
            {
                reduceMotion: "(prefers-reduced-motion: reduce)",
                desktop: `(min-width: ${CONFIG.desktopBreakpoint}px)`,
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
                   02. STORY — IMAGE MOVEMENT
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

                // Reveal story text.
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
                   03. CAMPAIGN — PINNED CINEMA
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
                   04. CRAFT — IMAGE REVEAL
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

                // Craft feature list.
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
                   05. CONTACT — FINAL REVEAL
                --------------------------------- */

                const contact = document.querySelector("#contact");

                const contactElements =
                    contact?.querySelectorAll("p, a, button");

                if (contact && contactElements?.length) {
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
            },
        );

        window.noireScrollAnimations = media;

        console.log("NOIRÉ — Scroll storytelling initialized");
    };

    /* =========================================
       10. EDITORIAL TYPOGRAPHY & IMAGE REVEALS
    ========================================= */

    const initEditorialAnimations = () => {
        if (!gsap || !ScrollTrigger || !SplitText) {
            console.warn(
                "NOIRÉ: SplitText unavailable. Editorial animations skipped.",
            );
            return;
        }

        if (prefersReducedMotion.matches) return;

        // Clean up previous instance.
        window.noireEditorialContext?.revert();

        const splits = [];

        const ctx = gsap.context(() => {
            /* ---------------------------------
               EDITORIAL HEADINGS
            --------------------------------- */

            const headings = gsap.utils.toArray("[data-editorial-title]");

            headings.forEach((heading) => {
                const split = new SplitText(heading, {
                    type: "lines",
                    linesClass: "editorial-line",
                    mask: "lines",
                });

                splits.push(split);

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

        // Revert both GSAP animations and SplitText DOM changes.
        window.noireEditorialContext = {
            revert() {
                ctx.revert();

                splits.forEach((split) => {
                    split.revert();
                });
            },
        };

        console.log("NOIRÉ — Editorial animations initialized");
    };

    /* =========================================
       11. NAVIGATION SCROLL TRACKING
    ========================================= */

    const initNavigationEffects = () => {
        if (!gsap || !ScrollTrigger) return;

        // Kill previously registered triggers.
        if (window.noireNavigationTriggers) {
            window.noireNavigationTriggers.forEach((trigger) => {
                trigger.kill();
            });
        }

        const navigationLinks = [
            ...document.querySelectorAll(".nav-link[href^='#']"),
        ];

        if (!navigationLinks.length) return;

        // Connect navigation links to existing sections.
        const sections = navigationLinks
            .map((link) => {
                const target = document.querySelector(
                    link.getAttribute("href"),
                );

                return target ? { link, target } : null;
            })
            .filter(Boolean);

        if (!sections.length) return;

        // Only one link should be active at a time.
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

        // Create one trigger per section.
        const triggers = sections.map(({ link, target }) => {
            return ScrollTrigger.create({
                trigger: target,
                start: "top center",
                end: "bottom center",

                onEnter: () => setActiveLink(link),
                onEnterBack: () => setActiveLink(link),
            });
        });

        // Set the initial active link.
        const initialLink =
            sections.find(({ target }) => target.id === "home")?.link ||
            sections[0].link;

        setActiveLink(initialLink);

        window.noireNavigationTriggers = triggers;

        console.log("NOIRÉ — Navigation tracking initialized");
    };

    /* =========================================
       12. ASSET READINESS
    ========================================= */

    const waitForHeroImage = () => {
        const image = elements.heroImage;

        if (!image || image.complete) {
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
        });
    };

    const waitForAssets = async () => {
        await Promise.all([
            document.fonts?.ready || Promise.resolve(),
            waitForHeroImage(),
        ]);
    };

    // Refresh after images finish loading.
    // This is registered only after all animation modules are initialized.
    const initAssetRefresh = () => {
        if (!ScrollTrigger) return;

        window.addEventListener("load", refreshScrollTrigger, { once: true });

        document.querySelectorAll("img").forEach((image) => {
            if (!image.complete) {
                image.addEventListener("load", refreshScrollTrigger, {
                    once: true,
                });
            }
        });
    };

    /* =========================================
       13. APPLICATION ANIMATIONS
    ========================================= */

    let pageAnimationsInitialized = false;

    const initPageAnimations = () => {
        // Avoid duplicate ScrollTriggers and listeners.
        if (pageAnimationsInitialized) return;

        pageAnimationsInitialized = true;

        /*
         IMPORTANT:
         Register pinned sections in document order.

         Collection must be registered before Campaign.
         This helps prevent pin-spacing jumps between sections.
        */

        initHorizontalCollection();
        initScrollAnimations();
        initEditorialAnimations();
        initNavigationEffects();

        // One centralized refresh after all triggers exist.
        requestAnimationFrame(() => {
            refreshScrollTrigger();
        });

        // Refresh again when remaining images load.
        initAssetRefresh();

        console.log("NOIRÉ — Page animations initialized");
    };

    /* =========================================
       14. PRELOADER & HERO INTRO
    ========================================= */

    const startIntro = async () => {
        const preloader = elements.preloader;
        const hero = elements.hero;

        // No preloader or hero? Initialize the page without an intro.
        if (!preloader || !hero || !gsap) {
            preloader?.remove();
            initPageAnimations();
            return;
        }

        // Reduced motion: skip the intro.
        if (prefersReducedMotion.matches) {
            preloader.remove();
            initPageAnimations();
            return;
        }

        // Wait for fonts and the main hero image.
        await waitForAssets();

        const preloaderLogo = preloader.querySelector(".preloader-logo");
        const preloaderSubtitle = preloader.querySelector(
            ".preloader-subtitle",
        );

        const preloaderLine = preloader.querySelector(".preloader-line-fill");

        const preloaderContent = preloader.querySelector(".preloader-content");

        const topPanel = preloader.querySelector(".preloader-panel-top");

        const bottomPanel = preloader.querySelector(".preloader-panel-bottom");

        const heroImage = elements.heroImage;
        const heroTitle = elements.heroTitle;

        const heroEyebrow = document.querySelector(".hero-eyebrow");
        const heroDescription = document.querySelector(".hero-description");
        const heroButton = document.querySelector(".hero-button");

        const heroTopline = document.querySelector(".hero-topline");
        const heroBottom = document.querySelector(".hero-bottom");
        const heroWatermark = document.querySelector(".hero-watermark");

        const headerLogo = document.querySelector(".header .logo");
        const headerNavigation = document.querySelectorAll(".header .nav-link");

        const headerActions = document.querySelector(".header .header-actions");

        const heroContent = heroContentTarget();

        /* ---------------------------------
           INITIAL ANIMATION STATES
        --------------------------------- */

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

        // Hide hero and header elements before the reveal.
        gsap.set(
            existingElements([
                heroEyebrow,
                heroDescription,
                heroButton,
                heroTopline,
                heroBottom,
                headerLogo,
                headerActions,
                ...headerNavigation,
            ]),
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

        gsap.set(heroContent, {
            y: 35,
        });

        /* ---------------------------------
           HEADLINE SPLIT
        --------------------------------- */

        let heroSplit = null;

        if (heroTitle && SplitText) {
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

        /* ---------------------------------
           INTRO TIMELINE
        --------------------------------- */

        const introTimeline = gsap.timeline({
            defaults: {
                ease: "power3.out",
            },

            onComplete: () => {
                // Remove the preloader after the reveal.
                preloader.remove();

                // Start all scroll animations in the correct order.
                initPageAnimations();
            },
        });

        // 01 — Brand appearance.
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

            // 02 — Brief brand hold.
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

            // 03 — Open the curtain.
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

            .to(
                preloader,
                {
                    backgroundColor: "rgba(8,8,7,0)",
                    duration: 0.2,
                },
                "<+=0.9",
            )

            // 04 — Hero image reveal.
            .to(
                heroImage,
                {
                    scale: 1,
                    duration: 2,
                    ease: "power3.out",
                },
                "-=1.0",
            )

            // 05 — Hero content.
            .to(
                heroContent,
                {
                    y: 0,
                    duration: 1.4,
                    ease: "power3.out",
                },
                "-=1.5",
            )

            .to(
                heroEyebrow,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                },
                "-=1.45",
            )

            // 06 — Headline reveal.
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

            // 07 — Description and CTA.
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

            // 08 — Navigation.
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

            // 09 — Final hero details.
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

        // Store timeline for debugging or future controls.
        window.noireIntroTimeline = introTimeline;
    };

    /* =========================================
       15. START APPLICATION
    ========================================= */

    const initApplication = () => {
        console.log("NOIRÉ — Application starting");

        // Basic interface modules work independently of GSAP.
        initCurrentYear();
        initNavigation();
        initScrollUI();
        initBackToTop();

        // Register available animation plugins.
        registerGSAPPlugins();

        // Smooth scrolling starts before the intro completes.
        initLenis();

        // Start the preloader and hero animation.
        startIntro().catch((error) => {
            console.error("NOIRÉ intro animation failed:", error);

            // Never leave the visitor behind a failed preloader.
            elements.preloader?.remove();

            // Restore a usable page even if the intro fails.
            initPageAnimations();
        });
    };

    /* =========================================
       16. RUN
    ========================================= */

    initApplication();
});
