import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { madLibsOptions, profile } from '../data/profile';

const burstParticles = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  return {
    id: i,
    x: Math.cos(angle) * 58,
    y: Math.sin(angle) * 38,
  };
});

export function ContactFooterSection() {
  const [name, setName] = useState('');
  const [projectType, setProjectType] = useState(madLibsOptions.types[0]);
  const [buildStyle, setBuildStyle] = useState(madLibsOptions.styles[0]);
  const [timeline, setTimeline] = useState(madLibsOptions.timelines[1]);
  const [copiedId, setCopiedId] = useState(0);
  const [showToast, setShowToast] = useState(false);

  const footerWordRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 40 });

  const liveMessage = useMemo(() => {
    const sender = name.trim() || 'your name';
    return `Hi Omar, I'm ${sender}. I need a ${projectType} built with ${buildStyle} within ${timeline}.`;
  }, [name, projectType, buildStyle, timeline]);

  const whatsappUrl = `https://wa.me/${profile.phoneWhatsapp}?text=${encodeURIComponent(
    `Hi Omar, I'm ${name.trim() || 'a client'}. I need a ${projectType} built with ${buildStyle} within ${timeline}.`
  )}`;

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(profile.phoneDisplay);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = profile.phoneDisplay;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId((p) => p + 1);
    setShowToast(true);
    window.setTimeout(() => setShowToast(false), 2400);
  };

  const handleFooterPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = footerWordRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <>
      {/* 07: Mad-Libs Interactive Project Builder */}
      <section
        id="builder"
        className="relative mx-auto max-w-5xl px-5 py-20 md:px-10 md:py-28"
      >
        <div className="slab-glass rounded-3xl border-[#FF1E38]/35 p-8 md:p-12 space-y-8">
          <div>
            <div className="font-hud text-[11px] font-semibold tracking-[0.22em] text-[#FF1E38]">
              07 / MAD-LIBS BRIEF BUILDER
            </div>
            <h2 className="mt-2 font-display-wide text-3xl font-black tracking-tight text-[#F9FAFB] md:text-4xl">
              Lock in your build.
            </h2>
          </div>

          <div className="text-xl font-medium leading-[2.3] text-[#F9FAFB] md:text-[1.72rem] md:leading-[2.15]">
            <span>Hi Omar, I&apos;m </span>
            <label htmlFor="brief-name" className="sr-only">
              Name
            </label>
            <input
              id="brief-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="name"
              className="mx-1 inline-block w-36 rounded-lg border-b-2 border-[#FF1E38] bg-[#030102] px-3 py-1 text-lg font-bold text-white placeholder:text-[#A1A1AA]/60 focus:outline-none focus:ring-2 focus:ring-[#FF1E38]/40 md:w-44 md:text-2xl"
            />
            <span>. I need a </span>
            <label htmlFor="brief-type" className="sr-only">
              Project type
            </label>
            <select
              id="brief-type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="mx-1 inline-block rounded-lg border-b-2 border-[#FF1E38] bg-[#030102] px-3 py-1 text-lg font-bold text-[#FF1E38] focus:outline-none cursor-pointer md:text-2xl"
            >
              {madLibsOptions.types.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0e0305] text-white">
                  {opt}
                </option>
              ))}
            </select>
            <span> built with </span>
            <label htmlFor="brief-style" className="sr-only">
              Style
            </label>
            <select
              id="brief-style"
              value={buildStyle}
              onChange={(e) => setBuildStyle(e.target.value)}
              className="mx-1 inline-block rounded-lg border-b-2 border-[#FF1E38] bg-[#030102] px-3 py-1 text-lg font-bold text-[#FF1E38] focus:outline-none cursor-pointer md:text-2xl"
            >
              {madLibsOptions.styles.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0e0305] text-white">
                  {opt}
                </option>
              ))}
            </select>
            <span> within </span>
            <label htmlFor="brief-time" className="sr-only">
              Timeline
            </label>
            <select
              id="brief-time"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="mx-1 inline-block rounded-lg border-b-2 border-[#FF1E38] bg-[#030102] px-3 py-1 text-lg font-bold text-[#FF1E38] focus:outline-none cursor-pointer md:text-2xl"
            >
              {madLibsOptions.timelines.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0e0305] text-white">
                  {opt}
                </option>
              ))}
            </select>
            <span>.</span>
          </div>

          <div className="border-y border-[#FF1E38]/18 py-4 font-hud text-xs text-[#A1A1AA]">
            <span className="text-[#FF1E38]">PAYLOAD &gt; </span>
            <span className="text-[#F9FAFB]/90">{liveMessage}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              data-cursor="CHAT"
              className="btn-edge-sweep inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#FF1E38] px-7 py-3 text-sm font-bold text-white shadow-[0_0_28px_-4px_rgba(255,30,56,0.55)] transition-colors hover:bg-[#EF4444] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopyNumber}
              data-magnetic
              data-cursor="COPY"
              className="hud-pill inline-flex min-h-[50px] items-center gap-2 rounded-full px-6 py-3 font-hud text-xs font-bold text-[#F9FAFB] transition-colors hover:border-[#FF1E38] cursor-pointer whitespace-nowrap"
            >
              <Copy className="h-4 w-4 text-[#FF1E38]" aria-hidden="true" />
              <span>Copy Number ({profile.phoneDisplay})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Exploding particle micro-toast ("COPIED!") */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            key={copiedId}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 pointer-events-none"
          >
            {/* Particle burst */}
            {burstParticles.map((p) => (
              <motion.span
                key={p.id}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ x: p.x, y: p.y, scale: 0, opacity: 0 }}
                transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF1E38] shadow-[0_0_8px_#FF1E38]"
              />
            ))}

            <div className="relative flex items-center gap-2 rounded-full border border-[#FF1E38] bg-[#140407] px-5 py-2 font-hud text-xs font-bold tracking-[0.16em] text-white shadow-[0_0_26px_rgba(255,30,56,0.65)]">
              <Check className="h-4 w-4 text-[#FF1E38]" aria-hidden="true" />
              <span>COPIED!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 08: Oversized Footer Wordmark with Metallic Crimson Pointer Spotlight */}
      <footer
        id="footer"
        onPointerMove={handleFooterPointer}
        className="relative overflow-hidden border-t border-[#FF1E38]/18 bg-[#030102] px-5 pt-16 pb-20 md:px-10"
      >
        <div
          ref={footerWordRef}
          aria-hidden="true"
          className="font-display-wide select-none text-center text-[clamp(3.1rem,12.2vw,11.8rem)] font-black leading-[0.86] tracking-[-0.055em]"
          style={{
            backgroundImage: `radial-gradient(circle 340px at ${spot.x}% ${spot.y}%, #ffffff 0%, #FF1E38 26%, #7F1D1D 62%, #1d0508 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {profile.footerWordmark}
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 font-hud text-[11px] text-[#A1A1AA] sm:flex-row">
          <p>© 2026 {profile.nameFull} · Sanda &amp; Kickboxing</p>
          <div className="flex items-center gap-6">
            <a href="#hero" className="hover:text-white">
              TOP
            </a>
            <a href="#vault" className="hover:text-white">
              VAULT
            </a>
            <a href="#work-deck" className="hover:text-white">
              WORK
            </a>
            <a
              href={`https://wa.me/${profile.phoneWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF1E38] hover:text-white"
            >
              {profile.phoneDisplay}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
