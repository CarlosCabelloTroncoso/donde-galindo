import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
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
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cf8d46';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#7d4719';
  ctx.lineWidth = 7;
  const step = 36;
  for (let i = -512; i < 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 512, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 512);
    ctx.lineTo(i + 512, 0);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createSculptedScoop(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.56, 5);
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

function StageAndGelato({
  flavor,
  scoopsCount,
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
}) {
  const coneGroupRef = useRef<THREE.Group>(null);
  const waffleTexture = useMemo(() => createWaffleTexture(), []);
  const scoopGeo1 = useMemo(() => createSculptedScoop(1.2), []);
  const scoopGeo2 = useMemo(() => createSculptedScoop(3.8), []);
  const scoopGeo3 = useMemo(() => createSculptedScoop(6.4), []);

  useFrame((state) => {
    if (!coneGroupRef.current) return;
    coneGroupRef.current.rotation.y = state.clock.getElapsedTime() * 0.35;
  });

  return (
    <group position={[0, -0.45, 0]}>
      {/* Central Circular Pedestal (Chispa signature) */}
      <mesh position={[0, -1.55, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.55, 1.6, 0.36, 64]} />
        <meshStandardMaterial color={flavor.stageColor} roughness={0.35} metalness={0.05} />
      </mesh>

      {/* Left Stepped Geometric Blocks */}
      <mesh position={[-2.65, -1.15, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.55, 1.2]} />
        <meshStandardMaterial color={flavor.stageColor} roughness={0.3} />
      </mesh>
      <mesh position={[-3.05, -0.75, -0.9]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.45, 1.0]} />
        <meshStandardMaterial color={flavor.archColor} roughness={0.28} />
      </mesh>

      {/* Right Bold 3D Arch (Chispa signature) */}
      <group position={[2.25, -0.25, -0.35]} rotation={[0, -0.25, 0]}>
        <mesh position={[-0.95, -0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 1.5, 0.48]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        <mesh position={[0.95, -0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 1.5, 0.48]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.95, 0.22, 24, 48, Math.PI]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.25} />
        </mesh>
        {/* Cylinder + Glossy Marigold Sphere inside the Arch */}
        <mesh position={[0, -0.95, -0.2]} castShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.85, 32]} />
          <meshStandardMaterial color={flavor.archColor} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.15, -0.2]} castShadow>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshPhysicalMaterial
            color={flavor.accentColor}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
      </group>

      {/* Glossy Accent Marbles around Pedestal */}
      <mesh position={[1.15, -1.18, 0.95]} castShadow>
        <sphereGeometry args={[0.26, 32, 32]} />
        <meshPhysicalMaterial color={flavor.archColor} roughness={0.05} metalness={0.4} clearcoat={1} />
      </mesh>
      <mesh position={[-1.55, -1.25, 0.5]} castShadow>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshPhysicalMaterial color="#f8efdd" roughness={0.18} clearcoat={0.8} />
      </mesh>

      {/* Hero 3D Barquillo San Francisco Gelato Cone */}
      <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.18}>
        <group ref={coneGroupRef} position={[0, -0.15, 0]}>
          {/* Waffle Cone */}
          <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
            <coneGeometry args={[0.56, 1.95, 48]} />
            <meshStandardMaterial
              map={waffleTexture}
              bumpMap={waffleTexture}
              bumpScale={0.04}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.54, 0.055, 18, 48]} />
            <meshStandardMaterial color="#b57433" roughness={0.7} />
          </mesh>

          {/* Scoop 1 (Simple) */}
          <mesh geometry={scoopGeo1} position={[0, 0.72, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial color={flavor.scoops[0]} roughness={0.35} clearcoat={0.25} />
          </mesh>

          {/* Scoop 2 (Doble) */}
          {scoopsCount >= 2 && (
            <mesh geometry={scoopGeo2} position={[0, 1.38, 0]} scale={0.94} castShadow receiveShadow>
              <meshPhysicalMaterial color={flavor.scoops[1]} roughness={0.35} clearcoat={0.25} />
            </mesh>
          )}

          {/* Scoop 3 (Triple) + Wafer Roll */}
          {scoopsCount >= 3 && (
            <group>
              <mesh geometry={scoopGeo3} position={[0, 1.98, 0]} scale={0.86} castShadow receiveShadow>
                <meshPhysicalMaterial color={flavor.scoops[2]} roughness={0.35} clearcoat={0.25} />
              </mesh>
              <mesh position={[0.32, 2.38, 0.06]} rotation={[0.18, 0.2, -0.46]} castShadow>
                <cylinderGeometry args={[0.06, 0.06, 0.92, 18]} />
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
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
}) {
  return (
    <div className="h-full w-full cursor-grab active:cursor-grabbing">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.65, 6.2], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.75} color="#fff6eb" />
        <directionalLight
          position={[4, 7, 6]}
          intensity={1.7}
          color="#fff1d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-4, 3, 2]} intensity={0.8} color="#ffb000" />
        <StageAndGelato flavor={flavor} scoopsCount={scoopsCount} />
        <ContactShadows position={[0, -2.18, 0]} opacity={0.35} scale={11} blur={2.2} far={4} />
        <Environment preset="sunset" />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.9} minPolarAngle={Math.PI / 3.2} />
      </Canvas>
    </div>
  );
}
