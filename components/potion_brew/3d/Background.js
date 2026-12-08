import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const BIOLUMINESCENT_PALETTE = [
  '#2dd4bf', // bioluminescent teal
  '#34d399', // seafoam
  '#38bdf8', // sky cyan
  '#e8a85a', // burnished copper
  '#5eead4', // bright aqua
];

const NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccentColor;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = rot * p * 2.02;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;

    float t = uTime * 0.06;
    vec2 q = vec2(
      fbm(uv * 2.6 + vec2(t, -t * 0.7)),
      fbm(uv * 2.6 + vec2(-t * 0.8, t * 0.5) + vec2(5.2, 1.3))
    );
    float mist = fbm(uv * 3.0 + q * 1.4 + vec2(t * 0.4, -t * 0.3));

    vec3 deepAbyss = vec3(0.0078, 0.0471, 0.0627);   // #020c10
    vec3 midTeal   = vec3(0.0235, 0.1255, 0.1569);   // #062028
    vec3 abyssGlow = vec3(0.0392, 0.1804, 0.2118);   // #0a2e36

    vec3 color = mix(deepAbyss, midTeal, smoothstep(0.2, 0.65, mist));
    color = mix(color, abyssGlow, smoothstep(0.55, 0.92, mist));

    // Subtle bioluminescent accent tinting
    float accentMask = smoothstep(0.42, 0.88, mist) * 0.22 * uIntensity;
    color += uAccentColor * accentMask;

    // Soft radial vignette
    float dist = length(centered * vec2(1.15, 1.0));
    float vignette = 1.0 - smoothstep(0.32, 0.85, dist);
    color *= mix(0.35, 1.0, vignette);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function NebulaBackdrop({ activeColor, gamePhase }) {
  const materialRef = useRef();
  const targetColor = useMemo(() => new THREE.Color('#2dd4bf'), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccentColor: { value: new THREE.Color('#2dd4bf') },
      uIntensity: { value: 1.0 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    targetColor.set(activeColor || '#2dd4bf');
    materialRef.current.uniforms.uAccentColor.value.lerp(
      targetColor,
      Math.min(1, delta * 3)
    );
    const targetIntensity = gamePhase === 'playing' ? 1.15 : 0.9;
    materialRef.current.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      materialRef.current.uniforms.uIntensity.value,
      targetIntensity,
      Math.min(1, delta * 2.5)
    );
  });

  return (
    <mesh position={[0, 0, -14]} scale={[80, 56, 1]} renderOrder={-10}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={NEBULA_VERTEX_SHADER}
        fragmentShader={NEBULA_FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

function ArcaneAstrolabe() {
  const outerRef = useRef();
  const middleRef = useRef();
  const innerRef = useRef();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (outerRef.current) {
      outerRef.current.rotation.z += dt * 0.14;
      outerRef.current.rotation.x += dt * 0.05;
    }
    if (middleRef.current) {
      middleRef.current.rotation.y += dt * 0.22;
      middleRef.current.rotation.z -= dt * 0.09;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x -= dt * 0.28;
      innerRef.current.rotation.y -= dt * 0.16;
    }
  });

  return (
    <group position={[0, 0.2, -6]}>
      <mesh ref={outerRef} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[3.9, 0.032, 16, 96]} />
        <meshStandardMaterial
          color="#d99b52"
          metalness={0.85}
          roughness={0.24}
          emissive="#d99b52"
          emissiveIntensity={0.18}
        />
      </mesh>

      <mesh ref={middleRef} rotation={[-0.6, 0.5, 0.35]}>
        <torusGeometry args={[3.0, 0.026, 16, 96]} />
        <meshStandardMaterial
          color="#2dd4bf"
          metalness={0.85}
          roughness={0.24}
          emissive="#2dd4bf"
          emissiveIntensity={0.22}
        />
      </mesh>

      <mesh ref={innerRef} rotation={[0.9, -0.4, 0.7]}>
        <torusGeometry args={[2.1, 0.022, 16, 84]} />
        <meshStandardMaterial
          color="#d99b52"
          metalness={0.85}
          roughness={0.24}
          emissive="#2dd4bf"
          emissiveIntensity={0.14}
        />
      </mesh>
    </group>
  );
}

