"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useT } from "@/components/locale-provider";
import { VARIANTS, getTalkingVariant } from "@/lib/verity-variants";
import { useInView } from "@/hooks/use-in-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DragStrip } from "@/components/drag-strip";
import { Mic, MicOff, RotateCcw } from "lucide-react";

const CAMERA_Z = 1.5;
const MIN_Z = 0.3;
const MAX_Z = 4;
/** 贴图默认朝向：把脸转到正对镜头 */
const INITIAL_ROTATION_Y = -Math.PI / 2;
const DAMPING = 0.9;

// 球体几何体（UV 优化，贴合人脸纹理）
function createSphereGeometry(
  radius = 0.5,
  lat = 32,
  lon = 32
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let la = 0; la <= lat; la++) {
    const theta = (la * Math.PI) / lat;
    const st = Math.sin(theta);
    const ct = Math.cos(theta);
    for (let lo = 0; lo <= lon; lo++) {
      const phi = (lo * 2 * Math.PI) / lon;
      pos.push(radius * st * Math.cos(phi), radius * ct, radius * st * Math.sin(phi));
      let u = phi / (Math.PI * 2);
      let v = 0.25 + (theta / Math.PI) * 0.5;
      u = THREE.MathUtils.clamp(0.5 + (u - 0.5) * 1.3, 0, 1);
      v = THREE.MathUtils.clamp(0.5 + (v - 0.5) * 1.3, 0, 1);
      uvs.push(u, v);
    }
  }
  for (let la = 0; la < lat; la++) {
    for (let lo = 0; lo < lon; lo++) {
      const f = la * (lon + 1) + lo;
      const s = f + lon + 1;
      idx.push(f, s, f + 1, s, s + 1, f + 1);
    }
  }
  geo.setIndex(idx);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// 球体 Mesh
function VeritySphere({
  variant,
  isTalking,
}: {
  variant: string;
  isTalking: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetScale = useRef({ x: 0.5, y: 0.5, z: 0.5 });
  const currentScale = useRef({ x: 0.5, y: 0.5, z: 0.5 });
  const geometry = useMemo(() => createSphereGeometry(0.5, 32, 32), []);

  const texture = useMemo(() => {
    const id = isTalking ? getTalkingVariant(variant) : variant;
    const tex = new THREE.TextureLoader().load(`/textures/${id}.png`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.flipY = false;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }, [variant, isTalking]);

  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    if (isTalking) {
      const t = performance.now() / 1000;
      const sy = 1.0 + Math.sin(t * 12.375) * 0.12;
      const sx = 1.0 + (1.0 - sy) * 0.5;
      targetScale.current = { x: 0.5 * sx, y: 0.5 * sy, z: 0.5 * sx };
    } else {
      targetScale.current = { x: 0.5, y: 0.5, z: 0.5 };
    }
    const lerp = 0.15;
    currentScale.current.x += (targetScale.current.x - currentScale.current.x) * lerp;
    currentScale.current.y += (targetScale.current.y - currentScale.current.y) * lerp;
    currentScale.current.z += (targetScale.current.z - currentScale.current.z) * lerp;
    group.scale.set(
      currentScale.current.x,
      currentScale.current.y,
      currentScale.current.z
    );
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.05}
          side={THREE.FrontSide}
          roughness={0.35}
          metalness={0.05}
        />
      </mesh>
    </group>
  );
}

type SceneProps = {
  variant: string;
  isTalking: boolean;
  /** 父组件点「重置」时调用；由场景在 effect 里挂上实现 */
  resetRef: React.RefObject<(() => void) | null>;
};

