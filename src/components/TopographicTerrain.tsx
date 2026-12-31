import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { FxMode } from '../data/profile';
import { detectSoftwareWebGL, scheduleAfterDraw } from '../utils/webgl';

interface TopographicTerrainProps {
  fxMode: FxMode;
  scrollVelocityRef: React.MutableRefObject<number>;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vElevation;

  float ridge(vec2 p) {
    float h = sin(p.x * 0.42 + uTime * 0.25) * cos(p.y * 0.36 - uTime * 0.18);
    h += 0.55 * sin((p.x + p.y) * 0.28 + uScroll * 1.4);
    h += 0.32 * cos(p.x * 0.85 - p.y * 0.65 + uTime * 0.16);
    float d = length(p - uPointer * 6.0);
    h += exp(-d * 0.28) * (1.2 + min(abs(uVelocity) * 0.12, 1.4));
    return h;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float elev = ridge(pos.xy);
    pos.z += elev * (0.9 + min(abs(uVelocity) * 0.04, 0.7));
    vElevation = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uIntensity;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Crisp glowing topographic contour rings
    float contourFreq = 4.2;
    float f = abs(fract(vElevation * contourFreq - 0.5) - 0.5) / fwidth(vElevation * contourFreq);
    float line = 1.0 - min(f, 1.0);
    float majorF = abs(fract(vElevation * 1.4 - 0.5) - 0.5) / fwidth(vElevation * 1.4);
    float majorLine = 1.0 - min(majorF, 1.0);

    // Edge vignette fade so terrain blends invisibly into #030102 void
    vec2 centered = vUv - 0.5;
    float fade = smoothstep(0.62, 0.14, length(centered));

    vec3 lowCol = vec3(0.28, 0.02, 0.04);
    vec3 highCol = vec3(1.0, 0.12, 0.22);
    vec3 color = mix(lowCol, highCol, smoothstep(-1.2, 1.8, vElevation));

    float alpha = (line * 0.28 + majorLine * 0.52) * fade * uIntensity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

export function TopographicTerrain({
  fxMode,
  scrollVelocityRef,
}: TopographicTerrainProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const fxModeRef = useRef<FxMode>(fxMode);

  useEffect(() => {
    fxModeRef.current = fxMode;
  }, [fxMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0, -10.5, 9.5);
    camera.lookAt(0, 1.5, 0);

    const segs = isSoftwareGl ? 42 : 68;
    const planeGeo = new THREE.PlaneGeometry(34, 26, segs, segs);
    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uVelocity: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uIntensity: { value: 0.9 },
      },
    });
    const terrain = new THREE.Mesh(planeGeo, shaderMat);
    scene.add(terrain);

    const pointerTarget = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.set(
        (e.clientX / window.innerWidth - 0.5) * 2,
        -(e.clientY / window.innerHeight - 0.5) * 2
      );
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();
    let frameId = 0;
    let timerIds: number[] = [];
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const t = (performance.now() - startTime) / 1000;
      const isLite = fxModeRef.current === 'lite';
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollNorm = window.scrollY / maxScroll;

      shaderMat.uniforms.uTime.value = isLite ? t * 0.35 : t;
      shaderMat.uniforms.uScroll.value = THREE.MathUtils.lerp(
        shaderMat.uniforms.uScroll.value,
        scrollNorm,
        0.08
      );
      shaderMat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
        shaderMat.uniforms.uVelocity.value,
        scrollVelocityRef.current,
        0.12
      );
      shaderMat.uniforms.uPointer.value.lerp(pointerTarget, 0.06);
      shaderMat.uniforms.uIntensity.value = isLite ? 0.35 : 0.88;

      renderer.render(scene, camera);

      if (!disposed) {
        if (isSoftwareGl) {
          scheduleAfterDraw(renderer.getContext(), tick, (id) => {
            timerIds.push(id);
          });
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      shaderMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollVelocityRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
    />
  );
}
