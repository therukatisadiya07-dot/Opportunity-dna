import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useTheme } from "../context/ThemeContext";

const THEME_PALETTES = {
  obsidian: { primary: 0x38bdf8, secondary: 0xcbd5e1, ring: 0x64748b, bg: 0x080a0d, hemiSky: 0xbae6fd, hemiGround: 0x0f172a },
  graphite: { primary: 0x93c5fd, secondary: 0xd4d4d8, ring: 0x71717a, bg: 0x141518, hemiSky: 0xe2e8f0, hemiGround: 0x18181b },
  arctic: { primary: 0x1d4ed8, secondary: 0x334155, ring: 0x94a3b8, bg: 0xf6f7f9, hemiSky: 0xffffff, hemiGround: 0xcbd5e1 },
  ocean: { primary: 0x2dd4bf, secondary: 0x7dd3fc, ring: 0x38bdf8, bg: 0x06111c, hemiSky: 0x99f6e4, hemiGround: 0x082f49 },
  emerald: { primary: 0x34d399, secondary: 0xa7f3d0, ring: 0x6ee7b7, bg: 0x07100c, hemiSky: 0xa7f3d0, hemiGround: 0x064e3b },
  sand: { primary: 0xc2410c, secondary: 0x57534e, ring: 0xa8a29e, bg: 0xf7f3ed, hemiSky: 0xfff7ed, hemiGround: 0xd6d3d1 },
  frost: { primary: 0x7dd3fc, secondary: 0xcbd5e1, ring: 0x64748b, bg: 0x0d121a, hemiSky: 0xe0f2fe, hemiGround: 0x1e293b },
  rose: { primary: 0xbe123c, secondary: 0x475569, ring: 0x94a3b8, bg: 0xfaf5f7, hemiSky: 0xfff1f2, hemiGround: 0xd6cbd0 },
  amber: { primary: 0xf59e0b, secondary: 0xd6c5b3, ring: 0x78716c, bg: 0x0f0c09, hemiSky: 0xfef3c7, hemiGround: 0x292524 },
  mint: { primary: 0x0f766e, secondary: 0x334155, ring: 0x94a3b8, bg: 0xf2f7f5, hemiSky: 0xf0fdfa, hemiGround: 0xcbd5e1 },
  indigo: { primary: 0x818cf8, secondary: 0xc7d2fe, ring: 0x6366f1, bg: 0x0a0c18, hemiSky: 0xe0e7ff, hemiGround: 0x1e1b4b },
  lavender: { primary: 0x6d28d9, secondary: 0x475569, ring: 0x94a3b8, bg: 0xf6f5fb, hemiSky: 0xf5f3ff, hemiGround: 0xd8d0ea },
  crimson: { primary: 0xf43f5e, secondary: 0xd4c4c7, ring: 0x9f1239, bg: 0x100b0c, hemiSky: 0xffe4e6, hemiGround: 0x4c0519 },
  sage: { primary: 0x3f6212, secondary: 0x475544, ring: 0x9ca3af, bg: 0xf4f6f2, hemiSky: 0xf7fee7, hemiGround: 0xd9e0d3 },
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

// Static architectural SVG fallback for reduced-motion or WebGL-unavailable devices
function StaticHelixFallback() {
  const rungs = Array.from({ length: 12 }, (_, i) => {
    const y = 36 + i * 32;
    const phase = i * 0.58;
    const x1 = 180 + Math.sin(phase) * 78;
    const x2 = 180 - Math.sin(phase) * 78;
    return { y, x1, x2, opacity: 0.25 + Math.abs(Math.cos(phase)) * 0.5 };
  });
  return (
    <div className="hero-3d-fallback" aria-label="Dimensional OpportunityDNA lattice">
      <svg viewBox="0 0 360 440" width="100%" height="100%" style={{ maxWidth: 380 }}>
        <circle cx="180" cy="220" r="142" fill="none" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 6" />
        <circle cx="180" cy="220" r="108" fill="none" stroke="var(--border)" strokeWidth="1" />
        {rungs.map((r, idx) => (
          <g key={idx}>
            <line x1={r.x1} y1={r.y} x2={r.x2} y2={r.y} stroke="var(--border-strong)" strokeWidth="1.2" opacity={r.opacity} />
            <circle cx={r.x1} cy={r.y} r="4.5" fill="var(--primary)" opacity={r.opacity + 0.15} />
            <circle cx={r.x2} cy={r.y} r="3.5" fill="var(--text-secondary)" opacity={r.opacity} />
          </g>
        ))}
      </svg>
    </div>
  );
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _mat = new THREE.Matrix4();
const _scale = new THREE.Vector3();

export default function HeroHelixScene() {
  const mountRef = useRef(null);
  const { theme } = useTheme();
  const paletteRef = useRef(THEME_PALETTES[theme] || THEME_PALETTES.obsidian);
  const [fallback, setFallback] = useState(false);

  const refs = useRef({});

  // Sync palette changes dynamically without tearing down the WebGL context
  useEffect(() => {
    const p = THEME_PALETTES[theme] || THEME_PALETTES.obsidian;
    paletteRef.current = p;
    const r = refs.current;
    if (!r.strandMatA) return;
    r.strandMatA.color.setHex(p.primary);
    r.strandMatA.emissive.setHex(p.primary);
    r.strandMatB.color.setHex(p.secondary);
    r.nodeMat.color.setHex(p.primary);
    r.nodeMat.emissive.setHex(p.primary);
    r.ringMat.color.setHex(p.ring);
    r.particleMat.color.setHex(p.primary);
    r.hemi.color.setHex(p.hemiSky);
    r.hemi.groundColor.setHex(p.hemiGround);
    r.rimLight.color.setHex(p.primary);
    r.scene.fog.color.setHex(p.bg);
  }, [theme]);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const w = container.clientWidth || 480;
    const h = container.clientHeight || 460;
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initP = paletteRef.current;
    scene.fog = new THREE.FogExp2(initP.bg, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, 0.2, 11.2);

    // Warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(initP.hemiSky, initP.hemiGround, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initP.primary, 1.35);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    rootGroup.rotation.z = -0.34;
    rootGroup.rotation.x = 0.14;
    scene.add(rootGroup);

    // Materials with clear roughness/metalness contrast
    const strandMatA = new THREE.MeshPhysicalMaterial({
      color: initP.primary,
      emissive: initP.primary,
      emissiveIntensity: 0.18,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
    });

    const strandMatB = new THREE.MeshStandardMaterial({
      color: initP.secondary,
      metalness: 0.86,
      roughness: 0.28,
    });

    const rungMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.6,
      roughness: 0.45,
      transparent: true,
      opacity: 0.68,
    });

    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: initP.primary,
      emissive: initP.primary,
      emissiveIntensity: 0.45,
      metalness: 0.3,
      roughness: 0.16,
      clearcoat: 1.0,
    });

    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    });

    // Build twin architectural helical strands via CatmullRom + TubeGeometry
    const height = 7.4;
    const radius = 1.55;
    const turns = 1.65;
    const ptsA = [];
    const ptsB = [];
    const samples = 72;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const y = (t - 0.5) * height;
      const ang = t * Math.PI * 2 * turns;
      ptsA.push(new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius));
      ptsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * radius, y, Math.sin(ang + Math.PI) * radius));
    }

    const tubeGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 96, 0.055, 10, false);
    const tubeGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 96, 0.048, 10, false);
    rootGroup.add(new THREE.Mesh(tubeGeoA, strandMatA));
    rootGroup.add(new THREE.Mesh(tubeGeoB, strandMatB));

    // Base-pair connectors + collars + opportunity nodes (InstancedMesh)
    const rungCount = 18;
    const rungGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 8);
    const nodeGeo = new THREE.IcosahedronGeometry(0.115, 2);
    const collarGeo = new THREE.TorusGeometry(0.14, 0.018, 8, 24);

    const rungMesh = new THREE.InstancedMesh(rungGeo, rungMat, rungCount);
    const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, rungCount * 2);
    const collarMesh = new THREE.InstancedMesh(collarGeo, collarMat, rungCount);

    for (let i = 0; i < rungCount; i++) {
      const t = (i + 0.5) / rungCount;
      const y = (t - 0.5) * height;
      const ang = t * Math.PI * 2 * turns;
      _vecA.set(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
      _vecB.set(Math.cos(ang + Math.PI) * radius, y, Math.sin(ang + Math.PI) * radius);

      // Connector bar
      _mid.addVectors(_vecA, _vecB).multiplyScalar(0.5);
      const len = _vecA.distanceTo(_vecB);
      _quat.setFromUnitVectors(_up, _vecB.clone().sub(_vecA).normalize());
      _scale.set(1, len, 1);
      _mat.compose(_mid, _quat, _scale);
      rungMesh.setMatrixAt(i, _mat);

      // Center precision collar
      const cScale = 0.72 + (i % 3) * 0.14;
      _quat.setFromEuler(new THREE.Euler(Math.PI / 2, 0, ang));
      _scale.set(cScale, cScale, cScale);
      _mat.compose(_mid, _quat, _scale);
      collarMesh.setMatrixAt(i, _mat);

      // Twin node spheres
      const sA = 0.85 + Math.sin(i * 1.4) * 0.15;
      _quat.identity();
      _scale.set(sA, sA, sA);
      _mat.compose(_vecA, _quat, _scale);
      nodeMesh.setMatrixAt(i * 2, _mat);

      const sB = 0.72 + Math.cos(i * 1.1) * 0.12;
      _scale.set(sB, sB, sB);
      _mat.compose(_vecB, _quat, _scale);
      nodeMesh.setMatrixAt(i * 2 + 1, _mat);
    }

    rungMesh.instanceMatrix.needsUpdate = true;
    nodeMesh.instanceMatrix.needsUpdate = true;
    collarMesh.instanceMatrix.needsUpdate = true;
    rungMesh.computeBoundingSphere();
    nodeMesh.computeBoundingSphere();
    collarMesh.computeBoundingSphere();
    rootGroup.add(rungMesh, nodeMesh, collarMesh);

    // Subtle concentric orbital halo rings
    const ringMat = new THREE.MeshBasicMaterial({
      color: initP.ring,
      transparent: true,
      opacity: 0.22,
    });
    const ringGeo1 = new THREE.TorusGeometry(3.05, 0.008, 8, 96);
    const ringGeo2 = new THREE.TorusGeometry(3.75, 0.006, 8, 112);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    ring1.rotation.x = Math.PI * 0.42;
    ring1.rotation.y = 0.25;
    const ring2 = new THREE.Mesh(ringGeo2, ringMat);
    ring2.rotation.x = Math.PI * 0.56;
    ring2.rotation.y = -0.35;
    scene.add(ring1, ring2);

    // Fine orbital particle field
    const pCount = 90;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 2.6 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 7.8;
      pPos[i * 3] = Math.cos(theta) * r;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = Math.sin(theta) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: initP.primary,
      size: 0.055,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, particleMat);
    scene.add(particles);

    refs.current = { strandMatA, strandMatB, nodeMat, ringMat, particleMat, hemi, rimLight, scene };

    // Pointer parallax state
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 480;
      const nh = container.clientHeight || 460;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    const clock = new THREE.Clock();
    let frameId = 0;
    let alive = true;

    function afterDraw(cb) {
      const gl = renderer.getContext();
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!alive) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (!alive) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.tx, 4, dt);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.ty, 4, dt);

      rootGroup.rotation.y = elapsed * 0.28 + pointer.x * 0.35;
      rootGroup.rotation.x = 0.14 + pointer.y * 0.18;
      rootGroup.position.y = Math.sin(elapsed * 0.8) * 0.14;

      ring1.rotation.z = elapsed * 0.08;
      ring2.rotation.z = -elapsed * 0.06;
      particles.rotation.y = -elapsed * 0.05;

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      tubeGeoA.dispose();
      tubeGeoB.dispose();
      rungGeo.dispose();
      nodeGeo.dispose();
      collarGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      pGeo.dispose();
      strandMatA.dispose();
      strandMatB.dispose();
      rungMat.dispose();
      nodeMat.dispose();
      collarMat.dispose();
      ringMat.dispose();
      particleMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      refs.current = {};
    };
  }, []);

  if (fallback) return <StaticHelixFallback />;
  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} aria-label="Interactive 3D OpportunityDNA lattice" />;
}
