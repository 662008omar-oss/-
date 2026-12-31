import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { motion } from 'framer-motion';
import { detectSoftwareWebGL, scheduleAfterDraw } from '../utils/webgl';

interface BootSequenceProps {
  onComplete: () => void;
}

// 5x17 pixel bitmap spelling "OMH"
const OMH_PATTERN = [
  '1110010001001001',
  '1010011011001001',
  '1010010101001111',
  '1010010001001001',
  '1110010001001001',
];

const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();
const _obsidian = new THREE.Color('#0c0406');
const _crimson = new THREE.Color('#ff1e38');
const _blood = new THREE.Color('#7f1d1d');

export function BootSequence({ onComplete }: BootSequenceProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const dollyRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [dissolving, setDissolving] = useState(false);

  const triggerExit = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    dollyRef.current = true;
    setDissolving(true);
    window.setTimeout(() => onComplete(), 620);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor('#030102', 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#030102', 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 7.5, 19);

    // 3-point crimson obsidian lighting rig
    const hemi = new THREE.HemisphereLight('#ff6b7a', '#160306', 0.7);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#ffccd2', 2.4);
    keyLight.position.set(8, 14, 12);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight('#ff1e38', 18, 36);
    rimLight.position.set(-7, 4, 8);
    scene.add(rimLight);

    // 18x10 matrix = 180 instanced obsidian cubes
    const cols = 18;
    const rows = 10;
    const count = cols * rows;
    const boxSize = 0.76;
    const spacing = 0.94;

    const cubeGeo = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: '#110407',
      metalness: 0.72,
      roughness: 0.28,
    });
    const instancedCubes = new THREE.InstancedMesh(cubeGeo, cubeMat, count);
    instancedCubes.frustumCulled = false;

    // Matching glowing crimson wireframe edges via LineSegments merged geometry
    const edgeBase = new THREE.EdgesGeometry(cubeGeo);
    const edgePositions = edgeBase.attributes.position.array as Float32Array;
    const mergedEdgeVerts = new Float32Array(edgePositions.length * count);
    const isOmhFlags = new Uint8Array(count);
    const basePositions = new Float32Array(count * 3);

    const patternRowOffset = 2;
    const patternColOffset = 1;

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * spacing;
        const y = ((rows - 1) / 2 - r) * spacing;
        const z = 0;

        basePositions[idx * 3] = x;
        basePositions[idx * 3 + 1] = y;
        basePositions[idx * 3 + 2] = z;

        const pr = r - patternRowOffset;
        const pc = c - patternColOffset;
        const isOmh =
          pr >= 0 &&
          pr < OMH_PATTERN.length &&
          pc >= 0 &&
          pc < OMH_PATTERN[0].length &&
          OMH_PATTERN[pr][pc] === '1';

        isOmhFlags[idx] = isOmh ? 1 : 0;

        _dummy.position.set(x, y, z);
        _dummy.updateMatrix();
        instancedCubes.setMatrixAt(idx, _dummy.matrix);
        instancedCubes.setColorAt(idx, isOmh ? _crimson : _obsidian);

        // Initial edge verts
        const baseOff = idx * edgePositions.length;
        for (let v = 0; v < edgePositions.length; v += 3) {
          mergedEdgeVerts[baseOff + v] = edgePositions[v] + x;
          mergedEdgeVerts[baseOff + v + 1] = edgePositions[v + 1] + y;
          mergedEdgeVerts[baseOff + v + 2] = edgePositions[v + 2] + z;
        }

        idx++;
      }
    }

    instancedCubes.instanceMatrix.needsUpdate = true;
    if (instancedCubes.instanceColor) instancedCubes.instanceColor.needsUpdate = true;
    scene.add(instancedCubes);

    const edgesGeo = new THREE.BufferGeometry();
    edgesGeo.setAttribute('position', new THREE.BufferAttribute(mergedEdgeVerts, 3));
    const edgesMat = new THREE.LineBasicMaterial({
      color: '#ff1e38',
      transparent: true,
      opacity: 0.42,
    });
    const edgeLines = new THREE.LineSegments(edgesGeo, edgesMat);
    edgeLines.frustumCulled = false;
    scene.add(edgeLines);

    // Sweeping laser scan plane
    const scanGeo = new THREE.PlaneGeometry(0.14, rows * spacing + 4);
    const scanMat = new THREE.MeshBasicMaterial({
      color: '#ff1e38',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanBeam = new THREE.Mesh(scanGeo, scanMat);
    scanBeam.position.set(-10, 0, 1.4);
    scene.add(scanBeam);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerExit();
    };
    window.addEventListener('keydown', onKeyDown);

    const startTime = performance.now();
    const totalDuration = 3200;
    let frameId = 0;
    let timerIds: number[] = [];
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const elapsedMs = performance.now() - startTime;
      const t = elapsedMs / 1000;
      const pct = Math.min(1, elapsedMs / totalDuration);

      // Update loader telemetry smoothly (rounded steps to minimize React rerenders)
      const pctInt = Math.min(100, Math.round(pct * 100));
      setProgress((prev) => (prev === pctInt ? prev : pctInt));

      // Scan beam sweeps across matrix
      const scanX = THREE.MathUtils.lerp(-11, 11, (elapsedMs % 2200) / 2200);
      scanBeam.position.x = scanX;

      const assemblePhase = THREE.MathUtils.smoothstep(pct, 0.25, 0.7);
      const explodePhase = dollyRef.current
        ? Math.min(1, (elapsedMs - Math.min(elapsedMs, totalDuration - 200)) / 500 + 0.35)
        : THREE.MathUtils.smoothstep(pct, 0.85, 1.0);

      const posAttr = edgesGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const isOmh = isOmhFlags[i] === 1;

        const dist = Math.hypot(bx, by);
        const rippleZ = Math.sin(dist * 0.72 - t * 4.2) * 0.85 * (1 - assemblePhase * 0.65);
        const targetOmhZ = isOmh ? 1.85 * assemblePhase : -0.95 * assemblePhase;
        const burstZ = isOmh ? explodePhase * 9.5 : -explodePhase * 5.2;
        const burstSpread = 1 + explodePhase * (isOmh ? 0.32 : 0.7);

        const fx = bx * burstSpread;
        const fy = by * burstSpread;
        const fz = rippleZ + targetOmhZ + burstZ;

        const rot = (1 - assemblePhase) * Math.sin(t * 2 + dist) * 0.25 + explodePhase * 0.4;
        const sc = isOmh ? 1.05 + assemblePhase * 0.12 : Math.max(0.18, 1 - assemblePhase * 0.35);

        _dummy.position.set(fx, fy, fz);
        _dummy.rotation.set(rot * 0.6, rot, 0);
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        instancedCubes.setMatrixAt(i, _dummy.matrix);

        // Scanline highlight
        const nearScan = Math.max(0, 1 - Math.abs(bx - scanX) / 2.2);
        if (isOmh) {
          _targetColor.copy(_blood).lerp(_crimson, 0.35 + assemblePhase * 0.65);
        } else {
          _targetColor.copy(_obsidian).lerp(_crimson, nearScan * 0.48);
        }
        instancedCubes.setColorAt(i, _targetColor);

        // Keep wireframe edges aligned to cube positions (lightweight translate + scale)
        const baseOff = i * edgePositions.length;
        for (let v = 0; v < edgePositions.length; v += 3) {
          arr[baseOff + v] = edgePositions[v] * sc + fx;
          arr[baseOff + v + 1] = edgePositions[v + 1] * sc + fy;
          arr[baseOff + v + 2] = edgePositions[v + 2] * sc + fz;
        }
      }

      instancedCubes.instanceMatrix.needsUpdate = true;
      if (instancedCubes.instanceColor) instancedCubes.instanceColor.needsUpdate = true;
      posAttr.needsUpdate = true;

      // Magnetic orbit + dolly-in transition straight into Hero
      const targetCamX = pointerX * 2.4 + Math.sin(t * 0.6) * 0.8;
      const targetCamY = -pointerY * 1.6 + (1 - assemblePhase) * 3.8;
      const targetCamZ = dollyRef.current
        ? 6.2
        : THREE.MathUtils.lerp(20, 15.2, assemblePhase) - explodePhase * 6.5;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.08);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.08);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.08);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (pct >= 1 && !completedRef.current) {
        triggerExit();
      }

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
      window.removeEventListener('keydown', onKeyDown);
      cubeGeo.dispose();
      cubeMat.dispose();
      edgeBase.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      scanGeo.dispose();
      scanMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-label="OMH 3D Boot Sequence"
      initial={{ opacity: 1 }}
      animate={{ opacity: dissolving ? 0 : 1, scale: dissolving ? 1.06 : 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#030102]"
    >
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-6 py-5 md:px-10">
        <div className="font-hud text-xs tracking-[0.22em] text-[#A1A1AA]">
          OMH <span className="text-[#FF1E38]">/</span> BOOT MATRIX
        </div>

        <button
          type="button"
          onClick={triggerExit}
          data-cursor="ENTER"
          className="pointer-events-auto rounded-full border border-[#FF1E38]/55 bg-[#0e0305] px-5 py-2 font-hud text-xs font-semibold tracking-[0.14em] text-[#F9FAFB] transition-colors duration-200 hover:bg-[#FF1E38] hover:text-white cursor-pointer"
        >
          SKIP INTRO
        </button>
      </div>

      {/* Bottom telemetry progress readout */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 py-6 md:px-10">
        <div className="mx-auto flex max-w-5xl items-end justify-between gap-6">
          <div>
            <div className="font-hud text-[11px] tracking-[0.22em] text-[#A1A1AA]">
              ASSEMBLING INSTANCED MONOGRAM
            </div>
            <div className="mt-1.5 h-[2px] w-48 overflow-hidden bg-[#3B070C] sm:w-72">
              <div
                className="h-full origin-left bg-[#FF1E38] transition-transform duration-150"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          </div>
          <div className="font-hud text-3xl font-bold leading-none text-[#F9FAFB] md:text-4xl">
            {String(progress).padStart(2, '0')}
            <span className="text-[#FF1E38]">%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
