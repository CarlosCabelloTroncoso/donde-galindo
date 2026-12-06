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
    bg: '#4A2E1B',
    stageColor: '#8C5E3C',
    archColor: '#331E10',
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
  {
    id: 'brownie',
    number: 'N° 06',
    code: 'BROWNIE',
    name: 'BROWNIE',
    subtitle: 'Chocolate intenso con trozos húmedos de brownie recién horneado.',
    description: 'Cacao oscuro y textura irresistible en Barquillo San Francisco.',
    bg: '#3B2318',
    stageColor: '#7A513E',
    archColor: '#26140C',
    accentColor: '#ffb000',
    tintColor: '#6b3e26',
    ratings: { dulce: 5, cremoso: 5, frutal: 1, crujiente: 5 },
  },
  {
    id: 'platano-manjar',
    number: 'N° 07',
    code: 'PLÁTANO MANJAR',
    name: 'PLÁTANO MANJAR',
    subtitle: 'Plátano maduro cremoso veteado con manjar casero chileno.',
    description: 'Dulce, nostálgico y absolutamente adictivo.',
    bg: '#B56B1E',
    stageColor: '#E3A45F',
    archColor: '#8A4E10',
    accentColor: '#ffb000',
    tintColor: '#f5d98c',
    ratings: { dulce: 5, cremoso: 5, frutal: 4, crujiente: 5 },
  },
  {
    id: 'pie-limon',
    number: 'N° 08',
    code: 'PIE DE LIMÓN',
    name: 'PIE DE LIMÓN',
    subtitle: 'Cremoso de limón sutil con merengue suave y galleta molida.',
    description: 'El equilibrio perfecto entre acidez cítrica y dulzor.',
    bg: '#5F7D2A',
    stageColor: '#A6C26D',
    archColor: '#42591B',
    accentColor: '#ffb000',
    tintColor: '#f7f2b8',
    ratings: { dulce: 4, cremoso: 4, frutal: 5, crujiente: 5 },
  },
  {
    id: 'tres-leches',
    number: 'N° 09',
    code: 'TRES LECHES',
    name: 'TRES LECHES',
    subtitle: 'Inspirado en el clásico postre chileno con notas de leche condensada.',
    description: 'Ultra cremoso y suave en cada bocado.',
    bg: '#7D4E38',
    stageColor: '#BA8B72',
    archColor: '#593423',
    accentColor: '#ffb000',
    tintColor: '#faf0df',
    ratings: { dulce: 5, cremoso: 5, frutal: 1, crujiente: 5 },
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
  const shaderRef = useRef<{ uniforms: { uFlavorMode: { value: number }; uRimY: { value: number } } } | null>(null);

  const flavorModeMap: Record<string, number> = {
    'chocolate-vainilla': 0,
    'cookies-cream': 1,
    pistacho: 2,
    vainilla: 3,
    frambuesa: 4,
    brownie: 5,
    'platano-manjar': 6,
    'pie-limon': 7,
    'tres-leches': 8,
  };

  // Clone once, normalize scale, and attach procedural flavor shader to the top ice-cream half only
  const { clonedScene, normalizedScale } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 3.2 / maxDim;
    // Cone occupies roughly the bottom 48% of the bounding box
    const rimY = box.min.y + size.y * 0.48;

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.roughness = 0.36;
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uFlavorMode = { value: 0 };
            shader.uniforms.uRimY = { value: rimY };
            shaderRef.current = shader as unknown as {
              uniforms: { uFlavorMode: { value: number }; uRimY: { value: number } };
            };

            shader.vertexShader = shader.vertexShader
              .replace(
                '#include <common>',
                `#include <common>
                varying vec3 vLocalPos;`
              )
              .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                vLocalPos = position;`
              );

            shader.fragmentShader = shader.fragmentShader
              .replace(
                '#include <common>',
                `#include <common>
                uniform float uFlavorMode;
                uniform float uRimY;
                varying vec3 vLocalPos;

                float hash31(vec3 p) {
                  p = fract(p * 0.1031);
                  p += dot(p, p.yzx + 33.33);
                  return fract((p.x + p.y) * p.z);
                }

                float valueNoise(vec3 p) {
                  vec3 i = floor(p);
                  vec3 f = fract(p);
                  f = f * f * (3.0 - 2.0 * f);
                  return mix(
                    mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
                        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
                    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
                    f.z
                  );
                }`
              )
              .replace(
                '#include <map_fragment>',
                `#include <map_fragment>
                float iceMask = smoothstep(uRimY - 0.04, uRimY + 0.05, vLocalPos.y);
                if (iceMask > 0.01 && uFlavorMode > 0.5) {
                  vec3 p = vLocalPos * 18.0;
                  float nBig = valueNoise(p);
                  float nFine = valueNoise(p * 2.8);
                  float swirl = sin(vLocalPos.y * 16.0 + atan(vLocalPos.z, vLocalPos.x) * 3.0) * 0.5 + 0.5;
                  vec3 targetCol = diffuseColor.rgb;

                  if (uFlavorMode < 1.5) {
                    // 1: Cookies & Cream (crema blanca + trozos y migas de galleta Oreo)
                    vec3 cream = vec3(0.95, 0.92, 0.86);
                    float chunks = smoothstep(0.68, 0.74, nBig);
                    float crumbs = smoothstep(0.76, 0.82, nFine);
                    vec3 cookie = vec3(0.11, 0.08, 0.07);
                    targetCol = mix(cream, cookie, clamp(chunks * 0.92 + crumbs * 0.65, 0.0, 1.0));
                  } else if (uFlavorMode < 2.5) {
                    // 2: Pistacho Artesanal (verde pistacho + trocitos tostados)
                    vec3 baseP = mix(vec3(0.50, 0.68, 0.36), vec3(0.62, 0.78, 0.45), swirl * 0.6);
                    float nuts = smoothstep(0.74, 0.80, nBig);
                    targetCol = mix(baseP, vec3(0.32, 0.42, 0.20), nuts * 0.75);
                  } else if (uFlavorMode < 3.5) {
                    // 3: Vainilla Cremosa (vainilla tibia + puntitos de vaina)
                    vec3 van = mix(vec3(0.96, 0.89, 0.74), vec3(0.99, 0.94, 0.82), swirl);
                    float specks = smoothstep(0.84, 0.89, nFine);
                    targetCol = mix(van, vec3(0.22, 0.14, 0.08), specks * 0.7);
                  } else if (uFlavorMode < 4.5) {
                    // 4: Frambuesa & Crema
                    vec3 berry = vec3(0.82, 0.16, 0.36);
                    vec3 cream = vec3(0.98, 0.88, 0.90);
                    vec3 marbled = mix(berry, cream, smoothstep(0.35, 0.75, swirl));
                    float seeds = smoothstep(0.82, 0.87, nFine);
                    targetCol = mix(marbled, vec3(0.45, 0.06, 0.16), seeds * 0.65);
                  } else if (uFlavorMode < 5.5) {
                    // 5: Brownie (chocolate intenso + trozos oscuros de brownie)
                    vec3 choco = mix(vec3(0.28, 0.15, 0.09), vec3(0.36, 0.20, 0.12), swirl);
                    float chunks = smoothstep(0.66, 0.74, nBig);
                    targetCol = mix(choco, vec3(0.11, 0.06, 0.04), chunks * 0.85);
                  } else if (uFlavorMode < 6.5) {
                    // 6: Plátano Manjar (plátano cremoso + vetas de manjar)
                    vec3 banana = vec3(0.96, 0.87, 0.56);
                    vec3 manjar = vec3(0.62, 0.34, 0.12);
                    targetCol = mix(banana, manjar, smoothstep(0.42, 0.72, swirl));
                  } else if (uFlavorMode < 7.5) {
                    // 7: Pie de Limón (crema cítrica + merengue + galleta molida)
                    vec3 lemon = mix(vec3(0.96, 0.93, 0.62), vec3(0.99, 0.98, 0.92), smoothstep(0.4, 0.75, swirl));
                    float crust = smoothstep(0.76, 0.83, nFine);
                    targetCol = mix(lemon, vec3(0.76, 0.55, 0.28), crust * 0.7);
                  } else {
                    // 8: Tres Leches (crema tibia + toques dorados de caramelo)
                    vec3 milk = mix(vec3(0.98, 0.94, 0.86), vec3(0.95, 0.88, 0.76), swirl);
                    float caramel = smoothstep(0.74, 0.82, nBig);
                    targetCol = mix(milk, vec3(0.74, 0.48, 0.22), caramel * 0.65);
                  }

                  // Preserve subtle original shading luminance for realism
                  float origLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                  float shade = mix(0.82, 1.12, clamp(origLum, 0.0, 1.0));
                  diffuseColor.rgb = mix(diffuseColor.rgb, targetCol * shade, iceMask);
                }`
              );
          };
          mesh.material = mat;
        }
      }
    });

    return { clonedScene: clone, normalizedScale: scale };
  }, [scene]);

  useEffect(() => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uFlavorMode.value = flavorModeMap[flavor.id] ?? 0;
    }
  }, [flavor.id]);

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

    // 1. Camera scroll choreography + mouse parallax + responsive mobile framing
    const isMobile = state.size.width < 768;
    const baseZ = isMobile ? 7.2 : 6.4;
    const zoomZ = isMobile ? 6.4 : 4.9;
    const camX = Math.sin(p * Math.PI * 1.4) * (isMobile ? 0.35 : 1.15) + state.pointer.x * (isMobile ? 0.15 : 0.35);
    const camY = THREE.MathUtils.lerp(isMobile ? 0.25 : 0.65, isMobile ? 0.45 : 1.05, p) + state.pointer.y * 0.2;
    const camZ = THREE.MathUtils.lerp(baseZ, zoomZ, Math.sin(p * Math.PI));

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camX, damp);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, damp);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, damp);
    // On mobile, look slightly lower so the 3D ice cream cone sits cleanly in the UPPER half above the text!
    const lookY = isMobile ? -0.65 : THREE.MathUtils.lerp(0.15, 0.45, p);
    state.camera.lookAt(0, lookY, 0);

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
  active = true,
}: {
  flavor: ChispaFlavor;
  scoopsCount: 1 | 2 | 3;
  scrollProgressRef: MutableRefObject<number>;
  active?: boolean;
}) {
  return (
    <div className="h-full w-full">
      <Canvas
        frameloop={active ? 'always' : 'demand'}
        dpr={[1, 1.25]}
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
