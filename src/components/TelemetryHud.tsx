import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { profile, sectionsRegistry, type FxMode } from '../data/profile';

interface TelemetryHudProps {
  fxMode: FxMode;
  onToggleFx: () => void;
}

const navItems = [
  { href: '#about', label: 'About' },
  { href: '#vault', label: 'Vault' },
  { href: '#work-deck', label: 'Work' },
  { href: '#telemetry', label: 'Telemetry' },
];

export function TelemetryHud({ fxMode, onToggleFx }: TelemetryHudProps) {
  const [scrollPct, setScrollPct] = useState(0);
  const [activeSection, setActiveSection] = useState(sectionsRegistry[0]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateTelemetry = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollPct(pct);

      const probeY = window.scrollY + window.innerHeight * 0.38;
      let current = sectionsRegistry[0];
      for (const item of sectionsRegistry) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probeY) {
          current = item;
        }
      }
      setActiveSection(current);
    };

    updateTelemetry();
    window.addEventListener('scroll', updateTelemetry, { passive: true });
    window.addEventListener('resize', updateTelemetry, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateTelemetry);
      window.removeEventListener('resize', updateTelemetry);
    };
  }, []);

  return (
    <>
      {/* Top Floating Pill Navbar */}
      <header className="fixed inset-x-0 top-4 z-40 px-4">
        <nav
          aria-label="Primary navigation"
          className="hud-pill mx-auto flex max-w-4xl items-center justify-between gap-6 rounded-full px-5 py-2.5"
        >
          <a
            href="#hero"
            data-magnetic
            data-cursor="HOME"
            className="font-display-wide text-base font-black tracking-tight text-[#F9FAFB] transition-colors hover:text-[#FF1E38] whitespace-nowrap shrink-0"
          >
            {profile.initials}
          </a>

          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-cursor="ENTER"
                className="text-xs font-semibold tracking-wide text-[#A1A1AA] transition-colors hover:text-white whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#builder"
              data-magnetic
              data-cursor="START"
              className="btn-edge-sweep rounded-full bg-[#FF1E38] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#EF4444] whitespace-nowrap shrink-0"
            >
              Start a project
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FF1E38]/30 text-white md:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="hud-pill mx-auto mt-2 max-w-4xl rounded-2xl p-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[42px] items-center rounded-xl px-4 text-sm font-semibold text-[#F9FAFB] hover:bg-[#FF1E38]/15"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Bottom Persistent Floating Scroll Telemetry Pill + FX Toggle */}
      <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 px-3">
        <div className="hud-pill flex items-center gap-3 rounded-full px-4 py-2 text-[11px] font-hud whitespace-nowrap">
          <span className="font-bold text-[#FF1E38]">
            {activeSection.index}/08
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-[#FF1E38]/30" />
          <span className="hidden font-semibold tracking-[0.12em] text-[#F9FAFB] sm:inline">
            {activeSection.name}
          </span>
          <span aria-hidden="true" className="hidden h-3 w-px bg-[#FF1E38]/30 sm:inline" />
          <span className="text-[#A1A1AA] min-w-[34px] text-right">
            {String(scrollPct).padStart(2, '0')}%
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-[#FF1E38]/30" />
          <button
            type="button"
            onClick={onToggleFx}
            data-cursor="FX"
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.1em] transition-colors cursor-pointer ${
              fxMode === 'ultra'
                ? 'bg-[#FF1E38] text-white'
                : 'border border-[#FF1E38]/40 bg-transparent text-[#A1A1AA] hover:text-white'
            }`}
          >
            FX: {fxMode.toUpperCase()}
          </button>
        </div>
      </div>
    </>
  );
}
