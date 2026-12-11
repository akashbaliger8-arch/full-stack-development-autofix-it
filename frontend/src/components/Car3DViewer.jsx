import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  AlertTriangle,
  Car,
  Disc,
  Droplets,
  Eye,
  Flame,
  Gauge,
  RotateCcw,
  RotateCw,
  Wrench,
} from "lucide-react";

const HOTSPOTS = [
  {
    id: "engine_oil",
    label: "Engine Oil & Sump",
    short: "Engine Oil",
    worldPos: [1.26, 0.94, 0.16],
    camPos: [2.75, 1.9, 2.1],
    targetPos: [1.25, 0.68, 0],
    openHood: true,
    color: "#fbbf24",
  },
  {
    id: "cooling",
    label: "Radiator & Cooling",
    short: "Cooling",
    worldPos: [1.82, 0.72, -0.05],
    camPos: [3.25, 1.45, 1.48],
    targetPos: [1.62, 0.65, 0],
    openHood: true,
    color: "#fb7185",
  },
  {
    id: "battery_electrical",
    label: "12V Battery & Alternator",
    short: "Battery",
    worldPos: [0.96, 0.8, 0.44],
    camPos: [2.2, 1.78, 2.38],
    targetPos: [1.1, 0.68, 0.25],
    openHood: true,
    color: "#38bdf8",
  },
  {
    id: "engine_ignition",
    label: "Spark Plugs & Intake",
    short: "Ignition",
    worldPos: [1.28, 0.96, -0.14],
    camPos: [2.5, 2.05, -1.98],
    targetPos: [1.24, 0.76, 0],
    openHood: true,
    color: "#22d3ee",
  },
  {
    id: "brakes",
    label: "Brake Rotor & Caliper",
    short: "Brakes",
    worldPos: [1.26, 0.36, 0.94],
    camPos: [2.25, 0.82, 2.35],
    targetPos: [1.26, 0.36, 0.72],
    openHood: false,
    color: "#f97316",
  },
  {
    id: "transmission",
    label: "Transmission & Gearbox",
    short: "Transmission",
    worldPos: [0.48, 0.48, 0],
    camPos: [1.55, 1.35, 2.85],
    targetPos: [0.48, 0.48, 0],
    openHood: false,
    color: "#a78bfa",
  },
  {
    id: "suspension_tires",
    label: "Tires & Suspension",
    short: "Tires",
    worldPos: [-1.26, 0.48, 0.94],
    camPos: [-2.45, 0.95, 2.45],
    targetPos: [-1.26, 0.42, 0.68],
    openHood: false,
    color: "#34d399",
  },
  {
    id: "exhaust",
    label: "Exhaust & Catalytic",
    short: "Exhaust",
    worldPos: [-2.05, 0.32, 0.38],
    camPos: [-3.35, 1.05, 1.95],
    targetPos: [-1.55, 0.34, 0],
    openHood: false,
    color: "#94a3b8",
  },
];

const SIMULATION_MODES = [
  { id: "normal", label: "Original Car", icon: Car },
  { id: "oil_issue", label: "Oil Leak / Low Pressure", icon: Droplets },
  { id: "overheat", label: "Overheating Steam", icon: Flame },
  { id: "blue_smoke", label: "Burning Oil Smoke", icon: AlertTriangle },
  { id: "brakes", label: "Hot Brake Rotors", icon: Disc },
];

const SCENE_THEMES = {
  midnight: { fog: 0x111827, floor: 0x141d2f, gridA: 0x38bdf8, gridB: 0x1e293b },
  daylight: { fog: 0xe2e8f0, floor: 0xdbe4ef, gridA: 0x0284c7, gridB: 0xcbd5e1 },
  graphite: { fog: 0x18181b, floor: 0x202026, gridA: 0xf59e0b, gridB: 0x2e2e36 },
  emerald: { fog: 0x0b1917, floor: 0x102420, gridA: 0x34d399, gridB: 0x18342e },
};

