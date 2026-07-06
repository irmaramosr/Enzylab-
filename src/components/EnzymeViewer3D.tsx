import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Magnet, RotateCcw, Play, Pause, Eye, Info, Sparkles, CheckCircle2 } from 'lucide-react';

export const EnzymeViewer3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDocked, setIsDocked] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [renderMode, setRenderMode] = useState<'hybrid' | 'spheres' | 'ribbon'>('hybrid');
  const [loading, setLoading] = useState(true);

  // References to Three.js objects inside closure
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const enzymeGroupRef = useRef<THREE.Group | null>(null);
  const substrateGroupRef = useRef<THREE.Group | null>(null);
  const spheresRef = useRef<THREE.Mesh[]>([]);
  const ribbonRef = useRef<THREE.Mesh | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const defaultSubstratePos = new THREE.Vector3(3.2, 2.5, 1.2);
  const activeSitePos = new THREE.Vector3(0, 0.35, 0);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // Initialize Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / (container.clientHeight || 400),
      0.1,
      100
    );
    camera.position.set(0, 1.5, 9.5);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight || 400);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x1e293b, 1.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x10b981, 2.5);
    keyLight.position.set(6, 6, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    fillLight.position.set(-6, -4, 4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xf59e0b, 1.2, 20);
    rimLight.position.set(0, -3, -5);
    scene.add(rimLight);

    // Build Enzyme Structure
    const enzymeGroup = new THREE.Group();
    enzymeGroupRef.current = enzymeGroup;

    const proteinMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.15,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2
    });

    const activeSiteMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      roughness: 0.2,
      emissive: 0x064e3b,
      emissiveIntensity: 0.5
    });

    const spheres: THREE.Mesh[] = [];
    const points: THREE.Vector3[] = [];

    // Generate globular protein cluster forming a horseshoe active pocket
    for (let i = 0; i < 48; i++) {
      const isCatalyticResidue = i > 18 && i < 26;
      const sphereGeo = new THREE.SphereGeometry(
        isCatalyticResidue ? 0.65 : 0.45 + Math.random() * 0.35,
        20,
        20
      );
      const mat = isCatalyticResidue ? activeSiteMaterial : proteinMaterial;
      const mesh = new THREE.Mesh(sphereGeo, mat);

      // Horseshoe shape around center active site (0,0.35,0)
      const angle = (i / 48) * Math.PI * 1.85 - 0.2;
      const r = 2.15;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r + 0.35 * Math.sin(angle * 3);
      const z = (Math.sin(i * 1.7) - 0.5) * 1.3;

      mesh.position.set(x, y, z);
      enzymeGroup.add(mesh);
      spheres.push(mesh);
      points.push(mesh.position.clone());
    }
    spheresRef.current = spheres;

    // Generate backbone ribbon (CatmullRom curve)
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 80, 0.18, 10, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.2,
      emissive: 0x047857,
      emissiveIntensity: 0.3
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    enzymeGroup.add(tubeMesh);
    ribbonRef.current = tubeMesh;

    scene.add(enzymeGroup);

    // Build Substrate (Glowing orange ligand)
    const substrateGroup = new THREE.Group();
    substrateGroupRef.current = substrateGroup;

    const subMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.15,
      emissive: 0xd97706,
      emissiveIntensity: 0.9
    });

    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 20), subMat);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), subMat);
    s2.position.set(0.48, 0.22, 0);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), subMat);
    s3.position.set(-0.38, -0.22, 0.25);

    // Bonds
    const bondMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6), bondMat);
    b1.position.set(0.24, 0.11, 0);
    b1.rotation.z = -Math.PI / 3.5;
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6), bondMat);
    b2.position.set(-0.19, -0.11, 0.12);
    b2.rotation.z = Math.PI / 3.5;

    substrateGroup.add(s1, s2, s3, b1, b2);
    substrateGroup.position.copy(defaultSubstratePos);
    scene.add(substrateGroup);

    setLoading(false);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (enzymeGroupRef.current && autoRotate) {
        enzymeGroupRef.current.rotation.y += 0.4 * delta;
        enzymeGroupRef.current.rotation.x = Math.sin(elapsed * 0.5) * 0.1;
      }

      // Gentle substrate oscillation when floating or subtle vibration when docked
      if (substrateGroupRef.current) {
        substrateGroupRef.current.rotation.z += 0.8 * delta;
        substrateGroupRef.current.rotation.x += 0.5 * delta;

        if (!isDocked) {
          // Floating free
          substrateGroupRef.current.position.y = defaultSubstratePos.y + Math.sin(elapsed * 2) * 0.25;
          substrateGroupRef.current.position.x = defaultSubstratePos.x + Math.cos(elapsed * 1.5) * 0.15;
        } else {
          // Vibrating in catalytic transition state
          substrateGroupRef.current.position.y = activeSitePos.y + Math.sin(elapsed * 12) * 0.03;
          substrateGroupRef.current.position.x = activeSitePos.x + Math.cos(elapsed * 10) * 0.03;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
    };
  }, []);

  // Sync render mode changes
  useEffect(() => {
    if (!ribbonRef.current || spheresRef.current.length === 0) return;
    if (renderMode === 'hybrid') {
      ribbonRef.current.visible = true;
      spheresRef.current.forEach((s) => (s.visible = true));
    } else if (renderMode === 'spheres') {
      ribbonRef.current.visible = false;
      spheresRef.current.forEach((s) => (s.visible = true));
    } else if (renderMode === 'ribbon') {
      ribbonRef.current.visible = true;
      spheresRef.current.forEach((s) => (s.visible = false));
    }
  }, [renderMode]);

  // Handle Docking Transition
  const triggerTransition = (targetDocked: boolean) => {
    if (!substrateGroupRef.current) return;
    const substrate = substrateGroupRef.current;
    const startPos = substrate.position.clone();
    const target = targetDocked ? activeSitePos : defaultSubstratePos;
    const duration = 1200;
    const startTime = Date.now();

    setIsDocked(targetDocked);

    const updateLerp = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      substrate.position.lerpVectors(startPos, target, ease);

      if (progress < 1) {
        requestAnimationFrame(updateLerp);
      }
    };
    updateLerp();
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between h-full shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase font-mono flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Modelo Estructural 3D en Tiempo Real
          </span>
          <h3 className="text-xl font-bold text-white mt-1 font-serif">
            Sitio Activo y Teoría del Ajuste Inducido
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Observa el complejo Enzima-Sustrato (ES). El sustrato ámbar se posiciona en la hendidura catalítica.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          {(['hybrid', 'spheres', 'ribbon'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setRenderMode(mode)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all capitalize ${
                renderMode === mode
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {mode === 'hybrid' ? 'Híbrido' : mode === 'spheres' ? 'Esferas' : 'Esqueleto'}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div className="relative w-full h-[360px] sm:h-[420px] rounded-xl overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900/90 to-slate-950 border border-slate-800/80 flex items-center justify-center">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400 font-mono gap-2 bg-slate-950/90 z-20">
            <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            Sintetizando estructura terciaria 3D...
          </div>
        )}

        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Floating status overlay inside viewer */}
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 pointer-events-none">
          <span className={`w-2 h-2 rounded-full ${isDocked ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
          <span className="font-mono font-semibold text-slate-200">
            {isDocked ? 'Complejo ES (Estado de Transición)' : 'Enzima Libre [E] + Sustrato [S]'}
          </span>
        </div>

        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`absolute bottom-3 right-3 p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-all ${
            autoRotate
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-900/80 border-slate-800 text-slate-400'
          }`}
          title="Alternar rotación automática"
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{autoRotate ? 'Rotando' : 'Pausado'}</span>
        </button>
      </div>

      {/* Action Buttons & Induction explanation */}
      <div className="mt-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => triggerTransition(true)}
            disabled={isDocked}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              isDocked
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer'
            }`}
          >
            <Magnet className="w-4 h-4" />
            Simular Acoplamiento (Ajuste Inducido de Koshland)
          </button>

          <button
            onClick={() => triggerTransition(false)}
            disabled={!isDocked}
            className={`py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 border ${
              !isDocked
                ? 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700 cursor-pointer'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            Disociar Productos
          </button>
        </div>

        {/* Induction Scientific Info Pill */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-white">Ajuste Inducido (Daniel Koshland, 1958):</strong> A diferencia del modelo rígido de "llave-cerradura" de Fischer, la unión del sustrato induce un cambio conformacional dinámico que orienta los residuos aminoacídicos catalíticos, excluye moléculas de agua y tensa los enlaces para favorecer la catálisis (aumentando la constante <span className="font-mono text-emerald-300">k_cat</span>).
          </div>
        </div>
      </div>
    </div>
  );
};
