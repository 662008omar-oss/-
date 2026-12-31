import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { vaultSlabs } from '../data/profile';

gsap.registerPlugin(ScrollTrigger);

export function SkillVaultSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const slabRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const total = vaultSlabs.length;

      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=240%',
        pin: true,
        scrub: 0.7,
        onUpdate: (self) => {
          const p = self.progress;
          const current = Math.min(total - 1, Math.floor(p * total));
          setActiveIndex((prev) => (prev === current ? prev : current));

          slabRefs.current.forEach((el, idx) => {
            if (!el) return;
            const center = idx / (total - 1 || 1);
            const delta = idx - p * (total - 1);
            const absDelta = Math.abs(delta);

            const y = delta * 132;
            const z = -absDelta * 140;
            const rotateX = 14 + delta * 10;
            const rotateZ = -8 + delta * 5;
            const scale = Math.max(0.8, 1 - absDelta * 0.085);
            const blur = Math.min(5, Math.max(0, (absDelta - 0.35) * 3.8));
            const opacity = Math.max(0.24, 1 - absDelta * 0.36);

            // Prevent unused variable warning while maintaining clear depth distribution
            void center;

            gsap.set(el, {
              y,
              z,
              rotateX,
              rotateZ,
              scale,
              opacity,
              filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none',
              zIndex: 40 - Math.round(absDelta * 10),
            });
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="vault"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden px-5 py-20 md:px-10"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        {/* Left info rail */}
        <div className="space-y-6 lg:col-span-5">
          <div className="font-hud text-[11px] font-semibold tracking-[0.22em] text-[#FF1E38]">
            03 / ISOMETRIC SKILL VAULT
          </div>
          <h2 className="font-display-wide text-[clamp(2rem,4.5vw,3.6rem)] font-black leading-[1.02] tracking-[-0.03em] text-[#F9FAFB]">
            Four slabs of mastery.
          </h2>
          <p className="max-w-md text-sm leading-[1.75] text-[#A1A1AA]">
            Scroll to fan out the 3D isometric vault — locking laser brackets onto each discipline from shader craft to combat focus.
          </p>

          <div className="space-y-2.5 pt-2">
            {vaultSlabs.map((slab, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={slab.id}
                  className={`flex items-baseline justify-between border-b pb-3 transition-colors duration-200 ${
                    isActive
                      ? 'border-[#FF1E38] text-[#F9FAFB]'
                      : 'border-white/10 text-[#A1A1AA]'
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`font-hud text-xs font-bold ${
                        isActive ? 'text-[#FF1E38]' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {slab.index}
                    </span>
                    <span className="font-display-wide text-sm font-extrabold tracking-wide">
                      {slab.label}
                    </span>
                  </div>
                  <span className="font-ar text-[11px] text-[#A1A1AA]">
                    {slab.arabicAccent}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right pinned 3D stage with 4 glass slabs */}
        <div
          className="relative flex h-[440px] items-center justify-center sm:h-[500px] lg:col-span-7"
          style={{ perspective: '1300px' }}
        >
          {vaultSlabs.map((slab, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={slab.id}
                ref={(el) => {
                  slabRefs.current[idx] = el;
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `translate3d(0, ${idx * 96}px, ${-idx * 90}px) rotateX(18deg) rotateZ(-8deg)`,
                }}
                className={`slab-glass absolute w-full max-w-[490px] rounded-2xl p-6 md:p-7 will-change-transform ${
                  isActive
                    ? 'border-[#FF1E38]/85 shadow-[0_0_48px_-12px_rgba(255,30,56,0.58),0_28px_60px_-24px_rgba(0,0,0,0.95)]'
                    : ''
                }`}
              >
                {/* Laser corner brackets locking onto active card */}
                {isActive && (
                  <>
                    <span aria-hidden="true" className="pointer-events-none absolute -top-1.5 -left-1.5 h-5 w-5 border-t-2 border-l-2 border-[#FF1E38]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -top-1.5 -right-1.5 h-5 w-5 border-t-2 border-r-2 border-[#FF1E38]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-5 w-5 border-b-2 border-l-2 border-[#FF1E38]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-5 w-5 border-b-2 border-r-2 border-[#FF1E38]" />
                  </>
                )}

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-hud text-xs font-bold text-[#FF1E38]">
                      {slab.index}
                    </span>
                    <h3 className="font-display-wide text-lg font-black tracking-tight text-[#F9FAFB]">
                      {slab.label}
                    </h3>
                  </div>
                  <span className="font-ar text-[11px] font-semibold text-[#A1A1AA]">
                    {slab.arabicAccent}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {slab.description}
                </p>

                {/* Live micro-UI preview per slab */}
                <div className="mt-4 overflow-hidden rounded-xl border border-[#FF1E38]/22 bg-[#030102] p-3.5 font-hud text-[11px]">
                  {slab.microType === 'code' || slab.microType === 'terminal' ? (
                    <div className="space-y-1">
                      {slab.lines.map((line, lIdx) => (
                        <div key={lIdx} className="truncate text-[#F9FAFB]/85">
                          <span className="mr-2.5 text-[#FF1E38]/70">{lIdx + 1}</span>
                          <span>{line}</span>
                          {lIdx === slab.lines.length - 1 && (
                            <span className="anim-hud-blink ml-1 inline-block h-3 w-1.5 bg-[#FF1E38] align-middle" />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {slab.lines.map((line) => (
                        <div
                          key={line}
                          className="rounded-lg border border-[#FF1E38]/20 bg-[#120407] px-3 py-2 text-[10px] font-semibold text-[#F9FAFB]"
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-[#A1A1AA]">
                  {slab.tags.map((tag, tIdx) => (
                    <span key={tag} className="inline-flex items-center gap-2.5">
                      <span>{tag}</span>
                      {tIdx < slab.tags.length - 1 && (
                        <span aria-hidden="true" className="text-[#FF1E38]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
