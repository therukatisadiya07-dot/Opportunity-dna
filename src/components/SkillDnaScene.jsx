import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useTheme } from "../context/ThemeContext";

const HELIX_THEME = {
  obsidian: { primary: 0x38bdf8, secondary: 0x94a3b8, gap: 0xfbbf24, bg: 0x0c0f14 },
  graphite: { primary: 0x93c5fd, secondary: 0xa1a1aa, gap: 0xfacc15, bg: 0x191b1f },
  arctic: { primary: 0x1d4ed8, secondary: 0x64748b, gap: 0xb45309, bg: 0xeff1f5 },
  ocean: { primary: 0x2dd4bf, secondary: 0x7dd3fc, gap: 0xfbbf24, bg: 0x091826 },
  emerald: { primary: 0x34d399, secondary: 0x94a3b8, gap: 0xfbbf24, bg: 0x0b1712 },
  sand: { primary: 0xc2410c, secondary: 0x78716c, gap: 0xb45309, bg: 0xefe9e0 },
  frost: { primary: 0x7dd3fc, secondary: 0x94a3b8, gap: 0xfcd34d, bg: 0x111822 },
  rose: { primary: 0xbe123c, secondary: 0x64748b, gap: 0xb45309, bg: 0xf3eaee },
  amber: { primary: 0xf59e0b, secondary: 0xa8a29e, gap: 0xfb7185, bg: 0x15110d },
  mint: { primary: 0x0f766e, secondary: 0x64748b, gap: 0xb45309, bg: 0xe7f0ec },
  indigo: { primary: 0x818cf8, secondary: 0x94a3b8, gap: 0xfbbf24, bg: 0x0f1224 },
  lavender: { primary: 0x6d28d9, secondary: 0x64748b, gap: 0xb45309, bg: 0xeeebf6 },
  crimson: { primary: 0xf43f5e, secondary: 0xa8a29e, gap: 0xfbbf24, bg: 0x160f11 },
  sage: { primary: 0x3f6212, secondary: 0x64748b, gap: 0xb45309, bg: 0xe9eee6 },
};

function detectSoftwareGl() {
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return true;
    const ext = probe.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param) || "");
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Accessible static SVG fallback when reduced-motion is enabled or WebGL is unavailable
function StaticSkillHelix({ items, selectedSkill, onSelectSkill }) {
  return (
    <div style={{ width: "100%", height: "100%", position: "relative", display: "grid", placeItems: "center" }}>
      <svg viewBox="0 0 360 320" width="100%" height="100%" style={{ maxWidth: 420 }} aria-hidden="true">
        {items.map((item, idx) => {
          const y = 36 + (idx * 248) / Math.max(1, items.length - 1);
          const phase = idx * 0.72;
          const x1 = 180 + Math.sin(phase) * 84;
          const x2 = 180 - Math.sin(phase) * 84;
          const color = item.kind === "owned" ? "var(--primary)" : "var(--warn)";
          return (
            <g key={item.name}>
              <line x1={x1} y1={y} x2={x2} y2={y} stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray={item.kind === "gap" ? "4 4" : undefined} />
              <circle cx={x1} cy={y} r={selectedSkill === item.name ? 7 : 5} fill={color} />
              <circle cx={x2} cy={y} r="3" fill="var(--border-strong)" />
            </g>
          );
        })}
      </svg>
      {items.slice(0, 8).map((item, idx) => {
        const yPct = 14 + (idx * 72) / Math.max(1, Math.min(items.length, 8) - 1);
        const leftPct = idx % 2 === 0 ? 30 : 70;
        const active = selectedSkill === item.name;
        return (
          <button
            key={item.name}
            type="button"
            className={`dna-node-label ${item.kind} ${active ? "active" : ""}`}
            style={{ left: `${leftPct}%`, top: `${yPct}%` }}
            onClick={() => onSelectSkill?.(item.name, item.kind)}
          >
            {item.name}
          </button>
        );
      })}
    </div>
  );
}

const _projVec = new THREE.Vector3();

