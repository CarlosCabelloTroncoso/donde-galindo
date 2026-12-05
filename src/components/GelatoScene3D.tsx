import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export interface FlavorPreset {
  id: string;
  name: string;
  scoops: [string, string, string];
  sauce: string;
}

export const FLAVOR_PRESETS: FlavorPreset[] = [
  {
    id: 'clasico',
    name: 'Vainilla · Frambuesa · Chocolate',
    scoops: ['#f4e3c1', '#c94a63', '#4e2a18'],
    sauce: '#3b1c0e',
  },
  {
    id: 'chileno',
    name: 'Lúcuma · Manjar · Pistacho',
    scoops: ['#e5a94c', '#b56e35', '#8fb36b'],
    sauce: '#6b3a17',
  },
  {
    id: 'berries',
    name: 'Crema · Arándano · Frutilla',
    scoops: ['#f7efe2', '#6b4c7a', '#d4586a'],
    sauce: '#7a1f36',
  },
];

interface GelatoSceneProps {
  scrollProgress: number;
  flavorPreset: FlavorPreset;
}

function createWaffleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c4833f';
  ctx.fillRect(0, 0, 512, 512);

  // Deep toasted grid
  ctx.strokeStyle = '#784418';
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

  // Golden highlights
  ctx.strokeStyle = 'rgba(255, 228, 181, 0.32)';
  ctx.lineWidth = 3;
  for (let i = -512; i < 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i + 5, 0);
    ctx.lineTo(i + 517, 512);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

// Creates an organic, hand-scooped gelato geometry with subtle artisanal ridges
function createSculptedScoopGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.58, 5);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const angle = Math.atan2(v.z, v.x);
    const yNorm = v.y / 0.58;

    // Organic artisanal scoop texture + slight bottom skirt flare
    const n1 = Math.sin(v.x * 6.5 + seed) * Math.cos(v.y * 5.2 - seed) * Math.sin(v.z * 6.1);
    const n2 = Math.sin(angle * 7 + yNorm * 4 + seed) * 0.035;
    const skirt = yNorm < -0.25 ? Math.sin(angle * 9 + seed) * 0.065 * Math.abs(yNorm + 0.25) : 0;

    const displacement = 1 + n1 * 0.055 + n2 + skirt;
    v.multiplyScalar(displacement);

    // Flatten slightly at the bottom so scoops nest naturally
    if (v.y < -0.34) {
      v.y = -0.34 + (v.y + 0.34) * 0.4;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

function SculptedScoop({
  color,
  yTarget,
  visibleFactor,
  scale = 1,
  seed = 1,
}: {
  color: string;
  yTarget: number;
  visibleFactor: number;
  scale?: number;
  seed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => createSculptedScoopGeometry(seed), [seed]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const clamped = THREE.MathUtils.clamp(visibleFactor, 0, 1);
    const eased = 1 - Math.pow(1 - clamped, 3);
    const targetY = THREE.MathUtils.lerp(yTarget + 2.5, yTarget, eased);
    const targetScale = THREE.MathUtils.lerp(0.01, scale, eased);

    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      targetY,
      Math.min(1, delta * 8)
    );
    const s = THREE.MathUtils.lerp(
      meshRef.current.scale.x,
      targetScale,
      Math.min(1, delta * 8)
    );
    meshRef.current.scale.setScalar(s);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[0, yTarget + 2.5, 0]}
      scale={0.01}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        color={color}
        roughness={0.38}
        metalness={0.02}
        clearcoat={0.22}
        clearcoatRoughness={0.35}
        sheen={0.35}
        sheenColor="#fff8ee"
      />
    </mesh>
  );
}

