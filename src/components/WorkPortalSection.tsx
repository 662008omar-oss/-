import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { profile, projectDeck, type ProjectDeckItem } from '../data/profile';

function PreviewCanvas({
  variant,
  isPaused,
}: {
  variant: ProjectDeckItem['variant'];
  isPaused: boolean;
}) {
  const bars = [44, 78, 56, 94, 68, 86, 52, 90, 62, 82];

  return (
    <div
      className={`relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden bg-[#050103] p-4 ${
        isPaused ? 'preview-paused' : ''
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#FF1E38]/18 pb-2 font-hud text-[10px] text-[#A1A1AA]">
        <span>{variant === 'shader' ? 'liquid.glsl' : variant === 'combat' ? 'round-hud.ts' : 'cohort.ui'}</span>
        <span className="text-[#FF1E38]">{isPaused ? 'PAUSED' : 'LIVE 60FPS'}</span>
      </div>

      {variant === 'shader' && (
        <div className="relative my-3 flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#FF1E38]/28 bg-[#0e0305]">
          <div className="anim-hud-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#FF1E38]/40 to-transparent" />
          <div className="font-display-wide text-2xl font-black tracking-tight text-white">
            OMH <span className="text-[#FF1E38]">GLSL</span>
          </div>
        </div>
      )}

      {variant === 'combat' && (
        <div className="my-3 flex flex-1 items-end justify-between gap-1.5 rounded-xl border border-[#FF1E38]/20 bg-[#0b0204] p-3">
          {bars.map((h, i) => (
            <div
              key={i}
              style={
                {
                  height: `${h}%`,
                  '--bar-dur': `${1.2 + (i % 4) * 0.3}s`,
                  '--bar-del': `${i * 0.1}s`,
                } as React.CSSProperties
              }
              className="anim-bar-wave flex-1 rounded-t bg-gradient-to-t from-[#3B070C] via-[#DC2626] to-[#FF1E38]"
            />
          ))}
        </div>
      )}

      {variant === 'lms' && (
        <div className="my-3 flex flex-1 flex-col justify-center gap-2.5">
          {[92, 78, 66].map((w, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between font-hud text-[9px] text-[#A1A1AA]">
                <span>MODULE 0{i + 1}</span>
                <span className="text-[#FF1E38]">{w}%</span>
              </div>
              <div className="relative h-1.5 overflow-hidden rounded-full bg-[#1a0509]">
                <div className="h-full bg-[#FF1E38]" style={{ width: `${w}%` }} />
                <div className="anim-hud-sweep absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="font-hud text-[10px] text-[#A1A1AA]">
        {isPaused ? 'KEYFRAMES FROZEN' : 'COMPOSITOR STREAM'}
      </div>
    </div>
  );
}

function TiltProjectCard({
  project,
  isPaused,
  onOpen,
}: {
  project: ProjectDeckItem;
  isPaused: boolean;
  onOpen: (p: ProjectDeckItem) => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
  };

  const resetTilt = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      data-cursor="VIEW"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
      onClick={() => onOpen(project)}
      className="slab-glass group flex h-full flex-col overflow-hidden rounded-3xl text-left transition-transform duration-200 ease-out hover:border-[#FF1E38]/65 cursor-pointer will-change-transform"
    >
      <div className="h-52 w-full border-b border-[#FF1E38]/18">
        <PreviewCanvas variant={project.variant} isPaused={isPaused} />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div>
          <div className="flex items-center justify-between font-hud text-[11px]">
            <span className="font-bold text-[#FF1E38]">
              {project.index} · {project.category}
            </span>
            <span className="text-[#A1A1AA]">{project.year}</span>
          </div>
          <h3 className="mt-2 font-display-wide text-xl font-black text-[#F9FAFB] transition-colors group-hover:text-[#FF1E38]">
            {project.title}
          </h3>
          <p className="mt-1 font-ar text-xs font-semibold text-[#A1A1AA]">
            {project.arabicAccent}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            {project.summary}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-[#FF1E38]/16 pt-4">
          <span className="text-xs text-[#F9FAFB]/80">
            {project.stack.slice(0, 3).join(' · ')}
          </span>
          <ArrowUpRight className="h-4 w-4 text-[#FF1E38]" aria-hidden="true" />
        </div>
      </div>
    </button>
  );
}

export function WorkPortalSection() {
  const portalRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [selected, setSelected] = useState<ProjectDeckItem | null>(null);

  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start end', 'end start'],
  });
  const portalScale = useTransform(scrollYProgress, [0.1, 0.55, 0.9], [0.78, 1.15, 2.2]);
  const portalOpacity = useTransform(scrollYProgress, [0.05, 0.35, 0.72, 0.95], [0.25, 1, 0.85, 0]);
  const portalClip = useTransform(
    scrollYProgress,
    [0.12, 0.6],
    ['inset(14% 22% 14% 22% round 24px)', 'inset(0% 0% 0% 0% round 0px)']
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  return (
    <section className="relative">
      {/* 04: Oversized "WORK" expanding clip-path portal */}
      <div
        id="work-portal"
        ref={portalRef}
        className="flex min-h-[68vh] items-center justify-center overflow-hidden px-5"
      >
        <motion.div
          style={{ scale: portalScale, opacity: portalOpacity, clipPath: portalClip }}
          className="flex w-full max-w-6xl items-center justify-center border border-[#FF1E38]/30 bg-gradient-to-b from-[#1a0408] via-[#070204] to-[#030102] py-20"
        >
          <span className="font-display-wide select-none text-[clamp(4.8rem,20vw,16.5rem)] font-black leading-none tracking-[-0.06em] text-[#F9FAFB]">
            WO<span className="text-[#FF1E38]">RK</span>
          </span>
        </motion.div>
      </div>

      {/* 05: Live Interactive Showcase Deck */}
      <div
        id="work-deck"
        className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FF1E38]/20 pb-6">
          <div>
            <div className="font-hud text-[11px] font-semibold tracking-[0.22em] text-[#FF1E38]">
              05 / LIVE INTERACTIVE DECK
            </div>
            <h2 className="mt-2 font-display-wide text-3xl font-black tracking-tight text-[#F9FAFB] md:text-4xl">
              Selected Builds
            </h2>
          </div>

          <button
            type="button"
            data-cursor={isPaused ? 'PLAY' : 'PAUSE'}
            onClick={() => setIsPaused((p) => !p)}
            aria-pressed={isPaused}
            className="hud-pill inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 font-hud text-xs font-bold text-[#F9FAFB] transition-colors hover:border-[#FF1E38] cursor-pointer"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#FF1E38]" aria-hidden="true" />
                <span>PLAY PREVIEWS</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#FF1E38]" aria-hidden="true" />
                <span>PAUSE PREVIEWS</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {projectDeck.map((project) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              isPaused={isPaused}
              onOpen={setSelected}
            />
          ))}
        </div>
      </div>

      {/* Cinematic Slide-Over Case Study Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="drawer-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex justify-end bg-[#030102]/88"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="slab-glass relative h-full w-full max-w-xl overflow-y-auto border-l border-[#FF1E38]/40 p-7 md:p-10"
            >
              <button
                type="button"
                data-cursor="CLOSE"
                onClick={() => setSelected(null)}
                aria-label="Close case study drawer"
                className="absolute top-6 right-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#FF1E38]/40 bg-[#070204] text-white transition-colors hover:bg-[#FF1E38] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="font-hud text-xs font-bold text-[#FF1E38]">
                CASE STUDY {selected.index} / {selected.year}
              </div>

              <h3 className="mt-3 pr-10 font-display-wide text-3xl font-black text-[#F9FAFB]">
                {selected.title}
              </h3>
              <p className="mt-1 font-ar text-sm font-semibold text-[#A1A1AA]">
                {selected.arabicAccent}
              </p>

              <div className="mt-6 h-56 overflow-hidden rounded-2xl border border-[#FF1E38]/25">
                <PreviewCanvas variant={selected.variant} isPaused={isPaused} />
              </div>

              <div className="mt-6 space-y-5 border-y border-[#FF1E38]/18 py-6">
                <div>
                  <div className="font-hud text-[11px] font-bold tracking-wider text-[#FF1E38]">
                    CHALLENGE
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {selected.challenge}
                  </p>
                </div>
                <div>
                  <div className="font-hud text-[11px] font-bold tracking-wider text-[#FF1E38]">
                    SOLUTION
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {selected.solution}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-8">
                  {selected.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-hud text-[10px] text-[#A1A1AA]">{m.label}</div>
                      <div className="font-hud text-xl font-bold text-white">{m.value}</div>
                    </div>
                  ))}
                </div>

                <a
                  href={`https://wa.me/${profile.phoneWhatsapp}?text=${encodeURIComponent(
                    `Hi Omar, I saw "${selected.title}" and want to discuss a similar build.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="CHAT"
                  className="btn-edge-sweep inline-flex min-h-[46px] items-center rounded-full bg-[#FF1E38] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#EF4444]"
                >
                  Request similar build
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
