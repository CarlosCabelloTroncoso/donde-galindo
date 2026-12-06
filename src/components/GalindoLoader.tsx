import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function SpinningLoaderCone() {
  const { scene } = useGLTF('/models/helado.glb');
  const groupRef = useRef<THREE.Group>(null);

  const { clonedScene, scale } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return { clonedScene: clone, scale: 3.1 / maxDim };
  }, [scene]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 2.2;
    groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 3) * 0.12;
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={clonedScene} scale={scale} />
      </Center>
    </group>
  );
}

export function GalindoLoader() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const duration = 1500;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 160);
        setTimeout(() => setDone(true), 860);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#d81560] px-6 py-8 text-[#f8efdd] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-10 ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Top Bar */}
      <div className="relative z-10 flex w-full max-w-[1440px] items-center justify-between">
        <span className="font-mono-label text-[11px] text-[#f8efdd]/85">
          DONDE GALINDO · GELATERÍA ARTESANAL
        </span>
        <span className="font-mono-label text-[11px] text-[#ffb000]">
          BARQUILLOS SAN FRANCISCO
        </span>
      </div>

      {/* Giant Background Wordmark behind 3D Cone (Chispa signature) */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="h-64 w-64 rounded-full bg-[#ffb000]/55 sm:h-80 sm:w-80" />
        <span className="font-display absolute select-none text-[22vw] leading-none text-[#f8efdd]/25">
          GALINDO
        </span>
      </div>

      {/* Real 3D GLB Ice Cream Cone Spinning */}
      <div className="relative z-10 h-[48vh] w-full max-w-md">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.2, 5.2], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <hemisphereLight args={['#fff8ee', '#4a1d31', 1.25]} />
          <directionalLight position={[4, 6, 5]} intensity={1.7} color="#fff1d6" />
          <pointLight position={[-4, 2, 2]} intensity={0.9} color="#ffb000" />
          <Suspense fallback={null}>
            <SpinningLoaderCone />
          </Suspense>
        </Canvas>
      </div>

      {/* Bottom Chispa-style Counter + Progress Bar */}
      <div className="relative z-10 w-full max-w-[1440px]">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="font-script text-3xl text-[#ffb000] sm:text-4xl">
              sirviendo tu barquillo...
            </p>
          </div>
          <span className="font-display text-5xl text-[#f8efdd] sm:text-6xl">
            {String(progress).padStart(2, '0')}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f8efdd]/20">
          <div
            className="h-full rounded-full bg-[#ffb000] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
