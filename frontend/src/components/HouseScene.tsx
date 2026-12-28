import { useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

import type { Category } from "../data/works";

type Vec3 = [number, number, number];

const ACCENT = new THREE.Color("#ed254e");

// House size in meters. The roof pitch is 45 degrees, which is common for Dutch houses.
const W = 4.4; // length along X (ridge direction)
const D = 3.4; // depth along Z
const H = 2.6; // wall height
const RISE = 1.7; // roof height above the walls
const SLOPE = Math.atan2(RISE, D / 2);
const EAVE_OVERHANG = 0.35; // along the slope, past the wall
const GABLE_OVERHANG = 0.25; // past the gable walls
const ROOF_W = W + 2 * GABLE_OVERHANG;
const SLAB = Math.hypot(D / 2, RISE) + EAVE_OVERHANG; // slope length from ridge to eave
const RIDGE_Y = H + RISE;
const EAVE_Z = SLAB * Math.cos(SLOPE);
const EAVE_Y = RIDGE_Y - SLAB * Math.sin(SLOPE);
const DECK = 0.06; // roof board thickness
const COURSE_STEP = 0.27; // distance between rows of tiles
const COURSE_LEN = 0.32;
const COURSES = Math.floor((SLAB - COURSE_LEN) / COURSE_STEP) + 1;
const PLINTH = 0.35;

/** Camera position and the point it looks at, for each part of the house. */
const VIEWS: Record<Category, { position: Vec3; target: Vec3 }> = {
    roof: { position: [8, 7, 9], target: [0, 3, 0] },
    gutters: { position: [6, 3.2, 6.5], target: [1.2, 1.9, 1.8] },
    windows: { position: [2.5, 8.5, 10], target: [0, 3.4, 0.8] },
    chimney: { position: [6.5, 7, -6.5], target: [1.1, 4.1, -0.65] },
};

// ---------- Textures (drawn on a canvas, so no image files are needed) ----------

const BRICK_TILE: [number, number] = [1.2, 0.8]; // meters covered by one texture tile

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d")!);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
}

/** Light grey bricks in a running bond. The material color tints them. */
function brickTexture() {
    const texture = canvasTexture(512, 512, (ctx) => {
        const rows = 8;
        const perRow = 5;
        const rowH = 512 / rows;
        const brickW = 512 / perRow;
        const mortar = 5;
        ctx.fillStyle = "#cfcfcf";
        ctx.fillRect(0, 0, 512, 512);
        for (let row = 0; row < rows; row++) {
            const shift = row % 2 ? brickW / 2 : 0;
            for (let i = -1; i <= perRow; i++) {
                const shade = 226 + Math.floor(Math.random() * 26);
                ctx.fillStyle = `rgb(${shade},${shade - 2},${shade - 5})`;
                ctx.fillRect(i * brickW + shift + mortar / 2, row * rowH + mortar / 2, brickW - mortar, rowH - mortar);
            }
        }
    });
    texture.repeat.set(1 / BRICK_TILE[0], 1 / BRICK_TILE[1]);
    return texture;
}

/** One row of roof tiles: each tile has a light-to-dark wave and a shadow at its lower edge. */
function tileTexture() {
    const texture = canvasTexture(256, 128, (ctx) => {
        const tiles = 4;
        const tileW = 256 / tiles;
        for (let i = 0; i < tiles; i++) {
            const gradient = ctx.createLinearGradient(i * tileW, 0, (i + 1) * tileW, 0);
            gradient.addColorStop(0, "#ffffff");
            gradient.addColorStop(0.45, "#e6e6e6");
            gradient.addColorStop(1, "#a9a9a9");
            ctx.fillStyle = gradient;
            ctx.fillRect(i * tileW, 0, tileW, 128);
        }
        // The lower edge of a row (v = 1 in the texture) is the downhill side.
        const shadow = ctx.createLinearGradient(0, 96, 0, 128);
        shadow.addColorStop(0, "rgba(0,0,0,0)");
        shadow.addColorStop(1, "rgba(0,0,0,0.35)");
        ctx.fillStyle = shadow;
        ctx.fillRect(0, 96, 256, 32);
    });
    texture.repeat.set(ROOF_W / 1.2, 1); // 4 tiles per 1.2 m
    return texture;
}

