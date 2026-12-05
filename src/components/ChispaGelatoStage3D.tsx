import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';

export interface ChispaFlavor {
  id: string;
  number: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  bg: string;
  stageColor: string;
  archColor: string;
  accentColor: string;
  scoops: [string, string, string];
  sauce: string;
  ratings: {
    dulce: number;
    cremoso: number;
    frutal: number;
    crujiente: number;
  };
}

export const CHISPA_FLAVORS: ChispaFlavor[] = [
  {
    id: 'frambuesa',
    number: 'N° 01',
    code: 'LA FRAMBUESA',
    name: 'FRAMBUESA & CREMA',
    subtitle: 'Ácida, cremosa y del color de una muy buena decisión.',
    description: 'Gelato artesanal en Barquillo San Francisco recién horneado.',
    bg: '#d81560',
    stageColor: '#f28cb1',
    archColor: '#b80e50',
    accentColor: '#ffb000',
    scoops: ['#f8efdd', '#e04274', '#a80c48'],
    sauce: '#7d0632',
    ratings: { dulce: 3, cremoso: 4, frutal: 5, crujiente: 5 },
  },
  {
    id: 'lucuma',
    number: 'N° 02',
    code: 'LA LÚCUMA',
    name: 'LÚCUMA MANJAR',
    subtitle: 'El clásico chileno que nunca falla, en versión artesanal.',
    description: 'Cremosidad intensa con barquillo San Francisco crujiente.',
    bg: '#e2581c',
    stageColor: '#f5a578',
    archColor: '#ba4210',
    accentColor: '#ffb000',
    scoops: ['#f5c156', '#c97834', '#f8efdd'],
    sauce: '#783c10',
    ratings: { dulce: 5, cremoso: 5, frutal: 3, crujiente: 5 },
  },
  {
    id: 'pistacho',
    number: 'N° 03',
    code: 'EL PISTACHO',
    name: 'PISTACHO & VAINILLA',
    subtitle: 'Tostado suave, fresco y con carácter de gelatería real.',
    description: 'Pistacho seleccionado sobre barquillo artesanal.',
    bg: '#00968f',
    stageColor: '#7ad4ce',
    archColor: '#00756f',
    accentColor: '#ffb000',
    scoops: ['#95c476', '#f8efdd', '#6c9c50'],
    sauce: '#3c5e28',
    ratings: { dulce: 3, cremoso: 5, frutal: 2, crujiente: 5 },
  },
  {
    id: 'chocolate',
    number: 'N° 04',
    code: 'EL CACAO',
    name: 'CHOCOLATE BELGA',
    subtitle: 'Profundo, intenso y absolutamente irresistible.',
    description: 'Cacao puro en Barquillo San Francisco.',
    bg: '#1f9d57',
    stageColor: '#7bd9a2',
    archColor: '#137840',
    accentColor: '#ffb000',
    scoops: ['#5c321d', '#3d1e0f', '#c97834'],
    sauce: '#241007',
    ratings: { dulce: 4, cremoso: 5, frutal: 1, crujiente: 5 },
  },
];

function createWaffleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cf8d46';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#7d4719';
  ctx.lineWidth = 4;
  const step = 20;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

