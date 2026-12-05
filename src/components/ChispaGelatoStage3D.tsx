import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, ContactShadows, Environment, Float, Lightformer, useGLTF } from '@react-three/drei';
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
  tintColor: string;
  ratings: {
    dulce: number;
    cremoso: number;
    frutal: number;
    crujiente: number;
  };
}

export const CHISPA_FLAVORS: ChispaFlavor[] = [
  {
    id: 'chocolate-vainilla',
    number: 'N° 01',
    code: 'CHOCOLATE & VAINILLA',
    name: 'CHOCOLATE & VAINILLA',
    subtitle: 'El remolino clásico más cremoso en Barquillo San Francisco.',
    description: 'Cacao intenso y vainilla natural en un equilibrio perfecto.',
    bg: '#d81560',
    stageColor: '#f28cb1',
    archColor: '#b80e50',
    accentColor: '#ffb000',
    tintColor: '#ffffff',
    ratings: { dulce: 4, cremoso: 5, frutal: 1, crujiente: 5 },
  },
  {
    id: 'cookies-cream',
    number: 'N° 02',
    code: 'COOKIES & CREAM',
    name: 'COOKIES & CREAM',
    subtitle: 'Crema helada con trozos crocantes de galleta de cacao.',
    description: 'El favorito de quienes buscan textura y cremosidad.',
    bg: '#2b2440',
    stageColor: '#8d82b8',
    archColor: '#1d1730',
    accentColor: '#ffb000',
    tintColor: '#e8e4f0',
    ratings: { dulce: 5, cremoso: 5, frutal: 1, crujiente: 5 },
  },
  {
    id: 'pistacho',
    number: 'N° 03',
    code: 'PISTACHO',
    name: 'PISTACHO ARTESANAL',
    subtitle: 'Tostado suave, fresco y con carácter de gelatería real.',
    description: 'Pistacho seleccionado sobre Barquillo San Francisco.',
    bg: '#1f9d57',
    stageColor: '#7bd9a2',
    archColor: '#137840',
    accentColor: '#ffb000',
    tintColor: '#cce8c2',
    ratings: { dulce: 3, cremoso: 5, frutal: 2, crujiente: 5 },
  },
  {
    id: 'vainilla',
    number: 'N° 04',
    code: 'VAINILLA',
    name: 'VAINILLA CREMOSA',
    subtitle: 'Suave, aromática y clásica como tiene que ser.',
    description: 'Vainilla artesanal servida en barquillo crujiente.',
    bg: '#e2581c',
    stageColor: '#f5a578',
    archColor: '#ba4210',
    accentColor: '#ffb000',
    tintColor: '#fff5dc',
    ratings: { dulce: 4, cremoso: 5, frutal: 1, crujiente: 5 },
  },
  {
    id: 'frambuesa',
    number: 'N° 05',
    code: 'FRAMBUESA',
    name: 'FRAMBUESA & CREMA',
    subtitle: 'Ácida, fresca y del color de una muy buena decisión.',
    description: 'Frambuesa natural con crema helada artesanal.',
    bg: '#00968f',
    stageColor: '#7ad4ce',
    archColor: '#00756f',
    accentColor: '#ffb000',
    tintColor: '#ffd4df',
    ratings: { dulce: 3, cremoso: 4, frutal: 5, crujiente: 5 },
  },
];

function RealisticHeladoGLB({
  flavor,
  scoopsCount,
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
}) {
  const { scene } = useGLTF('/models/helado.glb');

  // Clone once so we can safely adjust materials & normalize scale
  const { clonedScene, normalizedScale } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    // Normalize height to ~3.2 units so it sits heroically on the pedestal
    const scale = 3.2 / maxDim;
    return { clonedScene: clone, normalizedScale: scale };
  }, [scene]);

  // Apply subtle realistic tint to ice-cream meshes while preserving waffle cone texture
  useEffect(() => {
    const tint = new THREE.Color(flavor.tintColor);
    clonedScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const name = (mesh.name || '').toLowerCase();
        const isCone = name.includes('cone') || name.includes('waffle') || name.includes('barquillo');
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (!isCone && mat.color) {
            mat.color.copy(tint);
            mat.roughness = Math.min(mat.roughness ?? 0.4, 0.35);
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [clonedScene, flavor.tintColor]);

  // Slight heroic scale boost for Simple -> Doble -> Triple
  const sizeMultiplier = scoopsCount === 1 ? 0.92 : scoopsCount === 2 ? 1.0 : 1.08;

  return (
    <Center>
      <primitive
        object={clonedScene}
        scale={normalizedScale * sizeMultiplier}
      />
    </Center>
  );
}

useGLTF.preload('/models/helado.glb');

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
    state.camera.lookAt(0, THREE.MathUtils.lerp(0.15, 0.45, p), 0);

    // 2. Hero GLB cone 360° scroll rotation + playful tilt
    if (coneGroupRef.current) {
      const targetRotY = p * Math.PI * 4 + t * 0.35;
      const targetRotZ = Math.sin(p * Math.PI * 2) * 0.18;
      const targetPosY = 0.25 + Math.sin(p * Math.PI) * 0.32;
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

      {/* Realistic GLB Ice Cream Cone */}
      <Float speed={1.4} rotationIntensity={0.05} floatIntensity={0.14}>
        <group ref={coneGroupRef} position={[0, 0.25, 0]}>
          <Suspense fallback={null}>
            <RealisticHeladoGLB flavor={flavor} scoopsCount={scoopsCount} />
          </Suspense>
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
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <hemisphereLight args={['#fff8ee', '#4a1d31', 1.1]} />
        <directionalLight position={[4, 7, 6]} intensity={1.7} color="#fff2d8" />
        <pointLight position={[-4, 3, 2]} intensity={0.85} color="#ffb000" />

        {/* Lightweight local studio reflections (zero external HDRI download!) */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="ring" intensity={1.6} position={[0, 5, 2]} scale={6} color="#fff6e5" />
          <Lightformer form="rect" intensity={1.2} position={[-5, 2, 3]} scale={[4, 4, 1]} color="#ffd79a" />
          <Lightformer form="rect" intensity={1.0} position={[5, 1, 2]} scale={[4, 4, 1]} color="#ffffff" />
        </Environment>

        <ScrollChoreographedStage
          flavor={flavor}
          scoopsCount={scoopsCount}
          scrollProgressRef={scrollProgressRef}
        />

        <ContactShadows
          frames={1}
          resolution={256}
          position={[0, -2.18, 0]}
          opacity={0.34}
          scale={11}
          blur={2}
          far={4}
        />
      </Canvas>
    </div>
  );
}