/** A box whose UVs are in meters, so a repeated texture keeps the same scale on every face. */
function worldUvBox(w: number, h: number, d: number) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const uv = geometry.attributes.uv;
    // Face order of BoxGeometry: +x, -x, +y, -y, +z, -z. Four vertices per face.
    const sizes: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let face = 0; face < 6; face++) {
        for (let i = 0; i < 4; i++) {
            const index = face * 4 + i;
            uv.setXY(index, uv.getX(index) * sizes[face][0], uv.getY(index) * sizes[face][1]);
        }
    }
    return geometry;
}

// ---------- Highlight ----------

/**
 * A material for one part of the house (roof, gutters, roof windows, chimney).
 * While the part is active, it turns to the accent color and pulses softly.
 */
function usePartMaterial(active: boolean, params: THREE.MeshPhysicalMaterialParameters) {
    const material = useMemo(() => new THREE.MeshPhysicalMaterial(params), []); // eslint-disable-line react-hooks/exhaustive-deps
    const base = useMemo(() => new THREE.Color(params.color ?? "#ffffff"), []); // eslint-disable-line react-hooks/exhaustive-deps

    useFrame(({ clock }) => {
        material.color.lerp(active ? ACCENT : base, 0.08);
        material.emissive.copy(ACCENT);
        const glow = active ? 0.2 + 0.08 * Math.sin(clock.elapsedTime * 3) : 0;
        material.emissiveIntensity += (glow - material.emissiveIntensity) * 0.1;
    });

    return material;
}

/** Static materials for the parts that never glow. */
function useStaticMaterials() {
    return useMemo(() => {
        const bricks = brickTexture();
        return {
            bricks,
            wall: new THREE.MeshStandardMaterial({ color: "#d8d2ca", map: bricks, roughness: 0.95 }),
            trim: new THREE.MeshStandardMaterial({ color: "#f3f2ee", roughness: 0.55 }),
            concrete: new THREE.MeshStandardMaterial({ color: "#a9aaa6", roughness: 1 }),
            door: new THREE.MeshStandardMaterial({ color: "#2f3338", roughness: 0.5 }),
            metal: new THREE.MeshStandardMaterial({ color: "#c9cdd2", metalness: 0.9, roughness: 0.3 }),
            glass: new THREE.MeshPhysicalMaterial({
                color: "#4a5a68",
                roughness: 0.05,
                metalness: 0.1,
                clearcoat: 1,
                envMapIntensity: 2.2,
            }),
            ground: new THREE.MeshStandardMaterial({ color: "#e2e5df", roughness: 1 }),
            path: new THREE.MeshStandardMaterial({ color: "#b8b8b2", roughness: 0.95 }),
            bush: new THREE.MeshStandardMaterial({ color: "#8f9c88", roughness: 1, flatShading: true }),
        };
    }, []);
}

type Materials = ReturnType<typeof useStaticMaterials>;

// ---------- Building blocks ----------

/** A round pipe between two points. */
function Pipe(props: { from: Vec3; to: Vec3; radius: number; material: THREE.Material }) {
    const a = new THREE.Vector3(...props.from);
    const b = new THREE.Vector3(...props.to);
    const direction = b.clone().sub(a);
    const length = direction.length();
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize(),
    );
    return (
        <mesh position={a.add(b).multiplyScalar(0.5)} quaternion={quaternion} material={props.material} castShadow>
            <cylinderGeometry args={[props.radius, props.radius, length, 12]} />
        </mesh>
    );
}

/**
 * A facade window. The origin is on the wall surface, and the window faces +Z before `rotationY`.
 * It has a white frame with a cross, glass, a concrete sill and a lintel.
 */