// Lightweight sculpted scoop (detail=3 -> 16x fewer triangles than detail=5)
function createSculptedScoop(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.56, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const angle = Math.atan2(v.z, v.x);
    const yNorm = v.y / 0.56;
    const n1 = Math.sin(v.x * 6 + seed) * Math.cos(v.y * 5 - seed) * Math.sin(v.z * 6);
    const skirt = yNorm < -0.25 ? Math.sin(angle * 9 + seed) * 0.06 * Math.abs(yNorm + 0.25) : 0;
    v.multiplyScalar(1 + n1 * 0.05 + skirt);
    if (v.y < -0.32) v.y = -0.32 + (v.y + 0.32) * 0.4;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function ScrollChoreographedStage({
  flavor,
  scoopsCount,
  scrollProgressRef,
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
  scrollProgressRef: MutableRefObject<number>;
}) {
  const coneGroupRef = useRef<THREE.Group>(null);
  const archRef = useRef<THREE.Group>(null);
  const blocksRef = useRef<THREE.Group>(null);
  const marble1Ref = useRef<THREE.Mesh>(null);
  const marble2Ref = useRef<THREE.Mesh>(null);

  const waffleTexture = useMemo(() => createWaffleTexture(), []);
  const scoopGeo1 = useMemo(() => createSculptedScoop(1.2), []);
  const scoopGeo2 = useMemo(() => createSculptedScoop(3.8), []);
  const scoopGeo3 = useMemo(() => createSculptedScoop(6.4), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const damp = Math.min(1, delta * 7);

    // 1. Camera scroll choreography + mouse parallax
    const camX = Math.sin(p * Math.PI * 1.4) * 1.15 + state.pointer.x * 0.4;
    const camY = THREE.MathUtils.lerp(0.65, 1.05, p) + state.pointer.y * 0.22;
    const camZ = THREE.MathUtils.lerp(6.4, 4.9, Math.sin(p * Math.PI));

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camX, damp);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, damp);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, damp);
    state.camera.lookAt(0, THREE.MathUtils.lerp(0.1, 0.45, p), 0);

    // 2. Hero cone 360° scroll rotation + playful tilt
    if (coneGroupRef.current) {
      const targetRotY = p * Math.PI * 4 + t * 0.35;
      const targetRotZ = Math.sin(p * Math.PI * 2) * 0.22;
      const targetPosY = -0.15 + Math.sin(p * Math.PI) * 0.35;
      coneGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        coneGroupRef.current.rotation.y,
        targetRotY,
        damp
      );
      coneGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        coneGroupRef.current.rotation.z,
        targetRotZ,
        damp
      );
      coneGroupRef.current.position.y = THREE.MathUtils.lerp(
        coneGroupRef.current.position.y,
        targetPosY,
        damp
      );
    }

    // 3. Architectural stage parallax on scroll
    if (archRef.current) {
      archRef.current.position.x = THREE.MathUtils.lerp(
        archRef.current.position.x,
        2.25 + p * 0.9,
        damp
      );
      archRef.current.rotation.y = THREE.MathUtils.lerp(
        archRef.current.rotation.y,
        -0.25 + p * 0.45,
        damp
      );
    }
    if (blocksRef.current) {
      blocksRef.current.position.x = THREE.MathUtils.lerp(
        blocksRef.current.position.x,
        -p * 0.8,
        damp
      );
      blocksRef.current.position.y = THREE.MathUtils.lerp(
        blocksRef.current.position.y,
        -p * 0.35,
        damp
      );
    }

    // 4. Floating marbles
    if (marble1Ref.current) {
      marble1Ref.current.position.y = -1.18 + Math.sin(t * 1.6 + p * 6) * 0.16;
    }
    if (marble2Ref.current) {
      marble2Ref.current.position.y = -1.25 + Math.cos(t * 1.4 + p * 5) * 0.14;
    }
  });

  return (
    <group position={[0, -0.45, 0]}>
      {/* Central Circular Pedestal */}
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[1.55, 1.6, 0.36, 36]} />
        <meshStandardMaterial color={flavor.stageColor} roughness={0.35} metalness={0.05} />
      </mesh>

      {/* Left Stepped Geometric Blocks */}
      <group ref={blocksRef}>
        <mesh position={[-2.65, -1.15, -0.6]}>
          <boxGeometry args={[1.4, 0.55, 1.2]} />
          <meshStandardMaterial color={flavor.stageColor} roughness={0.3} />
        </mesh>
        <mesh position={[-3.05, -0.75, -0.9]}>
          <boxGeometry args={[1.1, 0.45, 1.0]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.28} />
        </mesh>
      </group>

      {/* Right Bold 3D Arch */}
      <group ref={archRef} position={[2.25, -0.25, -0.35]} rotation={[0, -0.25, 0]}>
        <mesh position={[-0.95, -0.65, 0]}>
          <boxGeometry args={[0.42, 1.5, 0.48]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        <mesh position={[0.95, -0.65, 0]}>
          <boxGeometry args={[0.42, 1.5, 0.48]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <torusGeometry args={[0.95, 0.22, 16, 32, Math.PI]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.95, -0.2]}>
          <cylinderGeometry args={[0.38, 0.4, 0.85, 24]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.15, -0.2]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial color={flavor.accentColor} roughness={0.18} metalness={0.15} />
        </mesh>
      </group>

      {/* Glossy Accent Marbles */}
      <mesh ref={marble1Ref} position={[1.15, -1.18, 0.95]}>
        <sphereGeometry args={[0.26, 20, 20]} />
        <meshStandardMaterial color={flavor.archColor} roughness={0.12} metalness={0.35} />
      </mesh>
      <mesh ref={marble2Ref} position={[-1.55, -1.25, 0.5]}>
        <sphereGeometry args={[0.24, 20, 20]} />
        <meshStandardMaterial color="#f8efdd" roughness={0.2} />
      </mesh>

      {/* Hero 3D Barquillo San Francisco Gelato Cone */}
      <Float speed={1.5} rotationIntensity={0.05} floatIntensity={0.14}>
        <group ref={coneGroupRef} position={[0, -0.15, 0]}>
          <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.56, 1.95, 28]} />
            <meshStandardMaterial
              map={waffleTexture}
              bumpMap={waffleTexture}
              bumpScale={0.03}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.54, 0.055, 12, 28]} />
            <meshStandardMaterial color="#b57433" roughness={0.7} />
          </mesh>

          <mesh geometry={scoopGeo1} position={[0, 0.72, 0]}>
            <meshStandardMaterial color={flavor.scoops[0]} roughness={0.35} metalness={0.04} />
          </mesh>

          {scoopsCount >= 2 && (
            <mesh geometry={scoopGeo2} position={[0, 1.38, 0]} scale={0.94}>
              <meshStandardMaterial color={flavor.scoops[1]} roughness={0.35} metalness={0.04} />
            </mesh>
          )}

          {scoopsCount >= 3 && (
            <group>
              <mesh geometry={scoopGeo3} position={[0, 1.98, 0]} scale={0.86}>
                <meshStandardMaterial color={flavor.scoops[2]} roughness={0.35} metalness={0.04} />
              </mesh>
              <mesh position={[0.32, 2.38, 0.06]} rotation={[0.18, 0.2, -0.46]}>
                <cylinderGeometry args={[0.06, 0.06, 0.92, 12]} />
                <meshStandardMaterial map={waffleTexture} color="#e3b56f" roughness={0.55} />
              </mesh>
            </group>
          )}
        </group>
      </Float>
    </group>
  );
}

export function ChispaGelatoStage3D({
  flavor,
  scoopsCount,
  scrollProgressRef,
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
  scrollProgressRef: MutableRefObject<number>;
}) {
  return (
    <div className="h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.65, 6.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <hemisphereLight args={['#fff6eb', '#4a1d31', 1.1]} />
        <directionalLight position={[4, 7, 6]} intensity={1.55} color="#fff1d6" />
        <pointLight position={[-4, 3, 2]} intensity={0.75} color="#ffb000" />
        <ScrollChoreographedStage
          flavor={flavor}
          scoopsCount={scoopsCount}
          scrollProgressRef={scrollProgressRef}
        />
        {/* frames={1} bakes the shadow once instead of 60 times/sec! */}
        <ContactShadows
          frames={1}
          resolution={256}
          position={[0, -2.18, 0]}
          opacity={0.32}
          scale={11}
          blur={2}
          far={4}
        />
      </Canvas>
    </div>
  );
}
