/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'framer-motion';
import { AboutSection } from './components/AboutSection';
import { BootSequence } from './components/BootSequence';
import { ContactFooterSection } from './components/ContactFooterSection';
import { CustomCursor } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { SkillVaultSection } from './components/SkillVaultSection';
import { TelemetryEducationSection } from './components/TelemetryEducationSection';
import { TelemetryHud } from './components/TelemetryHud';
import { TopographicTerrain } from './components/TopographicTerrain';
import { WorkPortalSection } from './components/WorkPortalSection';
import type { FxMode } from './data/profile';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [bootDone, setBootDone] = useState(false);
  const [fxMode, setFxMode] = useState<FxMode>('ultra');
  const scrollVelocityRef = useRef(0);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', (e) => {
      scrollVelocityRef.current = e.velocity;
      ScrollTrigger.update();
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const toggleFx = () => {
    setFxMode((prev) => (prev === 'ultra' ? 'lite' : 'ultra'));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen bg-[#030102] text-[#F9FAFB] ${
          fxMode === 'lite' ? 'fx-lite' : ''
        }`}
      >
        {/* Living GLSL Topographic 3D Terrain Backdrop */}
        <TopographicTerrain
          fxMode={fxMode}
          scrollVelocityRef={scrollVelocityRef}
        />

        {/* Subtle film grain + scanlines + ambient crimson laser streaks */}
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-[5]"
        />
        <div
          aria-hidden="true"
          className="scanlines-overlay pointer-events-none fixed inset-0 z-[6]"
        />
        {fxMode === 'ultra' && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[7] overflow-hidden"
          >
            <div
              className="anim-laser-streak absolute top-[24%] left-0 h-px w-[48vw] bg-gradient-to-r from-transparent via-[#FF1E38]/75 to-transparent"
              style={{ '--streak-dur': '5.4s', '--streak-del': '0s' } as React.CSSProperties}
            />
            <div
              className="anim-laser-streak absolute top-[62%] left-0 h-px w-[42vw] bg-gradient-to-r from-transparent via-[#EF4444]/65 to-transparent"
              style={{ '--streak-dur': '6.8s', '--streak-del': '2.1s' } as React.CSSProperties}
            />
            <div
              className="anim-laser-streak absolute top-[84%] left-0 h-px w-[52vw] bg-gradient-to-r from-transparent via-[#FF1E38]/55 to-transparent"
              style={{ '--streak-dur': '7.6s', '--streak-del': '3.8s' } as React.CSSProperties}
            />
          </div>
        )}

        {/* Desktop magnetic contextual cursor */}
        <CustomCursor />

        {/* Interactive 3D WebGL Boot Sequence (skippable) */}
        {!bootDone && <BootSequence onComplete={() => setBootDone(true)} />}

        {/* Main Application */}
        <div className="relative z-10">
          <TelemetryHud fxMode={fxMode} onToggleFx={toggleFx} />
          <main>
            <HeroSection
              fxMode={fxMode}
              scrollVelocityRef={scrollVelocityRef}
            />
            <AboutSection />
            <SkillVaultSection />
            <WorkPortalSection />
            <TelemetryEducationSection />
            <ContactFooterSection />
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