function FacadeWindow(props: { position: Vec3; rotationY?: number; w: number; h: number; m: Materials }) {
    const { w, h, m } = props;
    const bar = 0.07;
    return (
        <group position={props.position} rotation={[0, props.rotationY ?? 0, 0]}>
            <mesh material={m.glass}>
                <boxGeometry args={[w - 0.08, h - 0.08, 0.02]} />
            </mesh>
            {[1, -1].map((side) => (
                <mesh key={`h${side}`} position={[0, side * (h / 2 - bar / 2), 0.03]} material={m.trim} castShadow>
                    <boxGeometry args={[w, bar, bar]} />
                </mesh>
            ))}
            {[1, -1].map((side) => (
                <mesh key={`v${side}`} position={[side * (w / 2 - bar / 2), 0, 0.03]} material={m.trim} castShadow>
                    <boxGeometry args={[bar, h, bar]} />
                </mesh>
            ))}
            <mesh position={[0, 0, 0.03]} material={m.trim}>
                <boxGeometry args={[0.05, h - 0.1, 0.05]} />
            </mesh>
            <mesh position={[0, h * 0.2, 0.03]} material={m.trim}>
                <boxGeometry args={[w - 0.1, 0.05, 0.05]} />
            </mesh>
            <mesh position={[0, -h / 2 - 0.025, 0.07]} material={m.concrete} castShadow receiveShadow>
                <boxGeometry args={[w + 0.14, 0.05, 0.16]} />
            </mesh>
            <mesh position={[0, h / 2 + 0.06, 0.012]} material={m.concrete}>
                <boxGeometry args={[w + 0.24, 0.1, 0.03]} />
            </mesh>
        </group>
    );
}

function FrontDoor(props: { m: Materials }) {
    const { m } = props;
    const w = 0.95;
    const h = 2.0;
    return (
        <group position={[0, PLINTH, D / 2]}>
            <mesh position={[0, h / 2, 0.02]} material={m.door} castShadow>
                <boxGeometry args={[w - 0.12, h - 0.06, 0.05]} />
            </mesh>
            <mesh position={[0, h - 0.4, 0.05]} material={m.glass}>
                <boxGeometry args={[0.5, 0.35, 0.02]} />
            </mesh>
            <mesh position={[0.3, h / 2, 0.07]} material={m.metal}>
                <boxGeometry args={[0.03, 0.2, 0.04]} />
            </mesh>
            {[1, -1].map((side) => (
                <mesh key={side} position={[side * (w / 2 - 0.035), h / 2, 0.03]} material={m.trim} castShadow>
                    <boxGeometry args={[0.07, h, 0.08]} />
                </mesh>
            ))}
            <mesh position={[0, h - 0.035, 0.03]} material={m.trim}>
                <boxGeometry args={[w, 0.07, 0.08]} />
            </mesh>
            <mesh position={[0, h + 0.06, 0.012]} material={m.concrete}>
                <boxGeometry args={[w + 0.24, 0.1, 0.03]} />
            </mesh>
        </group>
    );
}

/**
 * One side of the roof with everything along its eave. The front side faces +Z.
 * The back side is the same group turned by 180 degrees.
 */