function IceCreamAssembly({ scrollProgress, flavorPreset }: GelatoSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const garnishRef = useRef<THREE.Group>(null);
  const waffleTexture = useMemo(() => createWaffleTexture(), []);

  const scoop1Factor = THREE.MathUtils.clamp(scrollProgress * 4 + 0.7, 0, 1);
  const scoop2Factor = THREE.MathUtils.clamp((scrollProgress - 0.28) * 4.5, 0, 1);
  const scoop3Factor = THREE.MathUtils.clamp((scrollProgress - 0.62) * 4.5, 0, 1);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const t = state.clock.getElapsedTime();

    const targetRotY = scrollProgress * Math.PI * 2.8 + t * 0.22;
    const targetRotZ = Math.sin(scrollProgress * Math.PI) * 0.12;
    const targetPosY = THREE.MathUtils.lerp(-0.18, -0.58, scrollProgress);

    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 5)
    );
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      targetRotZ,
      Math.min(1, delta * 5)
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetPosY,
      Math.min(1, delta * 5)
    );

    if (garnishRef.current) {
      const s = THREE.MathUtils.lerp(
        garnishRef.current.scale.x,
        scoop3Factor > 0.3 ? 1 : 0.001,
        Math.min(1, delta * 7)
      );
      garnishRef.current.scale.setScalar(s);
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.24}>
      <group ref={rootRef} position={[0, -0.18, 0]}>
        {/* Barquillo San Francisco */}
        <mesh position={[0, -0.96, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.57, 2.1, 48, 1, false]} />
          <meshStandardMaterial
            map={waffleTexture}
            bumpMap={waffleTexture}
            bumpScale={0.04}
            roughness={0.68}
            metalness={0.06}
          />
        </mesh>

        {/* Toasted cone rim */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.55, 0.055, 20, 48]} />
          <meshStandardMaterial color="#b27232" roughness={0.7} />
        </mesh>

        {/* Scoop 1 (Simple) */}
        <SculptedScoop
          color={flavorPreset.scoops[0]}
          yTarget={0.42}
          visibleFactor={scoop1Factor}
          scale={1.04}
          seed={1.3}
        />

        {/* Scoop 2 (Doble) */}
        <SculptedScoop
          color={flavorPreset.scoops[1]}
          yTarget={1.12}
          visibleFactor={scoop2Factor}
          scale={0.96}
          seed={3.7}
        />

        {/* Scoop 3 (Triple) */}
        <SculptedScoop
          color={flavorPreset.scoops[2]}
          yTarget={1.76}
          visibleFactor={scoop3Factor}
          scale={0.88}
          seed={6.1}
        />

        {/* Triple Garnish: Glossy sauce cap + Crispy Wafer Roll */}
        <group ref={garnishRef} scale={0.001}>
          <mesh position={[0, 2.02, 0]} castShadow>
            <sphereGeometry args={[0.38, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
            <meshPhysicalMaterial
              color={flavorPreset.sauce}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          <mesh
            position={[0.36, 2.22, 0.08]}
            rotation={[0.18, 0.25, -0.48]}
            castShadow
          >
            <cylinderGeometry args={[0.065, 0.065, 0.98, 20]} />
            <meshStandardMaterial
              map={waffleTexture}
              color="#dfb06a"
              roughness={0.55}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

export function GelatoScene3D({ scrollProgress, flavorPreset }: GelatoSceneProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 5.1], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} color="#fff1dc" />
        <directionalLight
          position={[4, 7, 5]}
          intensity={1.85}
          color="#ffe6bd"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-4, 2, -2]} intensity={1.1} color="#d4a353" />
        <spotLight
          position={[0, 6, 3]}
          angle={0.42}
          penumbra={1}
          intensity={1.2}
          color="#fff4e0"
        />

        <IceCreamAssembly
          scrollProgress={scrollProgress}
          flavorPreset={flavorPreset}
        />

        <Sparkles
          count={28}
          scale={5.2}
          size={2}
          speed={0.3}
          color="#d4a353"
          opacity={0.4}
        />

        <ContactShadows
          position={[0, -2.25, 0]}
          opacity={0.5}
          scale={7}
          blur={2.4}
          far={4}
          color="#000000"
        />
        <Environment preset="sunset" />
      </Canvas>
    </div>
  );
}
