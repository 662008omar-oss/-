import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, User, X } from 'lucide-react';
import { profile, type FxMode } from '../data/profile';
import { detectSoftwareWebGL, scheduleAfterDraw } from '../utils/webgl';

interface ShaderPortraitRigProps {
  fxMode: FxMode;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uMainTex;
  uniform sampler2D uCyberTex;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReveal;
  uniform float uHover;
  uniform vec2 uShockCenter;
  uniform float uShockTime;
  uniform float uGlitchBoost;
  uniform float uScanPos;
  uniform float uScanPos2;
  uniform float uFxUltra;

  varying vec2 vUv;

  float waveNoise(vec2 p, float t) {
    return sin(p.x * 11.0 + t * 2.8) * cos(p.y * 9.5 - t * 2.3) * 0.5
         + sin((p.x - p.y) * 16.0 + t * 3.8) * 0.25;
  }

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;

    // 1. Double concentric shockwave ring radiating from click/tap point
    float shockDist = distance(uv, uShockCenter);
    float shockStrength = (1.0 - smoothstep(0.0, 1.0, uShockTime)) * step(0.001, uShockTime);
    float ring1 = exp(-pow((shockDist - uShockTime * 0.95) / 0.065, 2.0)) * shockStrength;
    float ring2 = exp(-pow((shockDist - max(0.0, uShockTime - 0.14) * 0.85) / 0.045, 2.0)) * shockStrength * 0.7;
    float shockRing = ring1 + ring2;
    vec2 shockDir = normalize(uv - uShockCenter + vec2(0.0001));
    uv += shockDir * shockRing * 0.042;

    // 2. Horizontal micro-slice glitch during impact surge
    float slice = floor(uv.y * 28.0);
    float sliceNoise = (hash(slice + floor(uTime * 22.0)) - 0.5) * 2.0;
    float glitchShift = sliceNoise * uGlitchBoost * 0.045 * uFxUltra;
    uv.x = clamp(uv.x + glitchShift, 0.0, 1.0);

    // 3. Liquid reveal mask (when uReveal >= 0.99, force full 100% AI cyber portrait)
    float n = waveNoise(uv, uTime);
    float diag = uv.x * 0.76 + (1.0 - uv.y) * 0.24;
    float threshold = mix(0.24, 1.25, uReveal);
    float pointerDist = distance(uv, uPointer);
    float pointerBlob = smoothstep(0.42, 0.02, pointerDist) * uHover * 0.78;

    float baseMask = smoothstep(threshold - 0.14, threshold + 0.04, 1.0 - diag + n * 0.12 * uFxUltra)
                   + pointerBlob * smoothstep(0.45, 0.0, abs(n) * 0.2);
    float mask = mix(clamp(baseMask, 0.0, 1.0), 1.0, smoothstep(0.92, 0.99, uReveal));

    // Seam glow & UV liquid distortion
    float seam = smoothstep(0.2, 0.0, abs(mask - 0.5)) * (1.0 - smoothstep(0.92, 0.99, uReveal));
    vec2 displaceUv = uv + vec2(n * 0.024, -n * 0.018) * (seam + pointerBlob * 0.5 + uGlitchBoost * 0.35) * uFxUltra;

    // 4. Dual opposing crimson laser scanlines + chromatic aberration split
    float scan1 = exp(-pow((uv.y - uScanPos) / 0.04, 2.0)) * uFxUltra;
    float scan2 = exp(-pow((uv.y - uScanPos2) / 0.028, 2.0)) * uFxUltra * 0.65;
    float scanTotal = scan1 + scan2;
    float chroma = (scanTotal * 0.014 + shockRing * 0.018 + uGlitchBoost * 0.024 + seam * 0.008) * uFxUltra;

    vec3 baseCol = vec3(
      texture2D(uMainTex, clamp(displaceUv + vec2(chroma, 0.0), 0.0, 1.0)).r,
      texture2D(uMainTex, clamp(displaceUv, 0.0, 1.0)).g,
      texture2D(uMainTex, clamp(displaceUv - vec2(chroma, 0.0), 0.0, 1.0)).b
    );