function RoofSide(props: {
    side: "front" | "back";
    roof: THREE.Material;
    gutters: THREE.Material;
    roofWindowFrame: THREE.Material;
    roofWindowGlass: THREE.Material;
    m: Materials;
}) {
    const { roof, gutters, m } = props;
    const gutterZ = EAVE_Z + 0.11;
    const gutterY = EAVE_Y - 0.07;
    const pipeX = W / 2 - 0.15;
    const wallZ = D / 2 + 0.07;

    // Half-round gutter, open at the top: half of a cylinder turned to lie along X.
    const gutterGeometry = useMemo(
        () => new THREE.CylinderGeometry(0.08, 0.08, ROOF_W, 16, 1, true, Math.PI, Math.PI),
        [],
    );

    return (
        <group rotation={[0, props.side === "front" ? 0 : Math.PI, 0]}>
            {/* Roof surface, in the plane of the slope. Local +Z points down the slope. */}
            <group position={[0, RIDGE_Y, 0]} rotation={[SLOPE, 0, 0]}>
                <mesh position={[0, DECK / 2, SLAB / 2]} material={m.trim} castShadow receiveShadow>
                    <boxGeometry args={[ROOF_W, DECK, SLAB]} />
                </mesh>
                {Array.from({ length: COURSES }, (_, i) => (
                    <mesh
                        key={i}
                        position={[0, DECK + 0.02, i * COURSE_STEP + COURSE_LEN / 2]}
                        rotation={[-0.07, 0, 0]}
                        material={roof}
                        castShadow
                        receiveShadow>
                        <boxGeometry args={[ROOF_W, 0.04, COURSE_LEN]} />
                    </mesh>
                ))}
                {/* Verge boards that close the tile ends at the gables */}
                {[1, -1].map((s) => (
                    <mesh key={s} position={[s * (ROOF_W / 2 + 0.015), 0.02, SLAB / 2]} material={m.trim} castShadow>
                        <boxGeometry args={[0.03, 0.2, SLAB]} />
                    </mesh>
                ))}
                {/* Roof windows: only on the front side */}
                {props.side === "front" &&
                    [1, -1].map((s) => (
                        <group key={s} position={[s * 1.0, 0, 1.1]}>
                            <mesh position={[0, 0.115, 0]} material={props.roofWindowFrame} castShadow>
                                <boxGeometry args={[0.95, 0.03, 1.15]} />
                            </mesh>
                            <mesh position={[0, 0.155, 0]} material={props.roofWindowFrame} castShadow>
                                <boxGeometry args={[0.8, 0.08, 1.0]} />
                            </mesh>
                            <mesh position={[0, 0.2, 0]} material={props.roofWindowGlass}>
                                <boxGeometry args={[0.66, 0.02, 0.86]} />
                            </mesh>
                        </group>
                    ))}
            </group>

            {/* Fascia board and soffit under the eave */}
            <mesh position={[0, EAVE_Y - 0.02, EAVE_Z + 0.015]} material={m.trim} castShadow>
                <boxGeometry args={[ROOF_W, 0.2, 0.03]} />
            </mesh>
            <mesh position={[0, EAVE_Y - 0.11, (D / 2 + EAVE_Z) / 2]} material={m.trim}>
                <boxGeometry args={[ROOF_W, 0.025, EAVE_Z - D / 2]} />
            </mesh>

            {/* Gutter and two downpipes with a bend to the wall */}
            <mesh
                geometry={gutterGeometry}
                position={[0, gutterY, gutterZ]}
                rotation={[0, 0, Math.PI / 2]}
                material={gutters}
                castShadow
            />
            {[1, -1].map((s) => (
                <mesh key={s} position={[s * ROOF_W / 2, gutterY, gutterZ]} rotation={[0, 0, Math.PI / 2]} material={gutters}>
                    <cylinderGeometry args={[0.08, 0.08, 0.01, 16]} />
                </mesh>
            ))}
            {[1, -1].map((s) => {
                const x = s * pipeX;
                return (
                    <group key={s}>
                        <Pipe from={[x, gutterY - 0.04, gutterZ]} to={[x, gutterY - 0.3, wallZ]} radius={0.045} material={gutters} />
                        <Pipe from={[x, gutterY - 0.3, wallZ]} to={[x, 0.14, wallZ]} radius={0.045} material={gutters} />
                        <Pipe from={[x, 0.14, wallZ]} to={[x, 0.05, wallZ + 0.12]} radius={0.045} material={gutters} />
                        {[1.6, 0.8].map((y) => (
                            <mesh key={y} position={[x, y, wallZ - 0.02]} material={gutters}>
                                <boxGeometry args={[0.12, 0.03, 0.06]} />
                            </mesh>
                        ))}
                    </group>
                );
            })}
        </group>
    );
}