// 场景（灯光 + 拖拽 + 缩放）
function Scene({ variant, isTalking, resetRef }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    vx: 0,
    vy: 0,
    pinchDist: null as number | null,
    pinchZ: CAMERA_Z,
  });

  // 初始机位与朝向
  useEffect(() => {
    camera.position.set(0, 0, CAMERA_Z);
    camera.lookAt(0, 0, 0);
    groupRef.current?.rotation.set(0, INITIAL_ROTATION_Y, 0);
  }, [camera]);

  // 指针交互：单指/鼠标拖拽旋转，双指捏合缩放，Ctrl/⌘ + 滚轮缩放
  useEffect(() => {
    const el = gl.domElement;
    const g = gesture.current;
    const pts = pointers.current;

    // 重置：回到正面视角与默认距离（原来会复位到侧面，脸会转开）
    resetRef.current = () => {
      groupRef.current?.rotation.set(0, INITIAL_ROTATION_Y, 0);
      g.vx = 0;
      g.vy = 0;
      camera.position.z = CAMERA_Z;
    };

    const pinchDistance = () => {
      const [a, b] = Array.from(pts.values());
      if (!a || !b) return null;
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onPointerDown = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // 捕获指针：拖到画布外也能继续转，不会因为移出边界而中断
      if (pts.size === 1) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* 某些浏览器对鼠标右键等场景会抛错，忽略 */
        }
        g.dragging = true;
        g.lastX = e.clientX;
        g.lastY = e.clientY;
        g.vx = 0;
        g.vy = 0;
      } else if (pts.size === 2) {
        g.dragging = false;
        g.vx = 0;
        g.vy = 0;
        g.pinchDist = pinchDistance();
        g.pinchZ = camera.position.z;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = pts.get(e.pointerId);
      if (!pt) return;
      pt.x = e.clientX;
      pt.y = e.clientY;

      if (pts.size === 2 && g.pinchDist) {
        const dist = pinchDistance();
        if (dist) {
          camera.position.z = THREE.MathUtils.clamp(
            g.pinchZ * (g.pinchDist / dist),
            MIN_Z,
            MAX_Z
          );
        }
        return;
      }
      const group = groupRef.current;
      if (pts.size === 1 && g.dragging && group) {
        const dx = e.clientX - g.lastX;
        const dy = e.clientY - g.lastY;
        g.lastX = e.clientX;
        g.lastY = e.clientY;
        g.vx = -dy * 0.008;
        g.vy = -dx * 0.008;
        group.rotation.x -= dy * 0.008;
        group.rotation.y -= dx * 0.008;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (el.hasPointerCapture?.(e.pointerId)) {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch {
          /* 已释放，忽略 */
        }
      }
      if (pts.size < 2) g.pinchDist = null;
      if (pts.size === 0) {
        g.dragging = false;
      } else if (pts.size === 1) {
        // 还剩一根手指：从它当前的位置接着拖
        const [rest] = Array.from(pts.values());
        g.lastX = rest.x;
        g.lastY = rest.y;
        g.dragging = true;
      }
    };

    const onWheel = (e: WheelEvent) => {
      // 不拦截普通滚轮：否则鼠标停在模型上时页面滚不动（触控板捏合自带 ctrlKey）
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      camera.position.z = THREE.MathUtils.clamp(
        camera.position.z + e.deltaY * 0.001,
        MIN_Z,
        MAX_Z
      );
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      resetRef.current = null;
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [gl, camera, resetRef]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const g = gesture.current;
    if (g.dragging) return;
    g.vx *= DAMPING;
    g.vy *= DAMPING;
    group.rotation.x += g.vx;
    group.rotation.y += g.vy;
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#aaccff" />
      <pointLight position={[0, -2, 3]} intensity={0.3} color="#ffddcc" />
      <group ref={groupRef}>
        <VeritySphere variant={variant} isTalking={isTalking} />
      </group>
    </>
  );
}

// 主组件
export function VerityModel() {
  const t = useT();
  const [variant, setVariant] = useState("happy");
  const [isTalking, setIsTalking] = useState(false);
  const resetRef = useRef<(() => void) | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  // 滚出视口时停掉渲染循环
  const inView = useInView(containerRef, { rootMargin: "120px 0px" });

  const current = VARIANTS.find((v) => v.id === variant);
  const activeIndex = Math.max(
    0,
    VARIANTS.findIndex((v) => v.id === variant)
  );

  return (
    <div ref={containerRef} className="relative flex h-full w-full flex-col">
      {/* 3D 画布 */}
      <div
        className="relative flex-1 min-h-0 cursor-grab active:cursor-grabbing"
        title={t("ui-verity-model.002")}
      >
        <Canvas
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0, CAMERA_Z], fov: 45, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2,
          }}
          onCreated={({ gl }) => {
            gl.domElement.style.touchAction = "none";
          }}
          style={{ background: "transparent" }}
        >
          <Scene variant={variant} isTalking={isTalking} resetRef={resetRef} />
        </Canvas>
      </div>

      {/* 控制栏 */}
      <div className="flex items-center gap-3 px-3 py-2 border-t border-border/50">
        {/* 当前情绪 */}
        <Badge variant="secondary" className="shrink-0 text-xs">
          {current ? t(current.key) : variant}
        </Badge>

        {/* 表情选择条（内置组件拖拽平移，不依赖浏览器原生横向滚动） */}
        <DragStrip
          ariaLabel={t("ui-verity-model.004")}
          activeIndex={activeIndex}
          className="min-w-0 flex-1 rounded-lg border border-border/50 bg-background/80 backdrop-blur-sm"
        >
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              data-strip-item
              draggable={false}
              aria-label={t(v.key)}
              aria-pressed={variant === v.id}
              onClick={() => setVariant(v.id)}
              className={`size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-all ${
                variant === v.id
                  ? "border-primary"
                  : "border-transparent opacity-50 hover:opacity-80"
              }`}
            >
              <Image
                src={`/textures/thumbs/${v.id}.webp`}
                alt=""
                width={28}
                height={28}
                draggable={false}
                className="pointer-events-none size-full object-cover"
              />
            </button>
          ))}
        </DragStrip>

        <div className="flex shrink-0 items-center gap-2">
          {/* 说话开关 */}
          <div className="flex items-center gap-1.5">
            {isTalking ? (
              <Mic className="size-3.5 text-primary" />
            ) : (
              <MicOff className="size-3.5 text-muted-foreground" />
            )}
            <Switch
              checked={isTalking}
              onCheckedChange={setIsTalking}
              aria-label={t("ui-verity-model.003")}
              className="scale-75"
            />
          </div>

          {/* 重置旋转 */}
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label={t("ui-verity-model.001")}
            title={t("ui-verity-model.001")}
            onClick={() => resetRef.current?.()}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
