"use client"

import { useMemo, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { OrbitControls, Html } from "@react-three/drei"
import * as THREE from "three"
import type { Target } from "@/lib/types"
import {
  generateBackbone,
  AA_CLASS_COLOR,
  SS_COLOR,
  type Residue,
} from "@/lib/protein"
import { cn } from "@/lib/utils"
import { Rotate3d, Pause, Play } from "lucide-react"

type Representation = "cartoon" | "sticks" | "spheres" | "surface"

const REPRESENTATIONS: { id: Representation; label: string }[] = [
  { id: "cartoon", label: "Cartoon" },
  { id: "sticks", label: "Sticks" },
  { id: "spheres", label: "Spheres" },
  { id: "surface", label: "Surface" },
]

const ACTIVE_COLOR = "#ff2d7a"

function Bond({ a, b, color }: { a: Residue; b: Residue; color: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const start = new THREE.Vector3(...a.pos)
    const end = new THREE.Vector3(...b.pos)
    const dir = new THREE.Vector3().subVectors(end, start)
    const len = dir.length()
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    )
    return { position: mid.toArray() as [number, number, number], quaternion: q, length: len }
  }, [a, b])

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.13, 0.13, length, 8]} />
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.1} />
    </mesh>
  )
}

function Ribbon({ residues }: { residues: Residue[] }) {
  const geometry = useMemo(() => {
    const points = residues.map((r) => new THREE.Vector3(...r.pos))
    const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5)
    return new THREE.TubeGeometry(curve, Math.max(16, residues.length * 4), 0.42, 10, false)
  }, [residues])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={SS_COLOR.helix} roughness={0.35} metalness={0.15} />
    </mesh>
  )
}

function Scene({
  residues,
  representation,
  autoRotate,
  onHover,
}: {
  residues: Residue[]
  representation: Representation
  autoRotate: boolean
  onHover: (r: Residue | null) => void
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  function colorFor(r: Residue) {
    if (r.active) return ACTIVE_COLOR
    return representation === "cartoon" ? SS_COLOR[r.ss] : AA_CLASS_COLOR[r.aa.klass]
  }

  const beadRadius =
    representation === "surface"
      ? 2.15
      : representation === "spheres"
        ? 1.15
        : representation === "sticks"
          ? 0.45
          : 0.32

  const isSurface = representation === "surface"

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[10, 12, 8]} intensity={1.05} />
      <directionalLight position={[-8, -6, -10]} intensity={0.35} color="#8ab4ff" />

      {representation === "cartoon" && <Ribbon residues={residues} />}

      {/* Faint backbone hint inside the molecular surface */}
      {isSurface && (
        <mesh>
          <primitive
            object={
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3(
                  residues.map((r) => new THREE.Vector3(...r.pos)),
                  false,
                  "catmullrom",
                  0.5,
                ),
                Math.max(16, residues.length * 4),
                0.3,
                8,
                false,
              )
            }
          />
          <meshStandardMaterial color="#c9c4d2" roughness={0.6} />
        </mesh>
      )}

      {representation === "sticks" &&
        residues.slice(0, -1).map((r, i) => (
          <Bond key={`b${i}`} a={r} b={residues[i + 1]} color="#8b8794" />
        ))}

      {/* Per-residue beads: always rendered so hover works in every mode */}
      {residues.map((r) => {
        const isHover = hoverIndex === r.index
        const radius = r.active ? Math.max(beadRadius, 0.9) : beadRadius
        return (
          <mesh
            key={r.index}
            position={r.pos}
            scale={isHover ? 1.6 : 1}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHoverIndex(r.index)
              onHover(r)
            }}
            onPointerOut={(e) => {
              e.stopPropagation()
              setHoverIndex((cur) => (cur === r.index ? null : cur))
              onHover(null)
            }}
          >
            <sphereGeometry args={[radius, isSurface ? 24 : 16, isSurface ? 24 : 16]} />
            <meshStandardMaterial
              color={colorFor(r)}
              emissive={r.active ? ACTIVE_COLOR : isHover ? "#ffffff" : "#000000"}
              emissiveIntensity={r.active ? 0.5 : isHover ? 0.4 : 0}
              roughness={isSurface ? 0.7 : 0.4}
              metalness={isSurface ? 0.05 : 0.15}
              transparent={Boolean((r.active && representation === "cartoon") || isSurface)}
              opacity={r.active && representation === "cartoon" ? 0.55 : isSurface ? 0.92 : 1}
            />
            {isHover && (
              <Html distanceFactor={22} position={[0, radius + 0.6, 0]} center>
                <div className="pointer-events-none whitespace-nowrap rounded-md border border-border bg-popover/95 px-2 py-1 text-[11px] shadow-lg">
                  <span className="font-mono font-semibold text-foreground">
                    {r.aa.code3}
                    {r.index}
                  </span>{" "}
                  <span className="text-muted-foreground">{r.aa.name}</span>
                  {r.active && (
                    <div className="mt-0.5 text-[10px] font-medium text-[color:var(--accent)]">
                      {r.active}
                    </div>
                  )}
                </div>
              </Html>
            )}
          </mesh>
        )
      })}

      <OrbitControls
        enablePan={false}
        autoRotate={autoRotate}
        autoRotateSpeed={1.6}
        minDistance={10}
        maxDistance={38}
      />
    </>
  )
}