export default function Car3DViewer({
  car,
  theme = "midnight",
  activeSubsystem = "engine_oil",
  onSelectSubsystem,
  activeProblemId = "",
}) {
  const mountRef = useRef(null);
  const onSelectSubsystemRef = useRef(onSelectSubsystem);
  useEffect(() => {
    onSelectSubsystemRef.current = onSelectSubsystem;
  }, [onSelectSubsystem]);

  const stateRef = useRef({
    hoodOpen: false,
    xray: false,
    autoRotate: true,
    wheelsSpinning: true,
    activeSubsystem,
    simulation: "normal",
    carColor: car?.color || "#ef4444",
    oilHealthPct: car?.oilHealthPct ?? 75,
    theme,
    cameraGoal: null,
  });

  const [hoodOpen, setHoodOpen] = useState(false);
  const [xray, setXray] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [wheelsSpinning, setWheelsSpinning] = useState(true);
  const [simulation, setSimulation] = useState("normal");
  const [pins, setPins] = useState([]);

  useEffect(() => {
    stateRef.current.hoodOpen = hoodOpen;
  }, [hoodOpen]);

  useEffect(() => {
    stateRef.current.xray = xray;
  }, [xray]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    stateRef.current.wheelsSpinning = wheelsSpinning;
  }, [wheelsSpinning]);

  useEffect(() => {
    stateRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    stateRef.current.activeSubsystem = activeSubsystem;
    const spot = HOTSPOTS.find((h) => h.id === activeSubsystem);
    if (spot) {
      if (spot.openHood && simulation !== "normal") {
        setHoodOpen(true);
      }
      stateRef.current.cameraGoal = {
        pos: new THREE.Vector3(...spot.camPos),
        target: new THREE.Vector3(...spot.targetPos),
      };
    }
  }, [activeSubsystem]);

  useEffect(() => {
    stateRef.current.carColor = car?.color || "#ef4444";
    stateRef.current.oilHealthPct = car?.oilHealthPct ?? 75;
  }, [car]);

  useEffect(() => {
    if (!activeProblemId) return;
    if (activeProblemId === "OIL-06") setSimulation("blue_smoke");
    else if (activeProblemId.startsWith("OIL-")) {
      setSimulation("oil_issue");
      setHoodOpen(true);
    } else if (activeProblemId.startsWith("COOL-")) {
      setSimulation("overheat");
      setHoodOpen(true);
    } else if (activeProblemId.startsWith("BRK-")) {
      setSimulation("brakes");
    } else {
      setSimulation("normal");
    }
  }, [activeProblemId]);

  useEffect(() => {
    stateRef.current.simulation = simulation;
    if (["oil_issue", "overheat"].includes(simulation)) {
      setHoodOpen(true);
    } else if (simulation === "normal") {
      setHoodOpen(false);
    }
  }, [simulation]);

  const handleHotspotClick = (spotId) => {
    const spot = HOTSPOTS.find((h) => h.id === spotId);
    if (spot?.openHood) setHoodOpen(true);
    onSelectSubsystem?.(spotId);
  };

  const resetCamera = () => {
    setHoodOpen(false);
    setXray(false);
    setSimulation("normal");
    setAutoRotate(true);
    stateRef.current.cameraGoal = {
      pos: new THREE.Vector3(3.55, 1.85, 3.25),
      target: new THREE.Vector3(0.05, 0.58, 0),
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialTheme = SCENE_THEMES[stateRef.current.theme] || SCENE_THEMES.midnight;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(initialTheme.fog, 0.048);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.55, 1.85, 3.25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.4;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(0.05, 0.58, 0);

    const onControlStart = () => {
      stateRef.current.cameraGoal = null;
      setAutoRotate(false);
    };
    controls.addEventListener("start", onControlStart);

    // Showroom Lighting
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 0.75);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    const engineBayLight = new THREE.PointLight(0xfbbf24, 1.6, 3.2);
    engineBayLight.position.set(1.25, 1.15, 0);
    scene.add(engineBayLight);

    // Showroom Floor & Turntable Ring
    const floorMat = new THREE.MeshStandardMaterial({
      color: initialTheme.floor,
      metalness: 0.35,
      roughness: 0.55,
      transparent: true,
      opacity: 0.9,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(8.5, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, initialTheme.gridA, initialTheme.gridB);
    grid.position.y = 0.008;
    scene.add(grid);

    const turntableRing = new THREE.Mesh(
      new THREE.RingGeometry(2.38, 2.46, 72),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
      })
    );
    turntableRing.rotation.x = -Math.PI / 2;
    turntableRing.position.y = 0.014;
    scene.add(turntableRing);

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // Clearcoat Automotive Paint Material
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.carColor),
      metalness: 0.62,
      roughness: 0.22,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 1,
    });

    const trimBlackMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.4,
      roughness: 0.55,
    });

    const cabinGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.16,
    });

    // 1. Sculpted Main Cabin + Rear Fastback Body (with rear wheel arch cutouts)
    const mainBodyShape = new THREE.Shape();
    mainBodyShape.moveTo(0.62, 0.23);
    mainBodyShape.lineTo(0.62, 0.88);
    mainBodyShape.quadraticCurveTo(0.32, 1.18, 0.06, 1.33); // raked A-pillar
    mainBodyShape.quadraticCurveTo(-0.34, 1.4, -0.78, 1.33); // sleek roof arc
    mainBodyShape.quadraticCurveTo(-1.26, 1.12, -1.56, 0.94); // fastback C-pillar
    mainBodyShape.lineTo(-1.95, 0.95); // integrated rear ducktail
    mainBodyShape.lineTo(-2.03, 0.72);
    mainBodyShape.quadraticCurveTo(-2.06, 0.44, -1.96, 0.25); // rear bumper curve
    mainBodyShape.lineTo(-1.67, 0.23);
    mainBodyShape.absarc(-1.26, 0.36, 0.41, Math.PI, 0, true); // rear wheel arch
    mainBodyShape.lineTo(0.62, 0.23);

    const mainBodyGeo = new THREE.ExtrudeGeometry(mainBodyShape, {
      depth: 1.62,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    mainBodyGeo.translate(0, 0, -0.81);
    const mainBodyMesh = new THREE.Mesh(mainBodyGeo, paintMat);
    mainBodyMesh.castShadow = true;
    carGroup.add(mainBodyMesh);

    // 2. Left & Right Sculpted Front Fenders (with front wheel arch cutouts, leaving center engine bay!)
    const fenderShape = new THREE.Shape();
    fenderShape.moveTo(0.58, 0.23);
    fenderShape.lineTo(0.85, 0.23);
    fenderShape.absarc(1.26, 0.36, 0.41, Math.PI, 0, true); // front wheel arch
    fenderShape.lineTo(1.67, 0.23);
    fenderShape.lineTo(2.02, 0.25); // front splitter edge
    fenderShape.quadraticCurveTo(2.1, 0.46, 1.98, 0.69); // sloped front nose
    fenderShape.quadraticCurveTo(1.36, 0.84, 0.6, 0.88); // fender top line
    fenderShape.lineTo(0.58, 0.23);

    [-0.7, 0.7].forEach((zOffset) => {
      const fenderGeo = new THREE.ExtrudeGeometry(fenderShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 3,
      });
      fenderGeo.translate(0, 0, zOffset - 0.11);
      const fenderMesh = new THREE.Mesh(fenderGeo, paintMat);
      fenderMesh.castShadow = true;
      carGroup.add(fenderMesh);
    });

    // Front Bumper Center Apron & Sport Grille
    const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 1.38), paintMat);
    frontApron.position.set(1.96, 0.42, 0);
    carGroup.add(frontApron);

    const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 1.72), trimBlackMat);
    frontSplitter.position.set(1.98, 0.23, 0);
    carGroup.add(frontSplitter);

    const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.21, 1.02), trimBlackMat);
    grilleMesh.position.set(2.03, 0.43, 0);
    carGroup.add(grilleMesh);

    const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 1.54), trimBlackMat);
    rearDiffuser.position.set(-1.95, 0.26, 0);
    carGroup.add(rearDiffuser);

    // Side Skirts & Underbody Frame
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.09, 1.48), trimBlackMat);
    underFrame.position.set(0.02, 0.27, 0);
    carGroup.add(underFrame);

    [-0.84, 0.84].forEach((zPos) => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.08), trimBlackMat);
      skirt.position.set(0, 0.24, zPos);
      carGroup.add(skirt);

      // Door handle & side mirror
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), chromeMat);
      handle.position.set(-0.08, 0.8, zPos + (zPos > 0 ? 0.02 : -0.02));
      carGroup.add(handle);

      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.18), paintMat);
      mirror.position.set(0.46, 0.94, zPos + (zPos > 0 ? 0.1 : -0.1));
      carGroup.add(mirror);
    });

    // Wraparound Tinted Windshield, Rear Window & Side Cabin Glass
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 1.42), cabinGlassMat);
    windshield.position.set(0.32, 1.12, 0);
    windshield.rotation.z = 0.72;
    carGroup.add(windshield);

    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 1.38), cabinGlassMat);
    rearGlass.position.set(-1.18, 1.13, 0);
    rearGlass.rotation.z = -0.46;
    carGroup.add(rearGlass);

    [-0.81, 0.81].forEach((zPos) => {
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.04), cabinGlassMat);
      sideGlass.position.set(-0.32, 1.07, zPos);
      carGroup.add(sideGlass);
    });

    // LED Angular DRL Headlights & Full-Width LED Tail Light Bar
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      emissive: 0x7dd3fc,
      emissiveIntensity: 2.2,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xe11d48,
      emissiveIntensity: 2.0,
    });
    [-0.64, 0.64].forEach((zPos) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.32), headlightMat);
      hl.position.set(1.96, 0.61, zPos);
      hl.rotation.y = zPos > 0 ? -0.18 : 0.18;
      carGroup.add(hl);
    });
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.54), taillightMat);
    tailBar.position.set(-2.01, 0.75, 0);
    carGroup.add(tailBar);

    // 3. Sculpted Hinged Front Hood (smoothly curved profile)
    const hoodPivot = new THREE.Group();
    hoodPivot.position.set(0.6, 0.88, 0);
    carGroup.add(hoodPivot);

    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0, -0.02);
    hoodShape.quadraticCurveTo(0.75, -0.04, 1.38, -0.19);
    hoodShape.lineTo(1.38, -0.14);
    hoodShape.quadraticCurveTo(0.75, 0.02, 0, 0.03);
    hoodShape.lineTo(0, -0.02);

    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    hoodGeo.translate(0, 0, -0.62);
    const hoodMesh = new THREE.Mesh(hoodGeo, paintMat);
    hoodMesh.castShadow = true;
    hoodPivot.add(hoodMesh);

    const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.54), trimBlackMat);
    hoodVent.position.set(0.68, -0.02, 0);
    hoodVent.rotation.z = -0.12;
    hoodPivot.add(hoodVent);

    // 4. Realistic Multi-Spoke Wheels, Rounded Tires, Ventilated Brake Discs & Calipers
    const wheels = [];
    const brakeRotors = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.82 });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.9,
      roughness: 0.18,
    });

    const wheelCoords = [
      [1.26, 0.36, 0.84],
      [1.26, 0.36, -0.84],
      [-1.26, 0.36, 0.84],
      [-1.26, 0.36, -0.84],
    ];

    wheelCoords.forEach(([wx, wy, wz]) => {
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(wx, wy, wz);

      // Rounded tire shoulder + sidewall
      const tireTread = new THREE.Mesh(
        new THREE.CylinderGeometry(0.355, 0.355, 0.24, 32),
        tireMat
      );
      tireTread.rotation.x = Math.PI / 2;
      wheelGrp.add(tireTread);

      const tireShoulder = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 14, 32), tireMat);
      tireShoulder.position.z = wz > 0 ? 0.05 : -0.05;
      wheelGrp.add(tireShoulder);

      const rimBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.245, 24),
        alloyMat
      );
      rimBarrel.rotation.x = Math.PI / 2;
      wheelGrp.add(rimBarrel);

      // 10-spoke alloy wheel face + center cap
      for (let s = 0; s < 5; s += 1) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.42, 0.04), alloyMat);
        spoke.rotation.z = (s * Math.PI) / 5;
        spoke.position.z = wz > 0 ? 0.115 : -0.115;
        wheelGrp.add(spoke);
      }

      const centerCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.26, 16),
        trimBlackMat
      );
      centerCap.rotation.x = Math.PI / 2;
      wheelGrp.add(centerCap);

      // Brake Rotor
      const rotorMat = new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        emissive: 0x000000,
        metalness: 0.92,
        roughness: 0.26,
      });
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.055, 22), rotorMat);
      rotor.rotation.x = Math.PI / 2;
      rotor.position.z = wz > 0 ? -0.02 : 0.02;
      wheelGrp.add(rotor);
      brakeRotors.push(rotor);

      // Painted Caliper
      const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.16, 0.09),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.35 })
      );
      caliper.position.set(-0.11, 0.07, wz > 0 ? 0.03 : -0.03);
      wheelGrp.add(caliper);

      carGroup.add(wheelGrp);
      wheels.push(wheelGrp);
    });

    // 5. Detailed Animated Engine Bay & Oil System
    const engineGroup = new THREE.Group();
    carGroup.add(engineGroup);

    const engineBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.31, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 })
    );
    engineBlock.position.set(1.25, 0.58, 0);
    engineGroup.add(engineBlock);

    const valveCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.12, 0.36),
      new THREE.MeshPhysicalMaterial({
        color: 0x0e7490,
        metalness: 0.4,
        roughness: 0.2,
        transparent: true,
        opacity: 0.55,
      })
    );
    valveCover.position.set(1.25, 0.8, 0);
    engineGroup.add(valveCover);

    const pistons = [];
    const coilPacks = [];
    for (let i = 0; i < 4; i += 1) {
      const piston = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.052, 0.11, 14),
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: 0x0891b2,
          emissiveIntensity: 0.7,
          metalness: 0.8,
        })
      );
      piston.position.set(1.03 + i * 0.145, 0.74, 0);
      engineGroup.add(piston);
      pistons.push(piston);

      const coil = new THREE.Mesh(
        new THREE.BoxGeometry(0.068, 0.055, 0.068),
        new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x22d3ee,
          emissiveIntensity: 0.3,
        })
      );
      coil.position.set(1.03 + i * 0.145, 0.88, -0.04);
      engineGroup.add(coil);
      coilPacks.push(coil);
    }

    const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), chromeMat);
    pulley.rotation.z = Math.PI / 2;
    pulley.position.set(1.61, 0.58, 0);
    const pulleyHub = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.18, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee })
    );
    pulley.add(pulleyHub);
    engineGroup.add(pulley);

    // Engine Oil System (Sump, Cap, Filter, Warning Ring)
    const oilSumpMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.35,
    });
    const oilSump = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.13, 0.38), oilSumpMat);
    oilSump.position.set(1.25, 0.37, 0);
    engineGroup.add(oilSump);

    const oilCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.7 })
    );
    oilCap.position.set(1.16, 0.88, 0.13);
    engineGroup.add(oilCap);

    const oilFilter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.13, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 })
    );
    oilFilter.rotation.z = Math.PI / 4;
    oilFilter.position.set(1.34, 0.5, 0.27);
    engineGroup.add(oilFilter);

    const oilWarningRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.018, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75 })
    );
    oilWarningRing.rotation.x = Math.PI / 2;
    oilWarningRing.position.set(1.25, 0.91, 0.04);
    engineGroup.add(oilWarningRing);

    // Cooling System (Radiator + Fan + Tank)
    const radiatorMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      emissive: 0x000000,
      metalness: 0.8,
      roughness: 0.3,
    });
    const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.33, 0.84), radiatorMat);
    radiator.position.set(1.8, 0.56, 0);
    engineGroup.add(radiator);

    const radiatorFan = new THREE.Group();
    radiatorFan.position.set(1.73, 0.56, 0);
    for (let b = 0; b < 6; b += 1) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.24, 0.045),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
      );
      blade.rotation.x = (b * Math.PI) / 3;
      radiatorFan.add(blade);
    }
    engineGroup.add(radiatorFan);

    const coolantTank = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.15, 0.18),
      new THREE.MeshPhysicalMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.75,
        emissive: 0x059669,
        emissiveIntensity: 0.4,
      })
    );
    coolantTank.position.set(1.02, 0.7, -0.42);
    engineGroup.add(coolantTank);

    // 12V Battery
    const battery = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.2, 0.21),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    battery.position.set(0.95, 0.66, 0.43);
    engineGroup.add(battery);

    // Transmission & Dual Chrome Exhaust Tips
    const gearbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.18, 0.54, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 })
    );
    gearbox.rotation.z = Math.PI / 2;
    gearbox.position.set(0.55, 0.44, 0);
    carGroup.add(gearbox);

    const driveshaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.55, 12), chromeMat);
    driveshaft.rotation.z = Math.PI / 2;
    driveshaft.position.set(-0.38, 0.36, 0);
    carGroup.add(driveshaft);

    [-0.45, 0.45].forEach((zPos) => {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 16), chromeMat);
      tip.rotation.z = Math.PI / 2;
      tip.position.set(-2.0, 0.27, zPos);
      carGroup.add(tip);
    });

    // Animated Particles (Oil Leak / Flow, Steam, Blue Smoke)
    const oilDrops = [];
    const oilDropGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const oilDropMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (let i = 0; i < 18; i += 1) {
      const drop = new THREE.Mesh(oilDropGeo, oilDropMat);
      drop.position.set(
        1.12 + (Math.random() - 0.5) * 0.32,
        0.04 + Math.random() * 0.36,
        (Math.random() - 0.5) * 0.24
      );
      drop.userData = { speed: 0.35 + Math.random() * 0.45 };
      carGroup.add(drop);
      oilDrops.push(drop);
    }

    const steamPuffs = [];
    const puffGeo = new THREE.SphereGeometry(0.08, 10, 10);
    const steamMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.38,
    });
    for (let i = 0; i < 16; i += 1) {
      const puff = new THREE.Mesh(puffGeo, steamMat.clone());
      puff.position.set(
        1.65 + (Math.random() - 0.5) * 0.4,
        0.75 + Math.random() * 0.9,
        (Math.random() - 0.5) * 0.5
      );
      puff.userData = { speed: 0.45 + Math.random() * 0.5, phase: Math.random() * 6 };
      carGroup.add(puff);
      steamPuffs.push(puff);
    }

    const smokePuffs = [];
    for (let i = 0; i < 14; i += 1) {
      const sp = new THREE.Mesh(
        puffGeo,
        new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.35 })
      );
      sp.position.set(-2.12 - Math.random() * 0.9, 0.3 + Math.random() * 0.4, 0.45);
      sp.userData = { speed: 0.6 + Math.random() * 0.5, phase: Math.random() * 6 };
      carGroup.add(sp);
      smokePuffs.push(sp);
    }

    // Raycasting on 3D car click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const targetMap = [
        { mesh: oilSump, id: "engine_oil" },
        { mesh: oilCap, id: "engine_oil" },
        { mesh: oilFilter, id: "engine_oil" },
        { mesh: radiator, id: "cooling" },
        { mesh: coolantTank, id: "cooling" },
        { mesh: battery, id: "battery_electrical" },
        { mesh: valveCover, id: "engine_ignition" },
        { mesh: gearbox, id: "transmission" },
        ...brakeRotors.map((m) => ({ mesh: m, id: "brakes" })),
      ];
      const hits = raycaster.intersectObjects(
        targetMap.map((t) => t.mesh),
        true
      );
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const matched = targetMap.find(
          (t) => t.mesh === hitObj || t.mesh.children.includes(hitObj)
        );
        if (matched && onSelectSubsystemRef.current) {
          setHoodOpen(true);
          onSelectSubsystemRef.current(matched.id);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();
    let lastPinUpdate = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const st = stateRef.current;

      // Sync theme colors dynamically
      const th = SCENE_THEMES[st.theme] || SCENE_THEMES.midnight;
      scene.fog.color.lerp(new THREE.Color(th.fog), 0.12);
      floorMat.color.lerp(new THREE.Color(th.floor), 0.12);

      // Update paint color & X-Ray cutaway
      paintMat.color.lerp(new THREE.Color(st.carColor), 0.12);
      const targetOpacity = st.xray ? 0.2 : 1.0;
      paintMat.opacity += (targetOpacity - paintMat.opacity) * 0.12;
      paintMat.wireframe = st.xray;

      // Animate Hood opening
      const targetHoodAngle = st.hoodOpen ? 0.72 : 0;
      hoodPivot.rotation.z += (targetHoodAngle - hoodPivot.rotation.z) * 0.1;

      if (st.cameraGoal) {
        camera.position.lerp(st.cameraGoal.pos, 0.08);
        controls.target.lerp(st.cameraGoal.target, 0.08);
        if (camera.position.distanceTo(st.cameraGoal.pos) < 0.05) {
          st.cameraGoal = null;
        }
      }

      controls.autoRotate = st.autoRotate;
      controls.autoRotateSpeed = 1.1;
      controls.update();

      turntableRing.rotation.z = t * 0.15;

      // Animate Pistons & Ignition
      const fireOrder = [0, 2, 3, 1];
      const activeCyl = fireOrder[Math.floor(t * 7) % 4];
      pistons.forEach((p, idx) => {
        const phase = idx === 0 || idx === 3 ? 0 : Math.PI;
        p.position.y = 0.72 + Math.sin(t * 14 + phase) * 0.042;
      });
      coilPacks.forEach((c, idx) => {
        c.material.emissiveIntensity = idx === activeCyl ? 2.1 : 0.25;
      });

      pulley.rotation.x += dt * 10;
      radiatorFan.rotation.x += dt * (st.simulation === "overheat" ? 22 : 9);
      driveshaft.rotation.x += dt * (st.wheelsSpinning ? 8 : 1.5);

      if (st.wheelsSpinning) {
        wheels.forEach((w) => {
          w.rotation.z -= dt * 3.8;
        });
      }

      // Oil Warning & Sump Pulse
      const isOilSim = st.simulation === "oil_issue" || (st.hoodOpen && st.activeSubsystem === "engine_oil");
      const oilBad = st.simulation === "oil_issue" || st.oilHealthPct <= 30;
      oilWarningRing.visible = isOilSim;
      oilWarningRing.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
      oilWarningRing.material.color.setHex(oilBad ? 0xfb7185 : 0xfbbf24);
      oilSumpMat.emissive.setHex(oilBad ? 0xe11d48 : 0xb45309);
      oilSumpMat.emissiveIntensity = isOilSim ? 0.9 + Math.sin(t * 6) * 0.45 : 0.35;

      oilDrops.forEach((drop) => {
        if (st.simulation === "oil_issue") {
          drop.visible = true;
          drop.position.y -= dt * drop.userData.speed;
          if (drop.position.y < 0.02) {
            drop.position.y = 0.36;
            drop.position.x = 1.12 + (Math.random() - 0.5) * 0.32;
          }
          drop.material.color.setHex(0xfbbf24);
        } else if (st.hoodOpen && st.activeSubsystem === "engine_oil") {
          drop.visible = true;
          drop.position.y += dt * drop.userData.speed * 0.9;
          if (drop.position.y > 0.84) {
            drop.position.y = 0.4;
          }
          drop.material.color.setHex(0x22d3ee);
        } else {
          drop.visible = false;
        }
      });

      const isOverheat = st.simulation === "overheat";
      radiatorMat.emissive.setHex(isOverheat ? 0xe11d48 : 0x000000);
      radiatorMat.emissiveIntensity = isOverheat ? 0.9 + Math.sin(t * 7) * 0.4 : 0;
      steamPuffs.forEach((puff) => {
        puff.visible = isOverheat;
        if (isOverheat) {
          puff.position.y += dt * puff.userData.speed;
          puff.position.x += Math.sin(t * 2 + puff.userData.phase) * dt * 0.12;
          const life = (puff.position.y - 0.72) / 1.1;
          puff.scale.setScalar(0.6 + life * 1.4);
          puff.material.opacity = Math.max(0, 0.45 * (1 - life));
          if (puff.position.y > 1.82) puff.position.y = 0.74;
        }
      });

      const isBlueSmoke = st.simulation === "blue_smoke" || st.activeSubsystem === "exhaust";
      smokePuffs.forEach((sp) => {
        sp.visible = isBlueSmoke;
        if (isBlueSmoke) {
          sp.position.x -= dt * sp.userData.speed;
          sp.position.y += dt * 0.28;
          const dist = Math.abs(sp.position.x + 2.1) / 1.2;
          sp.scale.setScalar(0.5 + dist * 1.6);
          sp.material.color.setHex(st.simulation === "blue_smoke" ? 0x60a5fa : 0x94a3b8);
          sp.material.opacity = Math.max(0, 0.42 * (1 - dist));
          if (sp.position.x < -3.35) sp.position.set(-2.1, 0.28, 0.45);
        }
      });

      const isBrakeHot = st.simulation === "brakes" || st.activeSubsystem === "brakes";
      brakeRotors.forEach((r) => {
        r.material.emissive.setHex(isBrakeHot ? 0xf97316 : 0x000000);
        r.material.emissiveIntensity = isBrakeHot ? 0.85 + Math.sin(t * 6) * 0.35 : 0;
      });

      renderer.render(scene, camera);

      if (t - lastPinUpdate > 0.05) {
        lastPinUpdate = t;
        const w = container.clientWidth || width;
        const h = container.clientHeight || height;
        const nextPins = HOTSPOTS.map((spot) => {
          const vec = new THREE.Vector3(...spot.worldPos).project(camera);
          const x = (vec.x * 0.5 + 0.5) * w;
          const y = (-vec.y * 0.5 + 0.5) * h;
          return {
            ...spot,
            x,
            y,
            visible: vec.z < 1 && x > 18 && x < w - 18 && y > 18 && y < h - 18,
          };
        });
        setPins(nextPins);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="panel viewer-3d-panel">
      <div className="viewer-header">
        <div>
          <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
            INTERACTIVE 3D SHOWROOM &amp; ENGINE INSPECTION · DRAG TO ORBIT · SCROLL TO ZOOM
          </div>
          <h2 style={{ margin: "2px 0 0", fontSize: 17 }}>
            {car?.year} {car?.make} {car?.model}{" "}
            <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
              ({car?.engine})
            </span>
          </h2>
        </div>

        <div className="viewer-toolbar">
          <button
            type="button"
            className={`chip-btn ${hoodOpen ? "active" : ""}`}
            onClick={() => setHoodOpen((v) => !v)}
          >
            <Wrench size={14} /> {hoodOpen ? "Close Hood" : "Open Hood"}
          </button>
          <button
            type="button"
            className={`chip-btn ${xray ? "active" : ""}`}
            onClick={() => setXray((v) => !v)}
          >
            <Eye size={14} /> X-Ray Cutaway
          </button>
          <button
            type="button"
            className={`chip-btn ${autoRotate ? "active" : ""}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={14} /> Auto Orbit
          </button>
          <button
            type="button"
            className={`chip-btn ${wheelsSpinning ? "active" : ""}`}
            onClick={() => setWheelsSpinning((v) => !v)}
          >
            <Gauge size={14} /> {wheelsSpinning ? "Wheels Running" : "Parked"}
          </button>
          <button type="button" className="chip-btn" onClick={resetCamera}>
            <RotateCcw size={14} /> Original View
          </button>
        </div>
      </div>

      <div className={`canvas-3d-wrap theme-stage-${theme}`}>
        <div ref={mountRef} className="canvas-3d-mount" />

        {pins.map(
          (pin) =>
            pin.visible && (
              <button
                key={pin.id}
                type="button"
                onClick={() => handleHotspotClick(pin.id)}
                className={`hotspot-pin ${activeSubsystem === pin.id ? "active" : ""}`}
                style={{
                  left: `${pin.x}px`,
                  top: `${pin.y}px`,
                  "--pin-color": pin.color,
                }}
                title={`Inspect ${pin.label}`}
              >
                <span className="hotspot-dot" />
                <span className="hotspot-text">{pin.short}</span>
              </button>
            )
        )}

        <div className="viewer-hud-badge mono">
          <span>OIL HEALTH: {car?.oilHealthPct ?? 75}%</span>
          <span>GRADE: {car?.oilGrade || "0W-20"}</span>
          <span>COOLANT: {car?.coolantTemp ?? 90}°C</span>
        </div>
      </div>

      <div className="sim-strip">
        <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
          3D PROBLEM PREVIEW:
        </span>
        {SIMULATION_MODES.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSimulation(m.id)}
              className={`chip-btn ${simulation === m.id ? "active-warn" : ""}`}
            >
              <Icon size={13} /> {m.label}
            </button>
          );
        })}
      </div>

      <div className="subsystem-strip">
        {HOTSPOTS.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => handleHotspotClick(spot.id)}
            className={`sub-pill ${activeSubsystem === spot.id ? "active" : ""}`}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: spot.color,
                display: "inline-block",
              }}
            />
            {spot.label}
          </button>
        ))}
      </div>
    </div>
  );
}
