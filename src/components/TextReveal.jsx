import React, { useRef } from "react";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const TextReveal = ({ text, imageSrc, panelColor = "bg-red-600" }) => {
    const containerRef = useRef(null);

    const bgImageStyle = {
        backgroundImage: `url(${imageSrc})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
    };

    useGSAP(
        () => {
            const q = gsap.utils.selector(containerRef);

            const syncObj = { progress: 0 };

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top top",
                    end: () => (window.innerWidth < 768 ? "+=100%" : "+=150%"),
                    pin: true,
                    scrub: 1,
                },
            });

            tl.to(
                q(".top-panel"),
                {
                    yPercent: 100,
                    ease: "power2.inOut",
                },
                0
            );

            tl.to(
                q(".bottom-panel"),
                {
                    yPercent: -100,
                    ease: "power2.inOut",
                },
                0
            );

            tl.fromTo(
                q(".bg-image"),
                {
                    scale: 1.35,
                },
                {
                    scale: 1,
                    ease: "none",
                },
                0
            );

            tl.fromTo(
                q(".reveal-text"),
                {
                    y: 120,
                    scale: 0.9,
                },
                {
                    y: -120,
                    scale: 1,
                    ease: "none",
                },
                0
            );

            tl.to(
                syncObj,
                {
                    progress: 1,
                    duration: 0.25,
                    ease: "power2.inOut",

                    onUpdate: () => {
                        const topClip = 50 - syncObj.progress * 50;
                        const bottomClip = 50 + syncObj.progress * 50;

                        gsap.set(q(".text-mask"), {
                            clipPath: `polygon(
                                0% ${topClip}%,
                                100% ${topClip}%,
                                100% ${bottomClip}%,
                                0% ${bottomClip}%
                            )`,
                        });
                    },
                },
                0.4
            );
        },
        { scope: containerRef }
    );

    return (
        <section ref={containerRef} className="relative h-screen overflow-hidden bg-black">
            {/* Background Image */}
            <div className="bg-image absolute inset-0 z-0" style={bgImageStyle} />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/20 z-[1]" />

            {/* Panels */}
            <div
                className={`top-panel absolute left-0 right-0 ${panelColor} z-10`}
                style={{
                    top: "-50%",
                    height: "50%",
                }}
            />

            <div
                className={`bottom-panel absolute left-0 right-0 ${panelColor} z-10`}
                style={{
                    bottom: "-50%",
                    height: "50%",
                }}
            />

            {/* Text Reveal */}
            <div
                className="text-mask absolute inset-0 flex items-center justify-center pointer-events-none z-20"
                style={{
                    clipPath: "polygon(0% 50%,100% 50%,100% 50%,0% 50%)",
                }}
            >
                <h1
                    className="reveal-text font-black text-transparent select-none bg-clip-text"
                    style={{
                        ...bgImageStyle,
                        fontSize: "clamp(4rem, 12vw, 12rem)",
                        letterSpacing: "0.08em",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        willChange: "transform",
                    }}
                >
                    {text}
                </h1>
            </div>
        </section>
    );
};

export default TextReveal;