export function ProteinViewer({ target }: { target: Target }) {
  const [representation, setRepresentation] = useState<Representation>("cartoon")
  const [autoRotate, setAutoRotate] = useState(true)
  const [hovered, setHovered] = useState<Residue | null>(null)

  const residues = useMemo(
    () => generateBackbone(target.gene, target.structure),
    [target.gene, target.structure],
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {REPRESENTATIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => setRepresentation(r.id)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs transition-colors",
                representation === r.id
                  ? "border-primary/60 bg-primary/15 text-foreground"
                  : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setAutoRotate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {autoRotate ? "Pause" : "Spin"}
        </button>
      </div>

      <div className="relative h-96 w-full overflow-hidden rounded-lg border border-border bg-[#f5f5f7] md:h-[30rem]">
        <Canvas camera={{ position: [0, 0, 24], fov: 45 }} dpr={[1, 2]}>
          <color attach="background" args={["#f5f5f7"]} />
          <Scene
            residues={residues}
            representation={representation}
            autoRotate={autoRotate}
            onHover={setHovered}
          />
        </Canvas>

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-md border border-border bg-background/70 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur">
          <Rotate3d className="h-3.5 w-3.5" />
          Drag to rotate · scroll to zoom
        </div>

        <div className="absolute bottom-3 left-3 rounded-md border border-border bg-background/70 px-2.5 py-1.5 text-[11px] backdrop-blur">
          <span className="font-mono font-semibold text-foreground">{target.gene}</span>
          <span className="text-muted-foreground"> · PDB {target.structure.pdb} · </span>
          <span className="capitalize text-muted-foreground">{target.structure.fold} fold</span>
        </div>
      </div>

      {/* Legend + hovered readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {representation === "cartoon" ? (
            <>
              <Legend color={SS_COLOR.helix} label="α-helix" />
              <Legend color={SS_COLOR.sheet} label="β-sheet" />
              <Legend color={SS_COLOR.loop} label="loop" />
            </>
          ) : (
            <>
              <Legend color={AA_CLASS_COLOR.hydrophobic} label="hydrophobic" />
              <Legend color={AA_CLASS_COLOR.polar} label="polar" />
              <Legend color={AA_CLASS_COLOR.acidic} label="acidic" />
              <Legend color={AA_CLASS_COLOR.basic} label="basic" />
            </>
          )}
          <Legend color={ACTIVE_COLOR} label="active site" />
        </div>
        <div className="text-[11px] text-muted-foreground">
          {hovered ? (
            <span>
              <span className="font-mono font-semibold text-foreground">
                {hovered.aa.code3}
                {hovered.index}
              </span>{" "}
              {hovered.aa.name}
            </span>
          ) : (
            <span>Hover a residue to inspect</span>
          )}
        </div>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