export default function SkillDnaScene({
  skills = [],
  missingSkills = [],
  selectedSkill = "",
  onSelectSkill,
  newestSkill = "",
}) {
  const { theme } = useTheme();
  const mountRef = useRef(null);
  const labelRefs = useRef(new Map());
  const selectedRef = useRef(selectedSkill);
  const newestRef = useRef({ name: newestSkill, ts: Date.now() });
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    selectedRef.current = selectedSkill;
  }, [selectedSkill]);

  useEffect(() => {
    if (newestSkill) newestRef.current = { name: newestSkill, ts: Date.now() };
  }, [newestSkill]);

  // Combine owned profile skills + top missing target skills into deterministic DNA nodes
  const nodes = useMemo(() => {
    const owned = skills.slice(0, 12).map((name) => ({ name, kind: "owned" }));
    const gaps = missingSkills
      .filter((g) => !owned.some((o) => o.name.toLowerCase() === g.toLowerCase()))
      .slice(0, 5)
      .map((name) => ({ name, kind: "gap" }));
    const all = [...owned, ...gaps];
    return all.length ? all : [{ name: "Add a skill", kind: "gap" }];
  }, [skills, missingSkills]);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const palette = HELIX_THEME[theme] || HELIX_THEME.obsidian;
    const isSoftware = detectSoftwareGl();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const w = container.clientWidth || 440;
    const h = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftware ? 1 : 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    camera.position.set(0, 0, 10.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.primary, 1.45);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Build smooth double helix backbone tubes
    const count = Math.max(nodes.length, 6);
    const spanY = 6.2;
    const radius = 1.68;
    const turns = 1.55 + Math.min(nodes.length, 14) * 0.08;

    const ptsA = [];
    const ptsB = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * spanY;
      ptsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
    }

    const strandMatA = new THREE.MeshStandardMaterial({
      color: palette.primary,
      emissive: palette.primary,
      emissiveIntensity: 0.25,
      metalness: 0.55,
      roughness: 0.28,
    });
    const strandMatB = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      metalness: 0.65,
      roughness: 0.35,
      transparent: true,
      opacity: 0.72,
    });

    const tubeGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 56, 0.055, 10, false);
    const tubeGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 56, 0.045, 10, false);
    group.add(new THREE.Mesh(tubeGeoA, strandMatA));
    group.add(new THREE.Mesh(tubeGeoB, strandMatB));

    // Create interactive skill node spheres & connecting base-pair rungs
    const sphereGeo = new THREE.SphereGeometry(0.24, 24, 24);
    const counterGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const rungGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 10);

    const ownedMat = new THREE.MeshStandardMaterial({
      color: palette.primary,
      emissive: palette.primary,
      emissiveIntensity: 0.42,
      metalness: 0.32,
      roughness: 0.2,
    });
    const gapMat = new THREE.MeshStandardMaterial({
      color: palette.gap,
      emissive: palette.gap,
      emissiveIntensity: 0.22,
      metalness: 0.2,
      roughness: 0.4,
      transparent: true,
      opacity: 0.78,
    });
    const rungMat = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      metalness: 0.5,
      roughness: 0.45,
      transparent: true,
      opacity: 0.5,
    });

    const nodeEntries = [];
    const up = new THREE.Vector3(0, 1, 0);

    nodes.forEach((item, idx) => {
      const t = nodes.length === 1 ? 0.5 : idx / (nodes.length - 1);
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * (spanY * 0.86);
      const onStrandA = idx % 2 === 0;
      const posA = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const posB = new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
      const mainPos = onStrandA ? posA : posB;
      const oppPos = onStrandA ? posB : posA;

      const mat = item.kind === "owned" ? ownedMat.clone() : gapMat.clone();
      const sphere = new THREE.Mesh(sphereGeo, mat);
      sphere.position.copy(mainPos);
      sphere.userData = { name: item.name, kind: item.kind };
      group.add(sphere);

      const counter = new THREE.Mesh(counterGeo, strandMatB);
      counter.position.copy(oppPos);
      group.add(counter);

      const dir = oppPos.clone().sub(mainPos);
      const len = dir.length();
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.scale.set(1, len, 1);
      rung.position.copy(mainPos).addScaledVector(dir, 0.5);
      rung.quaternion.setFromUnitVectors(up, dir.normalize());
      group.add(rung);

      nodeEntries.push({ sphere, mat, item });
    });

    // Subtle floating ambient dust tied to theme accent
    const dustCount = 48;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: palette.primary,
      size: 0.055,
      transparent: true,
      opacity: 0.45,
    });
    group.add(new THREE.Points(dustGeo, dustMat));

    // Smooth orbit drag + pointer click raycast
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let targetRotY = 0;
    let rotY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onDown = (e) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 3) moved = true;
      targetRotY += dx * 0.008;
      lastX = e.clientX;
    };
    const onUp = (e) => {
      dragging = false;
      if (!moved && onSelectSkill) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeEntries.map((n) => n.sphere));
        if (hits.length) {
          const { name, kind } = hits[0].object.userData;
          onSelectSkill(name, kind);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 440;
      const nh = container.clientHeight || 320;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    // Animation loop (projects top front-facing skill pills cleanly without WebGL text blur)
    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (!dragging) targetRotY += dt * (isSoftware ? 0.14 : 0.24);
      rotY += (targetRotY - rotY) * 0.08;
      group.rotation.y = rotY;
      group.rotation.z = Math.sin(elapsed * 0.45) * 0.07 + 0.12;
      group.position.y = Math.sin(elapsed * 0.9) * 0.08;

      const cw = container.clientWidth || w;
      const ch = container.clientHeight || h;

      nodeEntries.forEach(({ sphere, mat, item }) => {
        const isSel = selectedRef.current === item.name;
        const isNew =
          newestRef.current.name === item.name &&
          Date.now() - newestRef.current.ts < 3200;

        const targetScale = isSel
          ? 1.48
          : isNew
          ? 1.32 + Math.sin(elapsed * 9) * 0.18
          : 1.0;
        const nextScale = sphere.scale.x + (targetScale - sphere.scale.x) * 0.15;
        sphere.scale.setScalar(nextScale);
        mat.emissiveIntensity = isSel ? 0.95 : isNew ? 0.85 : item.kind === "owned" ? 0.4 : 0.22;

        // Project label coordinates
        const el = labelRefs.current.get(item.name);
        if (el) {
          sphere.getWorldPosition(_projVec);
          const depthZ = _projVec.z;
          _projVec.project(camera);
          const x = (_projVec.x * 0.5 + 0.5) * cw;
          const y = (-_projVec.y * 0.5 + 0.5) * ch;
          const visible = depthZ > -0.65 || isSel || isNew;
          el.style.left = `${x.toFixed(1)}px`;
          el.style.top = `${y.toFixed(1)}px`;
          el.style.opacity = visible ? (isSel || isNew ? "1" : Math.max(0.32, (depthZ + 1.8) / 3.2).toFixed(2)) : "0";
          el.style.pointerEvents = visible ? "auto" : "none";
          el.style.zIndex = isSel ? "8" : String(Math.round((depthZ + 3) * 2));
        }
      });

      renderer.render(scene, camera);
      if (!isSoftware) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 55);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      tubeGeoA.dispose();
      tubeGeoB.dispose();
      sphereGeo.dispose();
      counterGeo.dispose();
      rungGeo.dispose();
      dustGeo.dispose();
      strandMatA.dispose();
      strandMatB.dispose();
      ownedMat.dispose();
      gapMat.dispose();
      rungMat.dispose();
      dustMat.dispose();
      nodeEntries.forEach(({ mat }) => mat.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [theme, nodes]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="dna-viewport" aria-label="Interactive 3D personal Skill-DNA helix">
      {fallback ? (
        <StaticSkillHelix items={nodes} selectedSkill={selectedSkill} onSelectSkill={onSelectSkill} />
      ) : (
        <>
          <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
          {nodes.map((item) => {
            const active = selectedSkill === item.name;
            return (
              <button
                key={item.name}
                type="button"
                ref={(el) => {
                  if (el) labelRefs.current.set(item.name, el);
                  else labelRefs.current.delete(item.name);
                }}
                className={`dna-node-label ${item.kind} ${active ? "active" : ""}`}
                style={{ left: "50%", top: "50%", opacity: 0 }}
                onClick={() => onSelectSkill?.(item.name, item.kind)}
              >
                {item.name}
              </button>
            );
          })}
        </>
      )}

      <div className="dna-legend">
        <span>
          <span className="dna-legend-dot" style={{ background: "var(--primary)" }} />
          Your skills ({skills.length})
        </span>
        <span>
          <span className="dna-legend-dot" style={{ background: "var(--warn)" }} />
          Target gaps
        </span>
      </div>
    </div>
  );
}
