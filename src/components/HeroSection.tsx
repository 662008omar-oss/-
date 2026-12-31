import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { profile, type FxMode } from '../data/profile';
import { ShaderPortraitRig } from './ShaderPortraitRig';

interface HeroSectionProps {
  fxMode: FxMode;
  scrollVelocityRef: React.MutableRefObject<number>;
}

export function HeroSection({ fxMode, scrollVelocityRef }: HeroSectionProps) {
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);

  // Drive kinetic skew & split directly on compositor transform via rAF (zero React rerenders)
  useEffect(() => {
    let rafId = 0;
    let smoothVel = 0;
    const tick = () => {
      smoothVel += (scrollVelocityRef.current - smoothVel) * 0.14;
      const clamped = Math.max(-14, Math.min(14, smoothVel * 0.35));
      if (line1Ref.current) {
        line1Ref.current.style.transform = `translate3d(${-clamped * 1.4}px, 0, 0) skewX(${-clamped * 0.55}deg)`;
      }
      if (line2Ref.current) {
        line2Ref.current.style.transform = `translate3d(${clamped * 1.4}px, 0, 0) skewX(${-clamped * 0.55}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [scrollVelocityRef]);

  return (
    <section
      id="hero"
      className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col justify-center px-5 pt-28 pb-20 md:px-10 lg:px-14"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Massive kinetic typography */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center gap-3 font-hud text-[11px] tracking-[0.2em] text-[#FF1E38] uppercase">
            <span>{profile.role}</span>
            <span aria-hidden="true" className="text-[#A1A1AA]">
              ·
            </span>
            <span className="font-ar text-xs font-semibold tracking-normal text-[#A1A1AA]">
              {profile.nameAr}
            </span>
          </div>

          <h1 className="font-display-wide text-[clamp(2.8rem,6.6vw,6.2rem)] font-black leading-[0.92] tracking-[-0.04em] text-[#F9FAFB]">
            <span
              ref={line1Ref}
              className="block will-change-transform"
            >
              {profile.nameLine1}
            </span>
            <span
              ref={line2Ref}
              className="block text-[#FF1E38] will-change-transform"
            >
              {profile.nameLine2}
            </span>
          </h1>

          <p className="max-w-xl text-base leading-[1.7] text-[#A1A1AA] md:text-lg">
            {profile.bio}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href="#work-deck"
              data-magnetic
              data-cursor="ENTER"
              className="btn-edge-sweep inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#FF1E38] px-7 py-3 text-sm font-bold text-white shadow-[0_0_30px_-4px_rgba(255,30,56,0.55)] transition-colors hover:bg-[#EF4444] whitespace-nowrap"
            >
              <span>Explore Work</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#builder"
              data-magnetic
              data-cursor="START"
              className="btn-edge-sweep hud-pill inline-flex min-h-[50px] items-center rounded-full px-7 py-3 text-sm font-semibold text-[#F9FAFB] transition-colors hover:border-[#FF1E38] whitespace-nowrap"
            >
              Start a project
            </a>
          </div>
        </motion.div>

        {/* Right: Real-time WebGL GLSL liquid & X-ray portrait rig */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center lg:col-span-5 lg:justify-end"
        >
          <ShaderPortraitRig fxMode={fxMode} />
        </motion.div>
      </div>

      {/* Kinetic crimson marquee ticker */}
      <div
        aria-hidden="true"
        className="mt-14 overflow-hidden border-y border-[#FF1E38]/22 bg-[#0d0205]/75 py-3"
      >
        <div className="anim-marquee flex items-center gap-10 font-hud text-[11px] font-semibold tracking-[0.22em] text-[#A1A1AA]">
          {[
            'GLSL SHADERS',
            'SANDA & KICKBOXING',
            'THREE.JS WEBGL',
            'GSAP SCROLLTRIGGER',
            'ENG. OMAR HEGAZY',
            '60FPS MOTION',
            'GLSL SHADERS',
            'SANDA & KICKBOXING',
            'THREE.JS WEBGL',
            'GSAP SCROLLTRIGGER',
            'ENG. OMAR HEGAZY',
            '60FPS MOTION',
          ].map((label, idx) => (
            <span key={idx} className="inline-flex items-center gap-10 whitespace-nowrap">
              <span className={idx % 2 === 0 ? 'text-[#F9FAFB]' : 'text-[#A1A1AA]'}>
                {label}
              </span>
              <span className="text-[#FF1E38]">//</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
