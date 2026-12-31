import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 460, damping: 32, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 460, damping: 32, mass: 0.4 });

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return;

    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const tagged = target?.closest<HTMLElement>('[data-cursor]');
      const magnetic = target?.closest<HTMLElement>('[data-magnetic]');

      if (magnetic) {
        const rect = magnetic.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        rawX.set(cx + (e.clientX - cx) * 0.28);
        rawY.set(cy + (e.clientY - cy) * 0.28);
      } else {
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }

      setLabel(tagged ? tagged.dataset.cursor || null : null);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  const isExpanded = Boolean(label);

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: isExpanded ? 74 : pressed ? 12 : 18,
        height: isExpanded ? 74 : pressed ? 12 : 18,
        backgroundColor: isExpanded
          ? 'rgba(255, 30, 56, 0.94)'
          : 'rgba(255, 30, 56, 0.2)',
        borderColor: isExpanded
          ? 'rgba(255, 255, 255, 0.35)'
          : 'rgba(255, 30, 56, 0.9)',
      }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed top-0 left-0 z-[100] flex items-center justify-center rounded-full border"
    >
      {label ? (
        <span className="font-hud text-[10px] font-bold tracking-[0.14em] text-white">
          {label}
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-[#FF1E38]" />
      )}
    </motion.div>
  );
}