const CRYSTAL_SPECS = [
  { position: [-6.8, 3.2, -4.2], scale: 0.42, color: '#2dd4bf', shape: 'octa', rot: [0.3, 0.5, 0.1] },
  { position: [6.6, 3.4, -4.8], scale: 0.38, color: '#e8a85a', shape: 'icosa', rot: [0.8, 0.2, 0.4] },
  { position: [-7.4, -2.5, -3.6], scale: 0.36, color: '#38bdf8', shape: 'icosa', rot: [0.2, 0.9, 0.3] },
  { position: [7.2, -2.8, -3.8], scale: 0.44, color: '#34d399', shape: 'octa', rot: [0.6, 0.1, 0.7] },
  { position: [-4.4, 4.1, -6.5], scale: 0.32, color: '#34d399', shape: 'octa', rot: [0.5, 0.4, 0.2] },
  { position: [4.8, 3.9, -6.2], scale: 0.34, color: '#38bdf8', shape: 'icosa', rot: [0.1, 0.7, 0.6] },
  { position: [-5.1, -3.8, -5.8], scale: 0.35, color: '#e8a85a', shape: 'icosa', rot: [0.7, 0.3, 0.5] },
  { position: [5.2, -3.9, -5.5], scale: 0.4, color: '#2dd4bf', shape: 'octa', rot: [0.4, 0.8, 0.2] },
];

function FloatingCrystals() {
  return (
    <group>
      {CRYSTAL_SPECS.map((crystal, index) => (
        <Float
          key={index}
          speed={1.5}
          rotationIntensity={1.2}
          floatIntensity={1.4}
        >
          <mesh
            position={crystal.position}
            rotation={crystal.rot}
            scale={crystal.scale}
          >
            {crystal.shape === 'octa' ? (
              <octahedronGeometry args={[1, 0]} />
            ) : (
              <icosahedronGeometry args={[1, 0]} />
            )}
            <meshPhysicalMaterial
              color={crystal.color}
              emissive={crystal.color}
              emissiveIntensity={0.45}
              metalness={0.15}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function MagicalParticles({ count = 500 }) {
  const pointsRef = useRef();

  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
    }
    return positions;
  }, [count]);

  const particlesColor = useMemo(() => {
    const colors = new Float32Array(count * 3);
    const palette = BIOLUMINESCENT_PALETTE.map((hex) => new THREE.Color(hex));
    for (let i = 0; i < count; i++) {
      const color = palette[i % palette.length];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    return colors;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.rotation.y = t * 0.04;
    pointsRef.current.rotation.x = Math.sin(t * 0.12) * 0.08;
    pointsRef.current.rotation.z = Math.cos(t * 0.08) * 0.04;
  });

  return (
    <Points ref={pointsRef} positions={particlesPosition} colors={particlesColor}>
      <PointMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

function CauldronAura({ activeColor }) {
  const lightRef = useRef();
  const targetColor = useMemo(() => new THREE.Color('#2dd4bf'), []);

  useFrame((state, delta) => {
    if (!lightRef.current) return;
    targetColor.set(activeColor || '#2dd4bf');
    lightRef.current.color.lerp(targetColor, Math.min(1, delta * 3.5));
    const t = state.clock.elapsedTime;
    lightRef.current.intensity = 1.35 + Math.sin(t * 2.0) * 0.25;
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, -4.5, 2]}
      intensity={1.35}
      distance={20}
      color="#2dd4bf"
    />
  );
}

function CameraRig() {
  useFrame((state, delta) => {
    const lerpFactor = Math.min(1, delta * 3);
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      state.pointer.x * 0.6,
      lerpFactor
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      state.pointer.y * 0.4,
      lerpFactor
    );
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function MagicalBackground({
  activeColor = '#2dd4bf',
  gamePhase = 'menu',
}) {
  return (
    <>
      <CameraRig />

      <hemisphereLight args={['#38bdf8', '#020c10', 0.55]} />
      <directionalLight position={[6, 8, 6]} intensity={1.1} color="#2dd4bf" />
      <pointLight position={[-9, -5, 2]} intensity={0.85} color="#d99b52" />
      <pointLight position={[9, 5, -2]} intensity={0.75} color="#38bdf8" />
      <CauldronAura activeColor={activeColor} />

      <NebulaBackdrop activeColor={activeColor} gamePhase={gamePhase} />
      <ArcaneAstrolabe />
      <FloatingCrystals />

      <Sparkles
        count={90}
        scale={[16, 10, 8]}
        size={2.2}
        speed={0.35}
        opacity={0.55}
        color="#2dd4bf"
      />
      <MagicalParticles count={500} />
    </>
  );
}
