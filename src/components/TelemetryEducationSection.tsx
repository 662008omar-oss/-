import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { telemetryEducation } from '../data/profile';

function RadialGauge({ label, percent }: { label: string; percent: number }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const targetOffset = circ * (1 - percent / 100);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#FF1E38]/18 bg-[#070204] p-4 text-center">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(255,30,56,0.14)"
            strokeWidth="6"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#FF1E38"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            whileInView={{ strokeDashoffset: targetOffset }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-hud text-xl font-bold text-[#F9FAFB]">
          {percent}
          <span className="text-xs text-[#FF1E38]">%</span>
        </div>
      </div>
      <div className="mt-2 font-hud text-[10px] font-semibold tracking-[0.14em] text-[#A1A1AA]">
        {label}
      </div>
    </div>
  );
}

export function TelemetryEducationSection() {
  const panelRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: panelRef,
    offset: ['start 80%', 'end 45%'],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0.05, 1]);

  return (
    <section
      id="telemetry"
      className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28"
    >
      <div ref={panelRef} className="slab-glass rounded-3xl p-8 md:p-12">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Engineering Timeline with scroll-triggered SVG path drawing */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="font-hud text-[11px] font-semibold tracking-[0.22em] text-[#FF1E38]">
                06 / EDUCATION &amp; ATHLETE TELEMETRY
              </div>
              <h2 className="mt-2 font-display-wide text-2xl font-black text-[#F9FAFB] md:text-3xl">
                {telemetryEducation.degree}
              </h2>
              <p className="mt-1 font-hud text-xs text-[#A1A1AA]">
                {telemetryEducation.track} ·{' '}
                <span className="text-[#FF1E38]">{telemetryEducation.period}</span>
              </p>
            </div>

            <div className="relative pl-8">
              {/* Scroll-drawn vertical SVG timeline path */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-2 bottom-2 left-2 w-3"
                viewBox="0 0 12 240"
                preserveAspectRatio="none"
              >
                <line
                  x1="6"
                  y1="0"
                  x2="6"
                  y2="240"
                  stroke="rgba(255,30,56,0.16)"
                  strokeWidth="2"
                />
                <motion.line
                  x1="6"
                  y1="0"
                  x2="6"
                  y2="240"
                  stroke="#FF1E38"
                  strokeWidth="2"
                  style={{ pathLength }}
                />
              </svg>

              <div className="space-y-6">
                {telemetryEducation.timelineNodes.map((node) => (
                  <div key={node.year} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border border-[#FF1E38] bg-[#030102]"
                    />
                    <div className="font-hud text-xs font-bold text-[#FF1E38]">
                      {node.year}
                    </div>
                    <div className="font-display-wide text-base font-bold text-[#F9FAFB]">
                      {node.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#A1A1AA]">
                      {node.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Animated Radial Progress Gauges */}
          <div className="flex flex-col justify-center gap-5 lg:col-span-6">
            <div className="font-hud text-[11px] tracking-[0.2em] text-[#A1A1AA]">
              SYSTEM &amp; ATHLETIC READINESS
            </div>
            <div className="grid grid-cols-2 gap-4">
              {telemetryEducation.gauges.map((g) => (
                <RadialGauge key={g.label} label={g.label} percent={g.percent} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