    vec3 cyberCol = vec3(
      texture2D(uCyberTex, clamp(displaceUv + vec2(chroma * 1.45, 0.0), 0.0, 1.0)).r,
      texture2D(uCyberTex, clamp(displaceUv, 0.0, 1.0)).g,
      texture2D(uCyberTex, clamp(displaceUv - vec2(chroma * 1.45, 0.0), 0.0, 1.0)).b
    );

    vec3 finalCol = mix(baseCol, cyberCol, mask);

    // Neon crimson energy highlights
    vec3 crimson = vec3(1.0, 0.118, 0.22);
    finalCol += crimson * seam * 0.52;
    finalCol += crimson * scanTotal * 0.58;
    finalCol += crimson * shockRing * 0.85;
    finalCol += crimson * uGlitchBoost * 0.22;

    float vig = smoothstep(0.98, 0.42, length(vUv - 0.5) * 1.32);
    finalCol *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// 18 rising glowing ember sparks around the silhouette
const sparks = [
  { left: '-4%', bottom: '12%', size: 4, dur: '2.9s', del: '0s', dx: '-18px' },
  { left: '101%', bottom: '18%', size: 5, dur: '3.4s', del: '0.4s', dx: '20px' },
  { left: '2%', bottom: '38%', size: 3.5, dur: '3.7s', del: '0.9s', dx: '-14px' },
  { left: '98%', bottom: '44%', size: 4.5, dur: '3.2s', del: '1.3s', dx: '16px' },
  { left: '-2%', bottom: '68%', size: 3, dur: '4.0s', del: '1.7s', dx: '-12px' },
  { left: '97%', bottom: '74%', size: 4, dur: '3.6s', del: '2.0s', dx: '14px' },
  { left: '14%', bottom: '2%', size: 3.5, dur: '3.3s', del: '0.3s', dx: '-10px' },
  { left: '34%', bottom: '-2%', size: 3, dur: '3.9s', del: '1.1s', dx: '8px' },
  { left: '66%', bottom: '-1%', size: 4.5, dur: '3.5s', del: '0.7s', dx: '-10px' },
  { left: '84%', bottom: '3%', size: 3.5, dur: '4.1s', del: '1.6s', dx: '12px' },
  { left: '22%', bottom: '92%', size: 3, dur: '2.8s', del: '0.5s', dx: '-14px' },
  { left: '52%', bottom: '96%', size: 4, dur: '3.1s', del: '1.4s', dx: '6px' },
  { left: '78%', bottom: '91%', size: 3, dur: '3.4s', del: '2.2s', dx: '16px' },
  { left: '-6%', bottom: '52%', size: 5, dur: '3.8s', del: '2.5s', dx: '-22px' },
  { left: '104%', bottom: '60%', size: 5, dur: '3.6s', del: '0.2s', dx: '22px' },
  { left: '44%', bottom: '1%', size: 3, dur: '4.3s', del: '1.9s', dx: '-6px' },
  { left: '10%', bottom: '80%', size: 4, dur: '3.2s', del: '2.7s', dx: '-12px' },
  { left: '92%', bottom: '84%', size: 3.5, dur: '3.7s', del: '1.0s', dx: '10px' },
];

export function ShaderPortraitRig({ fxMode }: ShaderPortraitRigProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);
  const fxModeRef = useRef<FxMode>(fxMode);

  // First click locks AI cyber image 100%; double-click opens fullscreen AI showcase
  const [aiLocked, setAiLocked] = useState(false);
  const [fullscreenAi, setFullscreenAi] = useState(false);
  const [modalShowMain, setModalShowMain] = useState(false);
  const [fallback, setFallback] = useState(false);

  const aiLockedRef = useRef(false);
  const lastTapRef = useRef(0);

