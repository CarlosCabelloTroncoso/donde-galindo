import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface GelatoSceneProps {
  scrollProgress: number; // 0 to 1
}

function createWaffleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Warm toasted wafer base
  ctx.fillStyle = '#c88c4b';
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal waffle grid
  ctx.strokeStyle = '#8b5523';
  ctx.lineWidth = 4;
  const step = 24;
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

  // Subtle toasted highlights
  ctx.strokeStyle = 'rgba(255, 224, 178, 0.28)';
  ctx.lineWidth = 2;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i + 3, 0);
    ctx.lineTo(i + 259, 256);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function GelatoScoop({
  color,
  emissive = '#000000',
  yTarget,
  visibleFactor,
  scale = 1,
}: {
  color: string;
  emissive?: string;
  yTarget: number;
  visibleFactor: number; // 0 to 1
  scale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const clamped = THREE.MathUtils.clamp(visibleFactor, 0, 1);
    const eased = 1 - Math.pow(1 - clamped, 3);
    const targetY = THREE.MathUtils.lerp(yTarget + 2.4, yTarget, eased);
    const targetScale = THREE.MathUtils.lerp(0.01, scale, eased);

    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 8)
    );
    const s = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      Math.min(1, delta * 8)
    );
    groupRef.current.scale.setScalar(s);
  });

  // Creamy scoop made of main sphere + organic ruffled base ring
  const ruffles = useMemo(() => {
    const items: { angle: number; r: number; size: number }[] = [];
    const count = 9;
    for (let i = 0; i < count; i++) {
      items.push({
        angle: (i / count) * Math.PI * 2,
        r: 0.44,
        size: 0.22 + (i % 2) * 0.04,
      });
    }
    return items;
  }, []);

  return (
    <group ref={groupRef} position={[0, yTarget + 2.4, 0]} scale={0.01}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.56, 36, 36]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.06}
          roughness={0.42}
          metalness={0.04}
        />
      </mesh>
      {ruffles.map((ruffle, idx) => (
        <mesh
          key={idx}
          position={[
            Math.cos(ruffle.angle) * ruffle.r,
            -0.24,
            Math.sin(ruffle.angle) * ruffle.r,
          ]}
          castShadow
        >
          <sphereGeometry args={[ruffle.size, 18, 18]} />
          <meshStandardMaterial
            color={color}
            roughness={0.45}
            metalness={0.04}
          />
        </mesh>
      ))}
    </group>
  );
}

function IceCreamAssembly({ scrollProgress }: GelatoSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const waferRollRef = useRef<THREE.Mesh>(null);
  const waffleTexture = useMemo(() => createWaffleTexture(), []);

  // Scroll milestones:
  // 0.00 -> 0.33 : Simple (1 scoop)
  // 0.33 -> 0.66 : Doble (2 scoops)
  // 0.66 -> 1.00 : Triple (3 scoops + wafer roll)
  const scoop1Factor = THREE.MathUtils.clamp(scrollProgress * 4 + 0.65, 0, 1);
  const scoop2Factor = THREE.MathUtils.clamp((scrollProgress - 0.28) * 4.5, 0, 1);
  const scoop3Factor = THREE.MathUtils.clamp((scrollProgress - 0.62) * 4.5, 0, 1);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const t = state.clock.getElapsedTime();

    // Smooth rotation driven by scroll + gentle idle spin
    const targetRotY = scrollProgress * Math.PI * 3 + t * 0.28;
    const targetRotZ = Math.sin(scrollProgress * Math.PI) * 0.14;
    const targetPosY = THREE.MathUtils.lerp(-0.2, -0.55, scrollProgress);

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

    if (waferRollRef.current) {
      const s = THREE.MathUtils.lerp(
        waferRollRef.current.scale.x,
        scoop3Factor > 0.2 ? 1 : 0.001,
        Math.min(1, delta * 7)
      );
      waferRollRef.current.scale.setScalar(s);
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.28}>
      <group ref={rootRef} position={[0, -0.2, 0]}>
        {/* Barquillo San Francisco (Waffle Cone) */}
        <mesh position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.56, 2.05, 36, 1, false]} />
          <meshStandardMaterial
            map={waffleTexture}
            bumpMap={waffleTexture}
            bumpScale={0.03}
            roughness={0.72}
            metalness={0.05}
          />
        </mesh>

        {/* Rim of the cone */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.54, 0.05, 16, 36]} />
          <meshStandardMaterial color="#b97b3b" roughness={0.75} />
        </mesh>

        {/* Scoop 1: Vainilla / Crema Artesanal (Simple) */}
        <GelatoScoop
          color="#f6e7c8"
          emissive="#f5d9a6"
          yTarget={0.42}
          visibleFactor={scoop1Factor}
          scale={1.02}
        />

        {/* Scoop 2: Frambuesa / Frutilla (Doble) */}
        <GelatoScoop
          color="#d95b72"
          emissive="#8a2034"
          yTarget={1.12}
          visibleFactor={scoop2Factor}
          scale={0.95}
        />

        {/* Scoop 3: Chocolate / Manjar (Triple) */}
        <GelatoScoop
          color="#6b3e26"
          emissive="#3b1d0e"
          yTarget={1.76}
          visibleFactor={scoop3Factor}
          scale={0.88}
        />

        {/* Crispy Wafer Roll garnish on Triple */}
        <mesh
          ref={waferRollRef}
          position={[0.35, 2.2, 0.1]}
          rotation={[0.15, 0.2, -0.45]}
          scale={0.001}
          castShadow
        >
          <cylinderGeometry args={[0.065, 0.065, 0.95, 16]} />
          <meshStandardMaterial color="#d49b54" roughness={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

export function GelatoScene3D({ scrollProgress }: GelatoSceneProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 5.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.65} color="#fff3e0" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.6}
          color="#ffe4b5"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-4, 2, -2]} intensity={0.9} color="#d4a353" />
        <spotLight
          position={[0, 6, 2]}
          angle={0.45}
          penumbra={1}
          intensity={1.1}
          color="#fff0d4"
        />

        <IceCreamAssembly scrollProgress={scrollProgress} />

        <Sparkles
          count={32}
          scale={5.5}
          size={2.2}
          speed={0.35}
          color="#d4a353"
          opacity={0.45}
        />

        <ContactShadows
          position={[0, -2.25, 0]}
          opacity={0.45}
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