function House(props: { active: Category }) {
    const m = useStaticMaterials();
    const tiles = useMemo(() => tileTexture(), []);

    const roof = usePartMaterial(props.active === "roof", { color: "#5d636b", map: tiles, roughness: 0.75 });
    const gutters = usePartMaterial(props.active === "gutters", {
        color: "#8a9099",
        metalness: 0.6,
        roughness: 0.35,
        side: THREE.DoubleSide,
    });
    const roofWindowFrame = usePartMaterial(props.active === "windows", { color: "#3a3f46", roughness: 0.45 });
    const roofWindowGlass = usePartMaterial(props.active === "windows", {
        color: "#2a3642",
        roughness: 0.05,
        metalness: 0.2,
        clearcoat: 1,
    });
    const chimney = usePartMaterial(props.active === "chimney", { color: "#b9aea2", map: m.bricks, roughness: 0.95 });
    const flashing = usePartMaterial(props.active === "chimney", { color: "#6f757d", metalness: 0.5, roughness: 0.4 });

    // Triangle that closes the house at both ends of the ridge. Its UVs are already in meters.
    const gable = useMemo(() => {
        const shape = new THREE.Shape();
        shape.moveTo(-D / 2, 0);
        shape.lineTo(D / 2, 0);
        shape.lineTo(0, RISE);
        shape.closePath();
        return new THREE.ExtrudeGeometry(shape, { depth: W, bevelEnabled: false });
    }, []);
    const walls = useMemo(() => worldUvBox(W, H, D), []);
    const chimneyBody = useMemo(() => worldUvBox(0.55, 1.5, 0.55), []);

    const chimneyZ = -0.65;
    const roofTopAtChimney = RIDGE_Y - Math.abs(chimneyZ) * Math.tan(SLOPE) + 0.16;

    return (
        <group>
            {/* Plinth, walls and gables */}
            <mesh position={[0, PLINTH / 2, 0]} material={m.concrete} castShadow receiveShadow>
                <boxGeometry args={[W + 0.06, PLINTH, D + 0.06]} />
            </mesh>
            <mesh geometry={walls} position={[0, H / 2, 0]} material={m.wall} castShadow receiveShadow />
            <mesh
                geometry={gable}
                position={[-W / 2, H, 0]}
                rotation={[0, Math.PI / 2, 0]}
                material={m.wall}
                castShadow
                receiveShadow
            />

            {/* Facade windows and the door. They never glow. */}
            <FrontDoor m={m} />
            <mesh position={[0, PLINTH / 2, D / 2 + 0.25]} material={m.concrete} castShadow receiveShadow>
                <boxGeometry args={[1.4, PLINTH, 0.5]} />
            </mesh>
            {[1.4, -1.4].map((x) => (
                <FacadeWindow key={`f${x}`} position={[x, 1.5, D / 2]} w={1} h={1.2} m={m} />
            ))}
            {[1.2, -1.2].map((x) => (
                <FacadeWindow key={`b${x}`} position={[x, 1.5, -D / 2]} rotationY={Math.PI} w={1} h={1.2} m={m} />
            ))}
            {[1, -1].map((s) => (
                <group key={`s${s}`}>
                    <FacadeWindow position={[s * W / 2, 1.5, 0]} rotationY={(s * Math.PI) / 2} w={0.9} h={1.2} m={m} />
                    <FacadeWindow position={[s * W / 2, H + 0.55, 0]} rotationY={(s * Math.PI) / 2} w={0.6} h={0.7} m={m} />
                </group>
            ))}

            {/* Roof */}
            {(["front", "back"] as const).map((side) => (
                <RoofSide
                    key={side}
                    side={side}
                    roof={roof}
                    gutters={gutters}
                    roofWindowFrame={roofWindowFrame}
                    roofWindowGlass={roofWindowGlass}
                    m={m}
                />
            ))}
            <mesh position={[0, RIDGE_Y + 0.1, 0]} rotation={[Math.PI / 4, 0, 0]} material={roof} castShadow>
                <boxGeometry args={[ROOF_W, 0.16, 0.16]} />
            </mesh>

            {/* Chimney on the back side, with a sloped flashing apron, a cap and two flue pots */}
            <group position={[1.1, 0, chimneyZ]}>
                <mesh geometry={chimneyBody} position={[0, roofTopAtChimney + 0.45, 0]} material={chimney} castShadow />
                <mesh position={[0, roofTopAtChimney - 0.02, 0]} rotation={[-SLOPE, 0, 0]} material={flashing} castShadow>
                    <boxGeometry args={[0.78, 0.05, 0.98]} />
                </mesh>
                <mesh position={[0, roofTopAtChimney + 1.24, 0]} material={chimney} castShadow>
                    <boxGeometry args={[0.7, 0.08, 0.7]} />
                </mesh>
                {[0.13, -0.13].map((x) => (
                    <mesh key={x} position={[x, roofTopAtChimney + 1.38, 0]} material={flashing} castShadow>
                        <cylinderGeometry args={[0.07, 0.07, 0.22, 12]} />
                    </mesh>
                ))}
            </group>

            {/* Garden: ground, a path to the door and a few bushes */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.ground} receiveShadow>
                <circleGeometry args={[14, 64]} />
            </mesh>
            <mesh position={[0, 0.015, D / 2 + 0.5 + 1.2]} material={m.path} receiveShadow>
                <boxGeometry args={[1.1, 0.03, 2.4]} />
            </mesh>
            {(
                [
                    [2.9, 0.35, 2.3, 0.5],
                    [-3.0, 0.3, 2.0, 0.42],
                    [3.1, 0.3, -1.4, 0.4],
                    [-2.6, 0.25, -2.4, 0.35],
                ] as const
            ).map(([x, y, z, r]) => (
                <mesh key={`${x}${z}`} position={[x, y, z]} material={m.bush} castShadow receiveShadow>
                    <icosahedronGeometry args={[r, 1]} />
                </mesh>
            ))}
            {/* The house does not move, so one frame of soft shadow is enough. */}
            <ContactShadows frames={1} position={[0, 0.01, 0]} opacity={0.4} scale={16} blur={2.4} far={6} />
        </group>
    );
}