  const targetPointerRef = useRef(new THREE.Vector2(0.5, 0.5));
  const hoverTargetRef = useRef(0);
  const revealTargetRef = useRef(0.18);
  const shockCenterRef = useRef(new THREE.Vector2(0.5, 0.5));
  const shockStartRef = useRef(-10);
  const glitchStartRef = useRef(-10);

  useEffect(() => {
    fxModeRef.current = fxMode;
  }, [fxMode]);

  useEffect(() => {
    aiLockedRef.current = aiLocked;
    revealTargetRef.current = aiLocked ? 1.0 : 0.16;
  }, [aiLocked]);

  useEffect(() => {
    if (!fullscreenAi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenAi(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenAi]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 380, container.clientHeight || 506);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const loader = new THREE.TextureLoader();
    const mainTex = loader.load(profile.images.main);
    const cyberTex = loader.load(profile.images.cyber);
    mainTex.colorSpace = THREE.SRGBColorSpace;
    cyberTex.colorSpace = THREE.SRGBColorSpace;
    mainTex.minFilter = THREE.LinearFilter;
    cyberTex.minFilter = THREE.LinearFilter;

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uMainTex: { value: mainTex },
        uCyberTex: { value: cyberTex },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uReveal: { value: 0.16 },
        uHover: { value: 0 },
        uShockCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uShockTime: { value: 0 },
        uGlitchBoost: { value: 0 },
        uScanPos: { value: -0.2 },
        uScanPos2: { value: 1.2 },
        uFxUltra: { value: 1 },
      },
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    const onResize = () => {
      if (!container) return;
      renderer.setSize(container.clientWidth || 380, container.clientHeight || 506);
    };
    window.addEventListener('resize', onResize);

    const onScroll = () => {
      if (aiLockedRef.current || hoverTargetRef.current > 0.2) return;
      const ratio = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.72)));
      revealTargetRef.current = 0.16 + ratio * 0.76;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const startTime = performance.now();
    let frameId = 0;
    let timerIds: number[] = [];
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const nowSec = (performance.now() - startTime) / 1000;
      const isUltra = fxModeRef.current === 'ultra';

      mat.uniforms.uTime.value = nowSec;
      mat.uniforms.uPointer.value.lerp(targetPointerRef.current, 0.14);
      mat.uniforms.uHover.value = THREE.MathUtils.lerp(
        mat.uniforms.uHover.value,
        hoverTargetRef.current,
        0.12
      );
      mat.uniforms.uReveal.value = THREE.MathUtils.lerp(
        mat.uniforms.uReveal.value,
        revealTargetRef.current,
        aiLockedRef.current ? 0.18 : 0.09
      );

      mat.uniforms.uShockCenter.value.copy(shockCenterRef.current);
      const shockElapsed = nowSec - shockStartRef.current;
      mat.uniforms.uShockTime.value =
        shockElapsed >= 0 && shockElapsed < 1.1 ? shockElapsed / 1.1 : 0;

      const glitchElapsed = nowSec - glitchStartRef.current;
      mat.uniforms.uGlitchBoost.value =
        glitchElapsed >= 0 && glitchElapsed < 0.42
          ? Math.pow(1 - glitchElapsed / 0.42, 1.5)
          : 0;

      // Dual opposing high-energy laser scanlines
      mat.uniforms.uScanPos.value = THREE.MathUtils.lerp(1.25, -0.25, (nowSec % 3.1) / 3.1);
      mat.uniforms.uScanPos2.value = THREE.MathUtils.lerp(-0.25, 1.25, ((nowSec + 1.4) % 4.6) / 4.6);
      mat.uniforms.uFxUltra.value = isUltra ? 1.0 : 0.3;

      renderer.render(scene, camera);

      if (!disposed) {
        if (isSoftwareGl) {
          scheduleAfterDraw(renderer.getContext(), tick, (id) => timerIds.push(id));
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };

    const triggerImpact = (nx: number, ny: number) => {
      const nowSec = (performance.now() - startTime) / 1000;
      shockCenterRef.current.set(nx, ny);
      shockStartRef.current = nowSec;
      glitchStartRef.current = nowSec;
    };
    (container as HTMLDivElement & { __triggerImpact?: (x: number, y: number) => void }).__triggerImpact =
      triggerImpact;

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      geo.dispose();
      mat.dispose();
      mainTex.dispose();
      cyberTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = mountRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    targetPointerRef.current.set(nx, ny);

    if (!aiLockedRef.current) {
      revealTargetRef.current = Math.max(0.14, Math.min(0.95, nx * 0.85 + 0.14));
    }

    // Subtle 3D magnetic tilt on the entire frame
    if (cardTiltRef.current && fxModeRef.current === 'ultra') {
      const rx = (0.5 - (clientY - rect.top) / rect.height) * 11;
      const ry = ((clientX - rect.left) / rect.width - 0.5) * 11;
      cardTiltRef.current.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
    }
  };

  const resetTilt = () => {
    if (cardTiltRef.current) {
      cardTiltRef.current.style.transform =
        'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    }
  };

  const triggerShockAt = (clientX: number, clientY: number) => {
    const el = mountRef.current as
      | (HTMLDivElement & { __triggerImpact?: (x: number, y: number) => void })
      | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    el.__triggerImpact?.(nx, ny);
  };

  const clickTimerRef = useRef<number | null>(null);

  // First click: IMMEDIATELY show AI cyber image 100% (no delay!)
  // If already locked on AI, debounce toggle-off slightly so double-click opens fullscreen smoothly
  const handleSingleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    triggerShockAt(e.clientX, e.clientY);
    if (!aiLockedRef.current) {
      setAiLocked(true);
      revealTargetRef.current = 1.0;
      return;
    }
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      return;
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickTimerRef.current = null;
      setAiLocked(false);
      revealTargetRef.current = 0.14;
    }, 240);
  };

  // Double click: ALWAYS lock AI cyber portrait & launch fullscreen AI showcase!
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    triggerShockAt(e.clientX, e.clientY);
    setAiLocked(true);
    revealTargetRef.current = 1.0;
    setModalShowMain(false);
    setFullscreenAi(true);
  };

  // Mobile double-tap detection
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    hoverTargetRef.current = 1;
    updatePointer(touch.clientX, touch.clientY);
    triggerShockAt(touch.clientX, touch.clientY);

    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      // Double tap on mobile -> fullscreen AI image!
      setAiLocked(true);
      revealTargetRef.current = 1.0;
      setModalShowMain(false);
      setFullscreenAi(true);
      lastTapRef.current = 0;
    } else {
      // First tap on mobile -> immediately show AI image 100%!
      setAiLocked(true);
      revealTargetRef.current = 1.0;
      lastTapRef.current = now;
    }
  };

  return (
    <>
      <div className="relative w-full max-w-[400px]">
        {/* Deep breathing crimson aura behind frame */}
        <div
          aria-hidden="true"
          className="anim-halo pointer-events-none absolute -inset-8 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,30,56,0.38) 0%, rgba(127,29,29,0.22) 44%, transparent 72%)',
          }}
        />

        {/* Rotating orbital HUD rings behind portrait */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          className="anim-orbit pointer-events-none absolute -top-12 -right-12 -z-10 h-[480px] w-[480px] opacity-40"
        >
          <circle
            cx="210"
            cy="210"
            r="192"
            fill="none"
            stroke="rgba(255,30,56,0.38)"
            strokeWidth="1"
            strokeDasharray="18 28 6 18"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          className="anim-orbit-rev pointer-events-none absolute -bottom-10 -left-10 -z-10 h-[420px] w-[420px] opacity-30"
        >
          <circle
            cx="210"
            cy="210"
            r="182"
            fill="none"
            stroke="rgba(239,68,68,0.45)"
            strokeWidth="1.2"
            strokeDasharray="48 40"
          />
        </svg>

        {/* 18 floating crimson ember sparks */}
        {fxMode === 'ultra' &&
          sparks.map((s, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="anim-spark pointer-events-none absolute z-20 rounded-full bg-[#FF1E38]"
              style={
                {
                  left: s.left,
                  bottom: s.bottom,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  boxShadow: '0 0 14px 3px rgba(255,30,56,0.92)',
                  '--spark-dur': s.dur,
                  '--spark-del': s.del,
                  '--spark-dx': s.dx,
                } as React.CSSProperties
              }
            />
          ))}

        {/* 3D Tiltable Portrait Rig */}
        <div
          ref={cardTiltRef}
          className="transition-transform duration-200 ease-out will-change-transform"
        >
          <div
            data-cursor={aiLocked ? 'AI VIEW' : 'CYBER'}
            onMouseEnter={() => {
              hoverTargetRef.current = 1;
            }}
            onMouseLeave={() => {
              hoverTargetRef.current = 0;
              resetTilt();
            }}
            onMouseMove={(e) => updatePointer(e.clientX, e.clientY)}
            onClick={handleSingleClick}
            onDoubleClick={handleDoubleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                updatePointer(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={() => {
              hoverTargetRef.current = 0;
            }}
            className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl border bg-[#0b0204] select-none touch-pan-y transition-[border-color,box-shadow] duration-300 ${
              aiLocked
                ? 'border-[#FF1E38] shadow-[0_0_68px_-8px_rgba(255,30,56,0.78),0_28px_72px_-18px_rgba(0,0,0,0.95)]'
                : 'border-[#FF1E38]/45 shadow-[0_0_52px_-12px_rgba(255,30,56,0.52),0_28px_70px_-20px_rgba(0,0,0,0.95)]'
            }`}
          >
            {!fallback ? (
              <div ref={mountRef} className="h-full w-full" />
            ) : (
              <img
                src={aiLocked ? profile.images.cyber : profile.images.main}
                alt={profile.nameFull}
                className="h-full w-full object-cover object-top"
              />
            )}

            {/* Targeting corner brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-[#FF1E38]" />
            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-[#FF1E38]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#FF1E38]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-[#FF1E38]" />

            {/* Top quick mode pill */}
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full border border-[#FF1E38]/40 bg-[#030102]/80 px-3 py-1 font-hud text-[9px] font-bold tracking-[0.18em] text-[#F9FAFB] whitespace-nowrap">
              {aiLocked ? 'AI CYBER ACTIVE' : 'REAL + GLSL WIPE'}
            </div>

            {/* Bottom HUD hint */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#030102]/94 via-[#030102]/48 to-transparent px-4 pt-12 pb-3.5">
              <div className="flex items-center justify-between font-hud text-[9px] tracking-[0.14em] sm:text-[10px]">
                <span className="text-[#F9FAFB]">CLICK: AI IMAGE</span>
                <span className="inline-flex items-center gap-1 text-[#FF1E38]">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>2X: FULLSCREEN</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Direct one-tap action bar below portrait */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            data-cursor="AI"
            onClick={() => {
              setAiLocked(true);
              revealTargetRef.current = 1.0;
            }}
            className={`flex-1 rounded-full py-2 font-hud text-[10px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
              aiLocked
                ? 'bg-[#FF1E38] text-white shadow-[0_0_20px_rgba(255,30,56,0.5)]'
                : 'hud-pill text-[#A1A1AA] hover:text-white'
            }`}
          >
            SHOW AI
          </button>
          <button
            type="button"
            data-cursor="BASE"
            onClick={() => {
              setAiLocked(false);
              revealTargetRef.current = 0.08;
            }}
            className={`flex-1 rounded-full py-2 font-hud text-[10px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
              !aiLocked
                ? 'border border-[#FF1E38]/55 bg-[#190508] text-white'
                : 'hud-pill text-[#A1A1AA] hover:text-white'
            }`}
          >
            ORIGINAL
          </button>
          <button
            type="button"
            data-cursor="FULL"
            onClick={() => {
              setAiLocked(true);
              revealTargetRef.current = 1.0;
              setModalShowMain(false);
              setFullscreenAi(true);
            }}
            aria-label="Open fullscreen AI portrait"
            className="hud-pill flex h-9 w-10 items-center justify-center rounded-full text-[#FF1E38] transition-colors hover:bg-[#FF1E38] hover:text-white cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Fullscreen AI Cyber Portrait Lightbox (Triggered by Double-Click / Double-Tap) */}
      <AnimatePresence>
        {fullscreenAi && (
          <motion.div
            key="ai-fullscreen"
            role="dialog"
            aria-modal="true"
            aria-label="AI Cyber Portrait Fullscreen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenAi(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030102]/95 p-4 md:p-8"
          >
            <motion.div
              initial={{ scale: 0.82, opacity: 0, rotateX: 12 }}
              animate={{ scale: 1, opacity: 1, rotateX: 0 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-lg flex-col items-center gap-4"
            >
              {/* Spinning crimson energy halo */}
              <div
                aria-hidden="true"
                className="anim-halo pointer-events-none absolute -inset-10 -z-10 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,30,56,0.45) 0%, rgba(127,29,29,0.22) 48%, transparent 72%)',
                }}
              />

              <button
                type="button"
                data-cursor="CLOSE"
                onClick={() => setFullscreenAi(false)}
                aria-label="Close fullscreen AI portrait"
                className="absolute -top-2 -right-2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[#FF1E38] bg-[#0e0305] text-white shadow-[0_0_24px_rgba(255,30,56,0.65)] transition-colors hover:bg-[#FF1E38] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[3/4] w-full max-h-[76vh] overflow-hidden rounded-3xl border-2 border-[#FF1E38] bg-[#070204] shadow-[0_0_80px_-10px_rgba(255,30,56,0.8)]">
                {fallback ? (
                  <div className="flex h-full w-full items-center justify-center">
                    <User className="h-14 w-14 text-[#FF1E38]" />
                  </div>
                ) : (
                  <motion.img
                    key={modalShowMain ? 'main' : 'cyber'}
                    src={modalShowMain ? profile.images.main : profile.images.cyber}
                    alt={`${profile.nameFull} — ${modalShowMain ? 'Original' : 'AI Cyber'} Edition`}
                    initial={{ opacity: 0.35, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className="h-full w-full object-cover object-top"
                  />
                )}

                {/* Laser scan sweep across fullscreen AI image */}
                {fxMode === 'ultra' && (
                  <div
                    aria-hidden="true"
                    className="anim-cyber-scan pointer-events-none absolute inset-x-0 top-0 h-24"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(255,30,56,0.12) 45%, rgba(255,30,56,0.78) 50%, rgba(255,30,56,0.12) 55%, transparent 100%)',
                    }}
                  />
                )}

                <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t-2 border-l-2 border-[#FF1E38]" />
                <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t-2 border-r-2 border-[#FF1E38]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b-2 border-l-2 border-[#FF1E38]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 border-b-2 border-r-2 border-[#FF1E38]" />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#030102]/95 via-[#030102]/45 to-transparent px-6 pt-14 pb-5">
                  <div className="font-hud text-[10px] tracking-[0.22em] text-[#FF1E38]">
                    {modalShowMain ? 'ORIGINAL CAPTURE' : 'AI CYBER EDITION'}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <span className="font-display-wide text-xl font-black text-white">
                      {profile.initials}
                    </span>
                    <span className="font-ar text-sm font-bold text-[#F9FAFB]/90">
                      {profile.nameAr}
                    </span>
                  </div>
                </div>
              </div>

              <div className="hud-pill flex items-center gap-2 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setModalShowMain(false)}
                  className={`rounded-full px-5 py-2 font-hud text-[11px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
                    !modalShowMain ? 'bg-[#FF1E38] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  AI CYBER
                </button>
                <button
                  type="button"
                  onClick={() => setModalShowMain(true)}
                  className={`rounded-full px-5 py-2 font-hud text-[11px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
                    modalShowMain ? 'bg-[#FF1E38] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  ORIGINAL
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
