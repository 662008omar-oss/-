import { motion } from 'framer-motion';
import { profile } from '../data/profile';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="slab-glass rounded-3xl p-8 md:p-12"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-hud text-[11px] font-semibold tracking-[0.22em] text-[#FF1E38]">
            02 / IDENTITY
          </span>
          <span className="font-ar text-sm font-bold text-[#A1A1AA]">
            {profile.roleAr}
          </span>
        </div>

        <h2
          className="mt-5 max-w-4xl font-display-wide text-[clamp(2rem,4.6vw,3.8rem)] font-black leading-[1.04] tracking-[-0.03em] text-[#F9FAFB]"
          style={{ textWrap: 'balance' }}
        >
          {profile.manifesto}
        </h2>

        <div className="mt-10 grid grid-cols-1 divide-y divide-[#FF1E38]/20 border-t border-[#FF1E38]/20 pt-8 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="py-4 md:py-0 md:pr-8">
            <div className="font-hud text-[11px] tracking-[0.18em] text-[#A1A1AA]">
              LOCATION
            </div>
            <div className="mt-2 font-display-wide text-xl font-bold text-[#F9FAFB]">
              {profile.location}
            </div>
          </div>

          <div className="py-4 md:py-0 md:px-8">
            <div className="font-hud text-[11px] tracking-[0.18em] text-[#A1A1AA]">
              DISCIPLINE
            </div>
            <div className="mt-2 font-display-wide text-xl font-bold text-[#F9FAFB]">
              Full-Stack · WebGL · Sanda
            </div>
          </div>

          <div className="py-4 md:py-0 md:pl-8">
            <div className="font-hud text-[11px] tracking-[0.18em] text-[#A1A1AA]">
              AVAILABILITY
            </div>
            <div className="mt-2 font-display-wide text-xl font-bold text-[#FF1E38]">
              Open for Projects
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
