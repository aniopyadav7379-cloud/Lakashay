import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Stars, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

const PALETTE = {
  signal: "#4fe8c9",
  azure: "#5fa8f5",
  violet: "#a58bf5",
  amber: "#f7b84b",
  critical: "#fb6f7f",
  ink: "#e8ecf4",
  base: "#090b10",
};

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Low-poly terminal building with instanced glowing windows. */
function Terminal() {
  const windows = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let x = -3.4; x <= 3.4; x += 0.55) {
      for (let y = -0.55; y <= 0.35; y += 0.45) {
        arr.push([x, y, 1.51]);
      }
    }
    return arr;
  }, []);

  return (
    <group position={[0, 0, -1.5]}>
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <boxGeometry args={[8, 1.6, 3]} />
        <meshStandardMaterial color="#131826" roughness={0.6} metalness={0.2} />
      </mesh>
      {windows.map((p, i) => (
        <mesh key={i} position={p}>
          <planeGeometry args={[0.32, 0.22]} />
          <meshStandardMaterial
            color={i % 7 === 0 ? PALETTE.amber : PALETTE.signal}
            emissive={i % 7 === 0 ? PALETTE.amber : PALETTE.signal}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* control tower */}
      <mesh position={[3.6, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.34, 2.4, 10]} />
        <meshStandardMaterial color="#1a2130" roughness={0.5} />
      </mesh>
      <mesh position={[3.6, 3, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.5, 12]} />
        <meshStandardMaterial color="#202940" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[3.6, 3, 0]}>
        <pointLight color={PALETTE.critical} intensity={2} distance={3} />
      </mesh>
    </group>
  );
}

/** Runway plane with animated centerline lights. */
function Runway() {
  const lights = useMemo(() => Array.from({ length: 14 }, (_, i) => -6.5 + i * 1), []);
  return (
    <group position={[0, -0.82, 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh receiveShadow>
        <planeGeometry args={[2.2, 16]} />
        <meshStandardMaterial color="#0c0f16" roughness={0.95} />
      </mesh>
      {lights.map((z, i) => (
        <mesh key={i} position={[0, 0.01, z]}>
          <circleGeometry args={[0.05, 8]} />
          <meshStandardMaterial
            color={PALETTE.signal}
            emissive={PALETTE.signal}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Simple low-poly airliner that loops around the scene. */
function Airplane({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const t0 = useRef(Math.random() * 100);

  useFrame((_, delta) => {
    if (!group.current) return;
    if (!reduced) t0.current += delta * 0.18;
    const t = t0.current;
    const radiusX = 5.6;
    const radiusZ = 3.4;
    const x = Math.cos(t) * radiusX;
    const z = Math.sin(t) * radiusZ - 0.5;
    const y = 1.4 + Math.sin(t * 1.6) * 0.35;
    group.current.position.set(x, y, z);
    const tangent = new THREE.Vector3(-Math.sin(t) * radiusX, 0, Math.cos(t) * radiusZ).normalize();
    const angle = Math.atan2(tangent.x, tangent.z);
    group.current.rotation.set(0, angle, Math.sin(t * 1.3) * 0.18);
  });

  return (
    <group ref={group}>
      <group rotation={[0, Math.PI / 2, 0]}>
        {/* fuselage */}
        <mesh castShadow>
          <capsuleGeometry args={[0.09, 1.1, 4, 8]} />
          <meshStandardMaterial color="#dfe4ee" roughness={0.35} metalness={0.3} />
        </mesh>
        {/* wings */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 0.02, 1.3]} />
          <meshStandardMaterial color="#c7cedb" roughness={0.4} />
        </mesh>
        {/* tail */}
        <mesh position={[-0.5, 0.14, 0]}>
          <boxGeometry args={[0.02, 0.24, 0.02]} />
          <meshStandardMaterial color="#c7cedb" />
        </mesh>
        {/* nav lights */}
        <mesh position={[0, 0, 0.62]}>
          <sphereGeometry args={[0.02, 6, 6]} />
          <meshStandardMaterial color={PALETTE.signal} emissive={PALETTE.signal} emissiveIntensity={3} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.62]}>
          <sphereGeometry args={[0.02, 6, 6]} />
          <meshStandardMaterial color={PALETTE.amber} emissive={PALETTE.amber} emissiveIntensity={3} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Scene({ reduced }: { reduced: boolean }) {
  return (
    <>
      <color attach="background" args={[PALETTE.base]} />
      <fog attach="fog" args={[PALETTE.base, 8, 20]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 2]} intensity={0.6} color={PALETTE.azure} castShadow />
      <pointLight position={[-4, 2, -2]} intensity={1.2} color={PALETTE.violet} distance={10} />

      <Stars radius={40} depth={30} count={reduced ? 400 : 1400} factor={2.5} fade speed={reduced ? 0 : 0.4} />
      <Sparkles count={reduced ? 20 : 60} scale={[10, 3, 8]} size={2} speed={reduced ? 0 : 0.3} color={PALETTE.signal} opacity={0.5} />

      <Terminal />
      <Runway />
      <Airplane reduced={reduced} />

      <ContactShadows position={[0, -0.85, 0]} opacity={0.4} scale={14} blur={2.4} far={3} color="#000000" />
    </>
  );
}

// Minimal class-based error boundary (function components can't catch render errors).
class ErrorCatcher extends Component<{ children: ReactNode; onError: () => void }> {
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.props.children;
  }
}

function CanvasErrorBoundary({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return <ErrorCatcher onError={() => setFailed(true)}>{children}</ErrorCatcher>;
}

function StaticFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0c0f16] via-[#10141c] to-[#141924]">
      <div className="text-center px-6">
        <div className="text-[13px] font-mono text-[var(--color-ink-faint)] uppercase tracking-widest mb-1">ATLAS</div>
        <div className="text-[11px] text-[var(--color-ink-faint)]">3D visualization unavailable on this device — showing static view</div>
      </div>
    </div>
  );
}

export function Hero3D() {
  const reduced = useMemo(prefersReducedMotion, []);

  return (
    <div className="relative w-full h-[220px] sm:h-[260px] rounded-2xl overflow-hidden border border-[var(--color-hairline)]">
      <CanvasErrorBoundary fallback={<StaticFallback />}>
        <Suspense fallback={<StaticFallback />}>
          <Canvas
            shadows
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 2.4, 9], fov: 42 }}
          >
            <Float speed={reduced ? 0 : 1} floatIntensity={0} rotationIntensity={0}>
              <Scene reduced={reduced} />
            </Float>
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-base)] via-transparent to-transparent" />
      <div className="pointer-events-none absolute left-5 bottom-4">
        <div className="font-display text-[15px] sm:text-[17px] font-semibold text-white drop-shadow">
          Indira Gandhi International — Live Ops View
        </div>
        <div className="text-[11px] font-mono text-white/70">Terminal 3 · Real-time airspace &amp; ground simulation</div>
      </div>
    </div>
  );
}