/** Moves the camera smoothly to the view of the active part, with a slow sway. */
function CameraRig(props: { active: Category }) {
    const { camera } = useThree();
    const lookAt = useMemo(() => new THREE.Vector3(...VIEWS.roof.target), []);
    const goal = useMemo(() => new THREE.Vector3(), []);

    useFrame(({ clock }) => {
        const view = VIEWS[props.active];
        goal.set(...view.position);
        goal.x += Math.sin(clock.elapsedTime * 0.25) * 0.4;
        camera.position.lerp(goal, 0.045);
        lookAt.lerp(goal.set(...view.target), 0.045);
        camera.lookAt(lookAt);
    });

    return null;
}

/** 3D house. The part that belongs to `active` glows in the accent color. */
export default function HouseScene(props: { active: Category }) {
    return (
        <Canvas shadows dpr={[1, 2]} camera={{ fov: 35, position: VIEWS.roof.position }} aria-label="3D house">
            <color attach="background" args={["#f4f5f7"]} />
            <fog attach="fog" args={["#f4f5f7", 18, 34]} />
            <hemisphereLight args={["#ffffff", "#c9ccc4", 0.5]} />
            <directionalLight
                position={[7, 12, 6]}
                intensity={2.4}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0004}
                shadow-normalBias={0.02}
                shadow-camera-left={-9}
                shadow-camera-right={9}
                shadow-camera-top={9}
                shadow-camera-bottom={-9}
                shadow-camera-near={1}
                shadow-camera-far={35}
            />
            {/* Soft studio light for reflections in the glass. It is built in code, with no download. */}
            <Environment resolution={256} frames={1}>
                <Lightformer intensity={2} position={[0, 6, -8]} scale={[16, 6, 1]} />
                <Lightformer intensity={1.2} position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[16, 4, 1]} />
                <Lightformer intensity={1} position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[16, 4, 1]} />
                <Lightformer intensity={0.8} position={[0, 10, 6]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
            </Environment>
            <House active={props.active} />
            <CameraRig active={props.active} />
        </Canvas>
    );
}
