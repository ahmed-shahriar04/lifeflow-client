"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import useEntrance from "@/hooks/useEntrance";

const moods = [
  { name: "confused", message: "Psst... I think we took a wrong turn!", mouth: "M78 133 Q91 123 104 132" },
  { name: "happy", message: "Don't worry, hope is never lost.", mouth: "M77 125 Q91 148 105 125" },
  { name: "surprised", message: "You're one drop closer to the right place.", mouth: "M91 125 a8 9 0 1 0 .1 0 Z" },
  { name: "playful", message: "Let's get you back on track!", mouth: "M77 126 Q90 144 107 123" },
];

export default function LostMascot() {
  const entrance = useEntrance();
  const float = useRef(null);
  const drop = useRef(null);
  const shadow = useRef(null);
  const sparkle = useRef(null);
  const leftPupil = useRef(null);
  const rightPupil = useRef(null);
  const bounce = useRef(null);
  const [mood, setMood] = useState(0);

  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(float.current, { y: -9, rotation: 2, repeat: -1, yoyo: true, duration: 2.2, ease: "sine.inOut" });
      gsap.to(shadow.current, { scaleX: .8, opacity: .55, repeat: -1, yoyo: true, duration: 2.2, ease: "sine.inOut" });
      bounce.current = gsap.timeline({ paused: true })
        .to(drop.current, { y: -15, scale: 1.08, duration: .18, ease: "power2.out" })
        .to(drop.current, { y: 0, scale: 1, duration: .5, ease: "elastic.out(1, .55)" })
        .fromTo(sparkle.current, { rotate: -15, scale: .9 }, { rotate: 0, scale: 1, duration: .5, ease: "back.out(2)", immediateRender: false }, 0);
      return () => { bounce.current = null; };
    });

    motion.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const pupils = [leftPupil.current, rightPupil.current];
      const tween = pupils.map((pupil) => ({
        x: gsap.quickTo(pupil, "x", { duration: .28, ease: "power2.out" }),
        y: gsap.quickTo(pupil, "y", { duration: .28, ease: "power2.out" }),
      }));

      function track(event) {
        const box = drop.current.getBoundingClientRect();
        const dx = event.clientX - box.left - box.width / 2;
        const dy = event.clientY - box.top - box.height * .53;
        const distance = Math.max(60, Math.hypot(dx, dy));
        for (const { x, y } of tween) {
          x(5.5 * dx / distance);
          y(5.5 * dy / distance);
        }
      }

      function center() {
        for (const { x, y } of tween) { x(0); y(0); }
      }

      window.addEventListener("pointermove", track, { passive: true });
      window.addEventListener("blur", center);
      document.addEventListener("pointerleave", center);
      return () => {
        window.removeEventListener("pointermove", track);
        window.removeEventListener("blur", center);
        document.removeEventListener("pointerleave", center);
      };
    });
    return () => motion.revert();
  }, []);

  function interact() {
    setMood((current) => (current + 1) % moods.length);
    bounce.current?.restart();
  }

  return (
    <div className="lost-illustration" ref={entrance}>
      <p className="lost-speech" aria-live="polite">
        <span key={mood}>{moods[mood].message}</span>
      </p>
      <div className="lost-digits">
        <svg className="lost-trail" viewBox="0 0 720 240" fill="none" aria-hidden="true" preserveAspectRatio="none">
          <path d="M15 176c62 48 142 21 169-9M543 80c60-51 123-49 163 6" stroke="currentColor" strokeDasharray="5 9" strokeWidth="2" />
        </svg>
        <span className="lost-four" aria-hidden="true">4</span>
        <div className="lost-character">
          <span className="lost-shadow" ref={shadow} aria-hidden="true" />
          <svg className="lost-sparkles" ref={sparkle} viewBox="0 0 260 220" aria-hidden="true">
            <path d="M25 55q1-10 10-12-9-1-10-11-2 10-11 11 9 2 11 12Z" fill="var(--landing-link-color)" />
            <path d="M229 71q1-11 12-13-11-1-12-12-2 11-13 12 11 2 13 13Z" fill="#d92519" />
            <circle cx="34" cy="142" r="4" fill="#d92519" />
            <circle cx="227" cy="141" r="4" fill="var(--landing-link-color)" />
          </svg>
          <div ref={float} className="lost-float">
            <button ref={drop} type="button" className="lost-mascot" aria-label="Play with the little blood drop" data-mood={moods[mood].name}
              onClick={interact}>
              <svg viewBox="0 0 180 194" aria-hidden="true">
                <path d="M96 15c-19 24-64 68-64 109a62 62 0 1 0 124 0c0-40-41-86-60-109Z" fill="#9c211a" />
                <path d="M86 8c-19 24-64 68-64 109a62 62 0 1 0 124 0C146 77 105 31 86 8Z" fill="#d92519" />
                <path d="M76 36c-17 20-34 44-40 67" fill="none" stroke="#ff8d83" strokeWidth="8" strokeLinecap="round" />
                <ellipse cx="62" cy="109" rx="13" ry="15" fill="#fff9f4" />
                <ellipse cx="113" cy="109" rx="13" ry="15" fill="#fff9f4" />
                <circle ref={leftPupil} cx="63" cy="110" r="5.8" fill="#252925" />
                <circle ref={rightPupil} cx="112" cy="110" r="5.8" fill="#252925" />
                <ellipse cx="53" cy="130" rx="8" ry="4.5" fill="#ff8f9d" />
                <ellipse cx="124" cy="130" rx="8" ry="4.5" fill="#ff8f9d" />
                {moods.map(({ name, mouth }, index) => (
                  <path key={name} d={mouth} className={index === mood ? "lost-mouth lost-mouth-current" : "lost-mouth"}
                    fill="none" stroke="#62211d" strokeWidth="3.5" strokeLinecap="round" />
                ))}
              </svg>
            </button>
          </div>
        </div>
        <span className="lost-four" aria-hidden="true">4</span>
      </div>
      <p className="lost-hint">Click the little blood drop!</p>
    </div>
  );
}
