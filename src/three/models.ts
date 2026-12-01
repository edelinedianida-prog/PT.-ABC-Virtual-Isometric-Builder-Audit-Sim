import * as THREE from 'three';
import { BuilderAssetType } from '../types/factory';
import { TextureBundle } from './textures';

export interface FactoryMaterials {
  steelDark: THREE.MeshStandardMaterial;
  steelLight: THREE.MeshStandardMaterial;
  steelCorrugated: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  woodJati: THREE.MeshStandardMaterial;
  woodMahoni: THREE.MeshStandardMaterial;
  woodPlywood: THREE.MeshStandardMaterial;
  woodPallet: THREE.MeshStandardMaterial;
  fabricNavy: THREE.MeshStandardMaterial;
  fabricEmerald: THREE.MeshStandardMaterial;
  fabricTerracotta: THREE.MeshStandardMaterial;
  fabricCream: THREE.MeshStandardMaterial;
  fabricMustard: THREE.MeshStandardMaterial;
  fabricEspresso: THREE.MeshStandardMaterial;
  foamWhite: THREE.MeshStandardMaterial;
  plasticWrap: THREE.MeshStandardMaterial;
  glassBooth: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  barcodeMat: THREE.MeshStandardMaterial;
  wireMeshMat: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  machineRed: THREE.MeshStandardMaterial;
  machineTeal: THREE.MeshStandardMaterial;
  truckWhite: THREE.MeshStandardMaterial;
  truckBlue: THREE.MeshStandardMaterial;
  glassDark: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  deskWood: THREE.MeshStandardMaterial;
  screenGlow: THREE.MeshStandardMaterial;
  lampEmissiveWarm: THREE.MeshStandardMaterial;
  beaconEmissive: THREE.MeshStandardMaterial;
  headlightEmissive: THREE.MeshStandardMaterial;
  laserRed: THREE.MeshBasicMaterial;
  folderBlue: THREE.MeshStandardMaterial;
  folderAmber: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  hiVisOrange: THREE.MeshStandardMaterial;
  helmetWhite: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createFactoryMaterials(
  textures: TextureBundle,
): FactoryMaterials {
  const list: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    list.push(m);
    return m;
  };

  return {
    steelDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x2a3647,
        roughness: 0.34,
        metalness: 0.82,
      }),
    ),
    steelLight: track(
      new THREE.MeshStandardMaterial({
        color: 0x9aa8ba,
        roughness: 0.26,
        metalness: 0.86,
      }),
    ),
    steelCorrugated: track(
      new THREE.MeshStandardMaterial({
        color: 0xdce3ec,
        bumpMap: textures.corrugatedBump,
        bumpScale: 0.08,
        roughness: 0.45,
        metalness: 0.32,
      }),
    ),
    chrome: track(
      new THREE.MeshStandardMaterial({
        color: 0xeaf0f6,
        roughness: 0.14,
        metalness: 0.95,
      }),
    ),
    brass: track(
      new THREE.MeshStandardMaterial({
        color: 0xd4a24c,
        roughness: 0.22,
        metalness: 0.9,
      }),
    ),
    woodJati: track(
      new THREE.MeshStandardMaterial({
        color: 0x9c5b2c,
        map: textures.woodGrain,
        bumpMap: textures.woodBump,
        bumpScale: 0.035,
        roughness: 0.68,
        metalness: 0.04,
      }),
    ),
    woodMahoni: track(
      new THREE.MeshStandardMaterial({
        color: 0x7a3721,
        map: textures.woodGrain,
        bumpMap: textures.woodBump,
        bumpScale: 0.035,
        roughness: 0.62,
        metalness: 0.05,
      }),
    ),
    woodPlywood: track(
      new THREE.MeshStandardMaterial({
        color: 0xddb786,
        map: textures.woodGrain,
        bumpMap: textures.woodBump,
        bumpScale: 0.025,
        roughness: 0.8,
        metalness: 0.02,
      }),
    ),
    woodPallet: track(
      new THREE.MeshStandardMaterial({
        color: 0xc29768,
        bumpMap: textures.woodBump,
        bumpScale: 0.03,
        roughness: 0.88,
        metalness: 0.02,
      }),
    ),
    fabricNavy: track(
      new THREE.MeshStandardMaterial({
        color: 0x1d3b62,
        map: textures.fabricWeave,
        roughness: 0.88,
        metalness: 0.02,
      }),
    ),
    fabricEmerald: track(
      new THREE.MeshStandardMaterial({
        color: 0x156542,
        map: textures.fabricWeave,
        roughness: 0.88,
        metalness: 0.02,
      }),
    ),
    fabricTerracotta: track(
      new THREE.MeshStandardMaterial({
        color: 0xb6512c,
        map: textures.fabricWeave,
        roughness: 0.86,
        metalness: 0.02,
      }),
    ),
    fabricCream: track(
      new THREE.MeshStandardMaterial({
        color: 0xece6d9,
        map: textures.fabricWeave,
        roughness: 0.9,
        metalness: 0.01,
      }),
    ),
    fabricMustard: track(
      new THREE.MeshStandardMaterial({
        color: 0xd49627,
        map: textures.fabricWeave,
        roughness: 0.86,
        metalness: 0.02,
      }),
    ),
    fabricEspresso: track(
      new THREE.MeshStandardMaterial({
        color: 0x4b3222,
        roughness: 0.44,
        metalness: 0.08,
      }),
    ),
    foamWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.94,
        metalness: 0.0,
      }),
    ),
    plasticWrap: track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        roughness: 0.1,
        metalness: 0.12,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
    ),
    glassBooth: track(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.08,
        metalness: 0.2,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    ),
    cardboard: track(
      new THREE.MeshStandardMaterial({
        color: 0xb0804f,
        roughness: 0.9,
        metalness: 0.0,
      }),
    ),
    barcodeMat: track(
      new THREE.MeshStandardMaterial({
        map: textures.barcodeLabel,
        roughness: 0.75,
        metalness: 0.0,
      }),
    ),
    wireMeshMat: track(
      new THREE.MeshStandardMaterial({
        map: textures.wireMesh,
        color: 0xcbd5e1,
        roughness: 0.4,
        metalness: 0.7,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
    safetyYellow: track(
      new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.34,
        metalness: 0.28,
      }),
    ),
    machineRed: track(
      new THREE.MeshStandardMaterial({
        color: 0xc53727,
        roughness: 0.32,
        metalness: 0.48,
      }),
    ),
    machineTeal: track(
      new THREE.MeshStandardMaterial({
        color: 0x0f766e,
        roughness: 0.34,
        metalness: 0.48,
      }),
    ),
    truckWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.28,
        metalness: 0.28,
      }),
    ),
    truckBlue: track(
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.3,
        metalness: 0.4,
      }),
    ),
    glassDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.1,
        metalness: 0.88,
      }),
    ),
    tireRubber: track(
      new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.92,
        metalness: 0.05,
      }),
    ),
    deskWood: track(
      new THREE.MeshStandardMaterial({
        color: 0xa87549,
        bumpMap: textures.woodBump,
        bumpScale: 0.02,
        roughness: 0.52,
        metalness: 0.05,
      }),
    ),
    screenGlow: track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        roughness: 0.18,
        metalness: 0.1,
      }),
    ),
    lampEmissiveWarm: track(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.05,
      }),
    ),
    beaconEmissive: track(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.95,
        roughness: 0.2,
        metalness: 0.1,
      }),
    ),
    headlightEmissive: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef9c3,
        emissiveIntensity: 0.6,
        roughness: 0.15,
        metalness: 0.1,
      }),
    ),
    laserRed: track(
      new THREE.MeshBasicMaterial({
        color: 0xff2a4a,
        transparent: true,
        opacity: 0.85,
      }),
    ),
    folderBlue: track(
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.65,
        metalness: 0.05,
      }),
    ),
    folderAmber: track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.52,
        metalness: 0.12,
      }),
    ),
    skinTone: track(
      new THREE.MeshStandardMaterial({
        color: 0xe6b89c,
        roughness: 0.78,
        metalness: 0.02,
      }),
    ),
    hiVisOrange: track(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.6,
        metalness: 0.05,
      }),
    ),
    helmetWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.24,
        metalness: 0.15,
      }),
    ),
    foliageDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x266146,
        roughness: 0.85,
        metalness: 0.02,
      }),
    ),
    foliageLight: track(
      new THREE.MeshStandardMaterial({
        color: 0x3d8f68,
        roughness: 0.82,
        metalness: 0.02,
      }),
    ),
    contactShadow: track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
    dispose: () => {
      list.forEach((m) => m.dispose());
    },
  };
}

// Helper: Beveled rounded cushion geometry via ExtrudeGeometry
function createBeveledBoxGeometry(
  w: number,
  h: number,
  d: number,
  radius = 0.06,
  bevel = 0.04,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - bevel;
  const hd = d / 2 - bevel;
  const r = Math.min(radius, hw * 0.4, hd * 0.4);

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, h - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

// Helper: Lathe-turned tapered solid wood sofa leg
function createTurnedLegGeometry(height = 0.2): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(0.024, 0),
    new THREE.Vector2(0.032, height * 0.35),
    new THREE.Vector2(0.044, height * 0.85),
    new THREE.Vector2(0.048, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

function addContactShadow(
  group: THREE.Group,
  mats: FactoryMaterials,
  w: number,
  d: number,
) {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    mats.contactShadow,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  group.add(shadow);
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (
        mesh.material &&
        (mesh.material as THREE.MeshBasicMaterial).isMeshBasicMaterial
      ) {
        return;
      }
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
    }
  });
}

// 1. Timber Rack with diagonal steel bracing, timber bundles & strapping bands
export function createTimberRack(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.8, 1.85);

  const postGeo = new THREE.BoxGeometry(0.11, 2.55, 0.11);
  const footGeo = new THREE.BoxGeometry(0.22, 0.05, 0.22);
  [
    [-1.56, -0.58],
    [1.56, -0.58],
    [-1.56, 0.58],
    [1.56, 0.58],
  ].forEach(([px, pz]) => {
    const foot = new THREE.Mesh(footGeo, mats.steelLight);
    foot.position.set(px, 0.025, pz);
    g.add(foot);

    const post = new THREE.Mesh(postGeo, mats.steelDark);
    post.position.set(px, 1.275, pz);
    g.add(post);
  });

  // Side diagonal X-braces for industrial authenticity
  const braceGeo = new THREE.BoxGeometry(0.04, 1.15, 0.04);
  [-1.56, 1.56].forEach((sx) => {
    const b1 = new THREE.Mesh(braceGeo, mats.steelLight);
    b1.position.set(sx, 1.15, 0);
    b1.rotation.x = 0.72;
    g.add(b1);

    const b2 = b1.clone();
    b2.rotation.x = -0.72;
    g.add(b2);
  });

  // 3 heavy yellow shelf levels + strapped wood bundles
  const shelfHeights = [0.24, 1.12, 1.98];
  const beamGeo = new THREE.BoxGeometry(3.24, 0.09, 0.1);
  const woodMats = [mats.woodJati, mats.woodMahoni, mats.woodPlywood];
  const strapGeo = new THREE.BoxGeometry(0.05, 0.38, 1.06);

  shelfHeights.forEach((h, tier) => {
    const frontBeam = new THREE.Mesh(beamGeo, mats.safetyYellow);
    frontBeam.position.set(0, h, 0.56);
    g.add(frontBeam);

    const backBeam = new THREE.Mesh(beamGeo, mats.safetyYellow);
    backBeam.position.set(0, h, -0.56);
    g.add(backBeam);

    const plankMat = woodMats[tier % woodMats.length];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(2.94, 0.16, 0.3),
          plankMat,
        );
        plank.position.set(
          row % 2 === 0 ? 0.025 : -0.025,
          h + 0.13 + row * 0.175,
          -0.34 + col * 0.34,
        );
        g.add(plank);
      }
    }

    // Black steel strapping bands holding timber stack together
    [-0.9, 0.9].forEach((bx) => {
      const strap = new THREE.Mesh(strapGeo, mats.steelDark);
      strap.position.set(bx, h + 0.22, 0);
      g.add(strap);
    });
  });

  // Barcode bin card plate mounted on upright
  const binCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.22, 0.04),
    mats.barcodeMat,
  );
  binCard.position.set(1.56, 1.4, 0.65);
  g.add(binCard);

  enableShadows(g);
  return g;
}

// 2. Fabric Roll Rack with A-frame spindles, draped swatch & foam blocks
export function createFabricRack(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.6, 1.85);

  const postGeo = new THREE.BoxGeometry(0.11, 2.35, 0.11);
  [
    [-1.45, -0.55],
    [1.45, -0.55],
    [-1.45, 0.55],
    [1.45, 0.55],
  ].forEach(([x, z]) => {
    const p = new THREE.Mesh(postGeo, mats.steelDark);
    p.position.set(x, 1.175, z);
    g.add(p);
  });

  const bottomShelf = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.07, 1.16),
    mats.steelLight,
  );
  bottomShelf.position.set(0, 0.22, 0);
  g.add(bottomShelf);

  // Stacked high-density dacron/foam blocks
  for (let i = 0; i < 2; i++) {
    const foam = new THREE.Mesh(
      createBeveledBoxGeometry(1.25, 0.36, 0.92, 0.06, 0.03),
      mats.foamWhite,
    );
    foam.position.set(-0.68 + i * 1.36, 0.44, 0);
    g.add(foam);
  }

  // Cylindrical fabric bolts with chrome spindles & cardboard cores
  const rollGeo = new THREE.CylinderGeometry(0.19, 0.19, 2.62, 18);
  rollGeo.rotateZ(Math.PI / 2);
  const coreGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.86, 10);
  coreGeo.rotateZ(Math.PI / 2);

  const rollConfigs: [number, number, THREE.MeshStandardMaterial][] = [
    [1.12, -0.26, mats.fabricNavy],
    [1.12, 0.26, mats.fabricTerracotta],
    [1.76, -0.26, mats.fabricCream],
    [1.76, 0.26, mats.fabricEmerald],
  ];

  rollConfigs.forEach(([y, z, mat]) => {
    const roll = new THREE.Mesh(rollGeo, mat);
    roll.position.set(0, y, z);
    g.add(roll);

    const core = new THREE.Mesh(coreGeo, mats.chrome);
    core.position.set(0, y, z);
    g.add(core);
  });

  // Barcode bin label
  const label = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.04),
    mats.barcodeMat,
  );
  label.position.set(-1.45, 1.35, 0.63);
  g.add(label);

  enableShadows(g);
  return g;
}

// 3. Upgraded CNC Panel Saw with Sliding Gantry, Red Laser Guide & Curved TubeGeometry Dust Hose
export function createCuttingMachine(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.8, 2.3);

  // Heavy industrial CNC cabinet with chamfered base
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.92, 0.14, 1.56),
    mats.steelDark,
  );
  plinth.position.set(0, 0.07, 0);
  g.add(plinth);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.78, 1.44),
    mats.machineTeal,
  );
  base.position.set(0, 0.52, 0);
  g.add(base);

  // Slotted aluminum precision table bed
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(3.15, 0.09, 1.68),
    mats.steelLight,
  );
  bed.position.set(0, 0.94, 0);
  g.add(bed);

  // Plywood sheet being precision cut
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.07, 1.0),
    mats.woodPlywood,
  );
  board.position.set(-0.28, 1.02, 0.06);
  g.add(board);

  // Red CNC laser alignment line across the wood sheet
  const laser = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.015, 0.02),
    mats.laserRed,
  );
  laser.position.set(-0.28, 1.065, 0.06);
  g.add(laser);

  // Movable CNC Gantry Bridge (animated along X!)
  const gantryGroup = new THREE.Group();
  gantryGroup.userData.isSlidingGantry = true;
  gantryGroup.position.set(0.25, 0, 0);

  const leftPillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.02, 0.22),
    mats.steelDark,
  );
  leftPillar.position.set(0, 1.44, -0.78);
  gantryGroup.add(leftPillar);

  const rightPillar = leftPillar.clone();
  rightPillar.position.set(0, 1.44, 0.78);
  gantryGroup.add(rightPillar);

  const gantryBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.22, 1.8),
    mats.safetyYellow,
  );
  gantryBar.position.set(0, 1.92, 0);
  gantryGroup.add(gantryBar);

  // Spinning circular saw blade + protective hood
  const sawBlade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24),
    mats.chrome,
  );
  sawBlade.rotation.x = Math.PI / 2;
  sawBlade.position.set(0, 1.1, 0.06);
  sawBlade.userData.isSpinner = true;
  gantryGroup.add(sawBlade);

  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.3, 0.18),
    mats.machineRed,
  );
  guard.position.set(0, 1.3, 0.06);
  gantryGroup.add(guard);

  g.add(gantryGroup);

  // Curved TubeGeometry flexible dust-extraction duct arching overhead
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.25, 1.45, 0.06),
    new THREE.Vector3(0.15, 2.35, -0.4),
    new THREE.Vector3(-0.75, 2.45, -0.85),
    new THREE.Vector3(-1.45, 1.65, -0.85),
  ]);
  const hoseGeo = new THREE.TubeGeometry(hoseCurve, 18, 0.075, 8, false);
  const hose = new THREE.Mesh(hoseGeo, mats.steelDark);
  g.add(hose);

  // Illuminated CNC control terminal
  const consoleStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.2, 0.12),
    mats.steelDark,
  );
  consoleStand.position.set(1.56, 0.6, 0.56);
  g.add(consoleStand);

  const consoleFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.36, 0.12),
    mats.steelDark,
  );
  consoleFrame.position.set(1.56, 1.26, 0.56);
  consoleFrame.rotation.x = -0.32;
  g.add(consoleFrame);

  const consoleScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.26, 0.04),
    mats.screenGlow,
  );
  consoleScreen.position.set(1.56, 1.27, 0.62);
  consoleScreen.rotation.x = -0.32;
  g.add(consoleScreen);

  // Scrap wood bin with offcuts beside saw
  const scrapBin = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.54, 0.76),
    mats.steelDark,
  );
  scrapBin.position.set(-1.76, 0.27, 0.45);
  g.add(scrapBin);

  [
    [-1.78, 0.56, 0.4, 0.4, 0.22],
    [-1.68, 0.54, 0.52, -0.6, -0.18],
  ].forEach(([sx, sy, sz, ry, rz]) => {
    const scrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.09, 0.14),
      mats.woodJati,
    );
    scrap.position.set(sx, sy, sz);
    scrap.rotation.set(0, ry, rz);
    g.add(scrap);
  });

  enableShadows(g);
  return g;
}

// 4. Cyclone Dust Collector Tower (New Advanced Builder & Dept 1 Prop)
export function createDustCollector(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.75, 1.75);

  // Steel tripod legs
  const legGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.3, 8);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(Math.cos(a) * 0.52, 0.65, Math.sin(a) * 0.52);
    g.add(leg);
  }

  // Sawdust collection drum below
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.42, 0.76, 16),
    mats.safetyYellow,
  );
  drum.position.set(0, 0.38, 0);
  g.add(drum);

  // Tapered cyclone funnel (LatheGeometry)
  const funnelPts = [
    new THREE.Vector2(0.18, 0.76),
    new THREE.Vector2(0.56, 1.48),
    new THREE.Vector2(0.56, 2.28),
    new THREE.Vector2(0.24, 2.52),
  ];
  const cyclone = new THREE.Mesh(
    new THREE.LatheGeometry(funnelPts, 18),
    mats.machineTeal,
  );
  g.add(cyclone);

  // Top exhaust filter motor + spinning turbine cap
  const exhaustCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.32, 14),
    mats.steelLight,
  );
  exhaustCap.position.set(0, 2.66, 0);
  g.add(exhaustCap);

  const fanBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.04, 0.1),
    mats.machineRed,
  );
  fanBlade.position.set(0, 2.84, 0);
  fanBlade.userData.isSpinner = true;
  g.add(fanBlade);

  enableShadows(g);
  return g;
}

// 5. Assembly & Finishing Workbench (Dept. 2) with pneumatic hose & sofa frame
export function createAssemblyBench(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.5, 2.1);

  const legGeo = new THREE.BoxGeometry(0.11, 0.86, 0.11);
  [
    [-1.36, -0.62],
    [1.36, -0.62],
    [-1.36, 0.62],
    [1.36, 0.62],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(x, 0.43, z);
    g.add(leg);
  });

  // Lower tool shelf
  const lowerShelf = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 0.06, 1.15),
    mats.steelDark,
  );
  lowerShelf.position.set(0, 0.25, 0);
  g.add(lowerShelf);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.1, 1.54),
    mats.woodPlywood,
  );
  top.position.set(0, 0.89, 0);
  g.add(top);

  // Wooden sofa skeleton frame being assembled
  const frameBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.14, 0.84),
    mats.woodJati,
  );
  frameBase.position.set(-0.2, 1.02, 0.05);
  g.add(frameBase);

  const backRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.56, 0.1),
    mats.woodJati,
  );
  backRail.position.set(-0.2, 1.34, -0.32);
  g.add(backRail);

  const leftArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.38, 0.84),
    mats.woodMahoni,
  );
  leftArm.position.set(-1.12, 1.24, 0.05);
  g.add(leftArm);

  const rightArm = leftArm.clone();
  rightArm.position.set(0.72, 1.24, 0.05);
  g.add(rightArm);

  // Coiled chrome seat springs
  const springGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.17, 10);
  for (let i = 0; i < 4; i++) {
    const spring = new THREE.Mesh(springGeo, mats.chrome);
    spring.position.set(-0.8 + i * 0.4, 1.14, 0.06);
    g.add(spring);
  }

  // Overhead tool pegboard + warm workbench task light
  const pegboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.82, 0.06),
    mats.steelDark,
  );
  pegboard.position.set(0, 1.35, -0.74);
  g.add(pegboard);

  const taskHood = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 0.24),
    mats.steelLight,
  );
  taskHood.position.set(0, 1.82, -0.58);
  g.add(taskHood);

  const taskBulb = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.04, 0.14),
    mats.lampEmissiveWarm,
  );
  taskBulb.position.set(0, 1.77, -0.58);
  g.add(taskBulb);

  // Varnish pressure pot
  const varnishCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.36, 14),
    mats.safetyYellow,
  );
  varnishCan.position.set(1.2, 1.12, 0.35);
  g.add(varnishCan);

  enableShadows(g);
  return g;
}

// 6. Enclosed Glass Finishing Spray Varnish Booth (New Advanced Hero Structure)
export function createSprayBooth(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.6, 2.2);

  // Raised exhaust grate floor
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.16, 1.8),
    mats.steelDark,
  );
  base.position.set(0, 0.08, 0);
  g.add(base);

  // Back filter wall + side columns
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 2.15, 0.18),
    mats.steelCorrugated,
  );
  backWall.position.set(0, 1.22, -0.82);
  g.add(backWall);

  // Structural corner frames
  const postGeo = new THREE.BoxGeometry(0.1, 2.2, 0.1);
  [
    [-1.48, -0.82],
    [1.48, -0.82],
    [-1.48, 0.82],
    [1.48, 0.82],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, mats.safetyYellow);
    post.position.set(px, 1.24, pz);
    g.add(post);
  });

  // Side translucent glass panels
  const sideGlassGeo = new THREE.PlaneGeometry(1.56, 2.0);
  const glassL = new THREE.Mesh(sideGlassGeo, mats.glassBooth);
  glassL.rotation.y = Math.PI / 2;
  glassL.position.set(-1.48, 1.22, 0);
  g.add(glassL);

  const glassR = glassL.clone();
  glassR.position.set(1.48, 1.22, 0);
  g.add(glassR);

  // Exhaust hood canopy + chimney stack + warm interior booth lamp
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(3.15, 0.24, 1.85),
    mats.steelLight,
  );
  roof.position.set(0, 2.4, 0);
  g.add(roof);

  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.65, 14),
    mats.steelDark,
  );
  chimney.position.set(0, 2.82, -0.35);
  g.add(chimney);

  const boothLight = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.06, 0.42),
    mats.lampEmissiveWarm,
  );
  boothLight.position.set(0, 2.26, 0);
  g.add(boothLight);

  // Rotating turntable holding a varnished wooden armchair frame
  const turntable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.72, 0.14, 20),
    mats.steelLight,
  );
  turntable.position.set(0, 0.22, 0.05);
  g.add(turntable);

  const frameBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.52, 0.66),
    mats.woodMahoni,
  );
  frameBody.position.set(0, 0.6, 0.05);
  frameBody.rotation.y = 0.25;
  g.add(frameBody);

  enableShadows(g);
  return g;
}

// 7. Upholstery, Sewing & QC Packaging Station (Dept. 3)
export function createUpholsteryStation(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.6, 2.2);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.94, 0.82, 1.46),
    mats.steelDark,
  );
  base.position.set(0, 0.41, 0);
  g.add(base);

  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.09, 1.62),
    mats.deskWood,
  );
  tableTop.position.set(0, 0.87, 0);
  g.add(tableTop);

  // Beveled sofa cushions being upholstered
  const seatCushion = new THREE.Mesh(
    createBeveledBoxGeometry(1.62, 0.3, 0.82, 0.08, 0.045),
    mats.fabricNavy,
  );
  seatCushion.position.set(-0.45, 1.07, 0.06);
  g.add(seatCushion);

  const backCushion = new THREE.Mesh(
    createBeveledBoxGeometry(1.62, 0.48, 0.26, 0.07, 0.04),
    mats.fabricNavy,
  );
  backCushion.position.set(-0.45, 1.38, -0.26);
  g.add(backCushion);

  const accentPillow = new THREE.Mesh(
    createBeveledBoxGeometry(0.36, 0.32, 0.16, 0.06, 0.03),
    mats.fabricMustard,
  );
  accentPillow.position.set(-0.92, 1.32, -0.06);
  accentPillow.rotation.set(-0.22, 0.32, 0);
  g.add(accentPillow);

  const exposedFoam = new THREE.Mesh(
    createBeveledBoxGeometry(0.46, 0.22, 0.65, 0.04, 0.025),
    mats.foamWhite,
  );
  exposedFoam.position.set(0.65, 1.03, 0.16);
  g.add(exposedFoam);

  // Industrial sewing machine head
  const sewBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.12, 0.32),
    mats.truckWhite,
  );
  sewBase.position.set(1.12, 0.98, -0.36);
  g.add(sewBase);

  const sewArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.36, 0.16),
    mats.truckWhite,
  );
  sewArm.position.set(1.32, 1.18, -0.36);
  g.add(sewArm);

  const sewTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.13, 0.15),
    mats.machineRed,
  );
  sewTop.position.set(1.12, 1.36, -0.36);
  g.add(sewTop);

  // Overhead QC inspection light bar arch
  const archL = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.3, 0.06),
    mats.chrome,
  );
  archL.position.set(-1.35, 1.54, -0.7);
  g.add(archL);
  const archR = archL.clone();
  archR.position.set(1.35, 1.54, -0.7);
  g.add(archR);

  const qcBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.76, 0.09, 0.16),
    mats.steelDark,
  );
  qcBar.position.set(0, 2.2, -0.7);
  g.add(qcBar);

  const qcLamp = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.04, 0.1),
    mats.lampEmissiveWarm,
  );
  qcLamp.position.set(0, 2.14, -0.7);
  g.add(qcLamp);

  // Shrink wrap film dispenser stand
  const wrapStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.15, 8),
    mats.chrome,
  );
  wrapStand.position.set(-1.7, 0.58, 0.45);
  g.add(wrapStand);

  const wrapRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.74, 14),
    mats.plasticWrap,
  );
  wrapRoll.position.set(-1.7, 0.66, 0.45);
  g.add(wrapRoll);

  enableShadows(g);
  return g;
}

// 8. Motorized Roller Conveyor Belt (New Builder & Dept 3 -> FG Prop)
export function createConveyorBelt(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.6, 1.45);

  const legGeo = new THREE.BoxGeometry(0.09, 0.72, 0.09);
  [
    [-1.45, -0.48],
    [1.45, -0.48],
    [-1.45, 0.48],
    [1.45, 0.48],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(x, 0.36, z);
    g.add(leg);
  });

  // Side conveyor rails
  const railGeo = new THREE.BoxGeometry(3.3, 0.18, 0.08);
  [-0.5, 0.5].forEach((rz) => {
    const rail = new THREE.Mesh(railGeo, mats.safetyYellow);
    rail.position.set(0, 0.74, rz);
    g.add(rail);
  });

  // Chrome steel rollers along length
  const rollerGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.92, 10);
  rollerGeo.rotateX(Math.PI / 2);
  for (let i = -7; i <= 7; i++) {
    const roller = new THREE.Mesh(rollerGeo, mats.chrome);
    roller.position.set(i * 0.21, 0.76, 0);
    g.add(roller);
  }

  // Packaged carton traveling on conveyor
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.54, 0.76),
    mats.cardboard,
  );
  box.position.set(0.15, 1.09, 0);
  g.add(box);

  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.18, 0.02),
    mats.barcodeMat,
  );
  tag.position.set(0.15, 1.12, 0.39);
  g.add(tag);

  enableShadows(g);
  return g;
}

// 9. WIP Wooden Sofa Frame Pallet (Gudang WIP) with mortise slats & barcode batch plate
export function createWipPallet(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.25, 1.65);

  // Authentic EUR pallet blocks + top slats
  const blockGeo = new THREE.BoxGeometry(0.24, 0.11, 0.24);
  for (const bx of [-0.78, 0, 0.78]) {
    for (const bz of [-0.46, 0.46]) {
      const b = new THREE.Mesh(blockGeo, mats.woodPallet);
      b.position.set(bx, 0.055, bz);
      g.add(b);
    }
  }
  const palletTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.06, 1.24),
    mats.woodPallet,
  );
  palletTop.position.set(0, 0.14, 0);
  g.add(palletTop);

  // Semi-finished wooden sofa skeleton
  const seatFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.15, 0.8),
    mats.woodPlywood,
  );
  seatFrame.position.set(0, 0.34, 0.06);
  g.add(seatFrame);

  const slatGeo = new THREE.BoxGeometry(0.09, 0.64, 0.08);
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(slatGeo, mats.woodJati);
    slat.position.set(i * 0.36, 0.72, -0.28);
    g.add(slat);
  }

  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.11, 0.1),
    mats.woodJati,
  );
  topRail.position.set(0, 1.04, -0.28);
  g.add(topRail);

  const armGeo = new THREE.BoxGeometry(0.12, 0.44, 0.8);
  const armL = new THREE.Mesh(armGeo, mats.woodJati);
  armL.position.set(-0.77, 0.6, 0.06);
  g.add(armL);

  const armR = armL.clone();
  armR.position.set(0.77, 0.6, 0.06);
  g.add(armR);

  // High-visibility yellow batch tag + barcode plate
  const batchTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.25, 0.04),
    mats.barcodeMat,
  );
  batchTag.position.set(0.54, 0.35, 0.5);
  g.add(batchTag);

  enableShadows(g);
  return g;
}

// 10. Ultra-Detailed Finished Packaged Sofa (Beveled Cushions, Turned Legs, Throw Pillows, Film Wrap & Corner Protectors)
export function createFinishedSofaPallet(
  mats: FactoryMaterials,
  variant: '3seater' | 'lshape' | 'armchair' = '3seater',
  fabricMat?: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const upholstery =
    fabricMat ||
    (variant === 'lshape'
      ? mats.fabricEmerald
      : variant === 'armchair'
        ? mats.fabricTerracotta
        : mats.fabricNavy);

  const width = variant === 'armchair' ? 1.28 : 2.3;
  const depth = variant === 'lshape' ? 1.68 : 1.18;
  addContactShadow(g, mats, width + 0.55, depth + 0.55);

  // Pallet
  const pallet = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, 0.14, depth + 0.16),
    mats.woodPallet,
  );
  pallet.position.set(0, 0.07, 0);
  g.add(pallet);

  // Lathe-turned tapered wooden legs
  const legGeo = createTurnedLegGeometry(0.18);
  const legX = width * 0.42;
  const legZ = 0.36;
  [
    [-legX, -legZ],
    [legX, -legZ],
    [-legX, legZ],
    [legX, legZ],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.woodMahoni);
    leg.position.set(x, 0.14, z);
    g.add(leg);
  });

  // Main sofa seat deck
  const baseSeat = new THREE.Mesh(
    createBeveledBoxGeometry(width, 0.24, 0.88, 0.06, 0.03),
    upholstery,
  );
  baseSeat.position.set(0, 0.44, 0);
  g.add(baseSeat);

  // Segmented plush beveled seat cushions
  const cushionCount = variant === 'armchair' ? 1 : 3;
  const cWidth = (width - 0.36) / cushionCount - 0.03;
  const seatCushionGeo = createBeveledBoxGeometry(cWidth, 0.18, 0.74, 0.07, 0.04);
  const backCushionGeo = createBeveledBoxGeometry(cWidth, 0.46, 0.22, 0.07, 0.04);

  for (let i = 0; i < cushionCount; i++) {
    const cx =
      -((cushionCount - 1) * (cWidth + 0.03)) / 2 + i * (cWidth + 0.03);
    const cushion = new THREE.Mesh(seatCushionGeo, upholstery);
    cushion.position.set(cx, 0.64, 0.06);
    g.add(cushion);

    const backCush = new THREE.Mesh(backCushionGeo, upholstery);
    backCush.position.set(cx, 0.92, -0.26);
    backCush.rotation.x = -0.1;
    g.add(backCush);
  }

  // Accent throw pillow
  const pillowMat =
    upholstery === mats.fabricNavy ? mats.fabricMustard : mats.fabricCream;
  const pillow = new THREE.Mesh(
    createBeveledBoxGeometry(0.32, 0.3, 0.14, 0.06, 0.03),
    pillowMat,
  );
  pillow.position.set(-width / 2 + 0.38, 0.86, -0.04);
  pillow.rotation.set(-0.22, 0.35, 0.08);
  g.add(pillow);

  // Chaise extension for L-Shape
  if (variant === 'lshape') {
    const chaise = new THREE.Mesh(
      createBeveledBoxGeometry(0.78, 0.4, 0.7, 0.06, 0.035),
      upholstery,
    );
    chaise.position.set(width / 2 - 0.39, 0.52, 0.65);
    g.add(chaise);
  }

  // Back frame & rounded armrests
  const backrest = new THREE.Mesh(
    createBeveledBoxGeometry(width, 0.66, 0.16, 0.05, 0.025),
    upholstery,
  );
  backrest.position.set(0, 0.86, -0.38);
  g.add(backrest);

  const armGeo = createBeveledBoxGeometry(0.19, 0.46, 0.88, 0.06, 0.035);
  const armL = new THREE.Mesh(armGeo, upholstery);
  armL.position.set(-width / 2 + 0.095, 0.69, 0);
  g.add(armL);

  const armR = armL.clone();
  armR.position.set(width / 2 - 0.095, 0.69, 0);
  g.add(armR);

  // Protective clear plastic film + kraft cardboard corner protectors + barcode shipping label
  const wrap = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 1.12, depth + 0.04),
    mats.plasticWrap,
  );
  wrap.position.set(0, 0.7, variant === 'lshape' ? 0.16 : 0);
  g.add(wrap);

  const cornerGeo = new THREE.BoxGeometry(0.14, 0.92, 0.14);
  [
    [-width / 2 - 0.02, -0.44],
    [width / 2 + 0.02, -0.44],
    [-width / 2 - 0.02, 0.44],
    [width / 2 + 0.02, 0.44],
  ].forEach(([cx, cz]) => {
    const corner = new THREE.Mesh(cornerGeo, mats.cardboard);
    corner.position.set(cx, 0.66, cz);
    g.add(corner);
  });

  const shipTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.22, 0.03),
    mats.barcodeMat,
  );
  shipTag.position.set(0, 0.5, 0.47);
  g.add(shipTag);

  enableShadows(g);
  return g;
}

// 11. Admin Desk with Dual Monitor, Brass Banker Lamp & Audit Folders
export function createAdminDesk(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.2, 1.55);

  const legGeo = new THREE.BoxGeometry(0.07, 0.74, 0.07);
  [
    [-0.74, -0.38],
    [0.74, -0.38],
    [-0.74, 0.38],
    [0.74, 0.38],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(x, 0.37, z);
    g.add(leg);
  });

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 0.07, 0.92),
    mats.deskWood,
  );
  top.position.set(0, 0.77, 0);
  g.add(top);

  // Pedestal filing cabinet
  const drawer = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.56, 0.72),
    mats.steelLight,
  );
  drawer.position.set(0.48, 0.45, 0);
  g.add(drawer);

  // Computer monitor
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.18, 0.1),
    mats.steelDark,
  );
  stand.position.set(-0.2, 0.89, -0.2);
  g.add(stand);

  const monitorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.05),
    mats.steelDark,
  );
  monitorFrame.position.set(-0.2, 1.14, -0.2);
  g.add(monitorFrame);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.34, 0.06),
    mats.screenGlow,
  );
  screen.position.set(-0.2, 1.14, -0.19);
  g.add(screen);

  // Brass desk lamp (Lathe base + warm glowing shade)
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.04, 10),
    mats.brass,
  );
  lampBase.position.set(-0.68, 0.82, -0.22);
  g.add(lampBase);

  const lampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8),
    mats.brass,
  );
  lampStem.position.set(-0.68, 1.0, -0.22);
  g.add(lampStem);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.14, 12),
    mats.lampEmissiveWarm,
  );
  lampShade.position.set(-0.64, 1.18, -0.18);
  g.add(lampShade);

  // Stacked audit binders
  const binder1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.08, 0.44),
    mats.folderBlue,
  );
  binder1.position.set(0.46, 0.84, 0.1);
  g.add(binder1);

  const binder2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.07, 0.4),
    mats.folderAmber,
  );
  binder2.position.set(0.45, 0.92, 0.08);
  binder2.rotation.y = 0.24;
  g.add(binder2);

  // Ergonomic office chair
  const chairSeat = new THREE.Mesh(
    createBeveledBoxGeometry(0.48, 0.09, 0.48, 0.06, 0.02),
    mats.steelDark,
  );
  chairSeat.position.set(-0.2, 0.48, 0.64);
  g.add(chairSeat);

  const chairBack = new THREE.Mesh(
    createBeveledBoxGeometry(0.46, 0.48, 0.08, 0.06, 0.02),
    mats.steelDark,
  );
  chairBack.position.set(-0.2, 0.76, 0.84);
  g.add(chairBack);

  const chairPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8),
    mats.chrome,
  );
  chairPost.position.set(-0.2, 0.22, 0.64);
  g.add(chairPost);

  enableShadows(g);
  return g;
}

// 12. Upgraded Industrial Forklift with Headlights, Amber Beacon, Steering Wheel & Cargo
export function createForklift(
  mats: FactoryMaterials,
  cargo: 'timber' | 'wip' | 'sofa' | 'none' = 'timber',
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.6, 1.55);

  // Chassis + curved counterweight
  const body = new THREE.Mesh(
    createBeveledBoxGeometry(1.38, 0.56, 0.98, 0.08, 0.03),
    mats.safetyYellow,
  );
  body.position.set(-0.14, 0.48, 0);
  g.add(body);

  const counterweight = new THREE.Mesh(
    createBeveledBoxGeometry(0.46, 0.66, 0.98, 0.1, 0.04),
    mats.steelDark,
  );
  counterweight.position.set(-0.86, 0.53, 0);
  g.add(counterweight);

  // 4 chunky industrial wheels
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.21, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.23, 10);
  hubGeo.rotateX(Math.PI / 2);

  [
    [0.36, -0.49],
    [0.36, 0.49],
    [-0.66, -0.49],
    [-0.66, 0.49],
  ].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
    wheel.position.set(wx, 0.24, wz);
    g.add(wheel);

    const hub = new THREE.Mesh(hubGeo, mats.safetyYellow);
    hub.position.set(wx, 0.24, wz);
    g.add(hub);
  });

  // Overhead ROPS safety cage
  const pillarGeo = new THREE.BoxGeometry(0.06, 1.0, 0.06);
  [
    [0.3, -0.4],
    [0.3, 0.4],
    [-0.62, -0.4],
    [-0.62, 0.4],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(pillarGeo, mats.steelDark);
    p.position.set(px, 1.24, pz);
    g.add(p);
  });

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.06, 0.9),
    mats.steelDark,
  );
  roof.position.set(-0.16, 1.75, 0);
  g.add(roof);

  // Illuminated amber roof safety beacon
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.16, 12),
    mats.beaconEmissive,
  );
  beacon.position.set(-0.46, 1.86, 0);
  g.add(beacon);

  // Forward LED headlights
  const hlGeo = new THREE.BoxGeometry(0.08, 0.12, 0.14);
  [-0.36, 0.36].forEach((hz) => {
    const hl = new THREE.Mesh(hlGeo, mats.headlightEmissive);
    hl.position.set(0.32, 1.48, hz);
    g.add(hl);
  });

  // Steering wheel
  const wheelRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.025, 8, 14),
    mats.steelDark,
  );
  wheelRing.position.set(0.15, 1.08, 0);
  wheelRing.rotation.y = Math.PI / 2;
  wheelRing.rotation.x = 0.4;
  g.add(wheelRing);

  // Driver figure with hi-vis vest & white hard hat
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.44, 0.38),
    mats.hiVisOrange,
  );
  torso.position.set(-0.2, 1.05, 0);
  g.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    mats.skinTone,
  );
  head.position.set(-0.17, 1.4, 0);
  g.add(head);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.helmetWhite,
  );
  helmet.position.set(-0.17, 1.44, 0);
  g.add(helmet);

  // Hydraulic mast rails
  const mastGeo = new THREE.BoxGeometry(0.09, 1.9, 0.09);
  const mastL = new THREE.Mesh(mastGeo, mats.steelDark);
  mastL.position.set(0.62, 1.04, -0.32);
  g.add(mastL);

  const mastR = mastL.clone();
  mastR.position.set(0.62, 1.04, 0.32);
  g.add(mastR);

  const hydraulicPiston = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 1.65, 8),
    mats.chrome,
  );
  hydraulicPiston.position.set(0.58, 0.96, 0);
  g.add(hydraulicPiston);

  // Forks + optional palletized cargo
  const forkGroup = new THREE.Group();
  const forkGeo = new THREE.BoxGeometry(0.98, 0.05, 0.1);
  const forkL = new THREE.Mesh(forkGeo, mats.steelLight);
  forkL.position.set(1.1, 0.22, -0.24);
  forkGroup.add(forkL);

  const forkR = forkL.clone();
  forkR.position.set(1.1, 0.22, 0.24);
  forkGroup.add(forkR);

  if (cargo !== 'none') {
    const loadPallet = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.1, 0.96),
      mats.woodPallet,
    );
    loadPallet.position.set(1.14, 0.3, 0);
    forkGroup.add(loadPallet);

    if (cargo === 'timber') {
      const timberLoad = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.44, 0.86),
        mats.woodJati,
      );
      timberLoad.position.set(1.14, 0.56, 0);
      forkGroup.add(timberLoad);
    } else if (cargo === 'wip') {
      const wipLoad = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.54, 0.8),
        mats.woodPlywood,
      );
      wipLoad.position.set(1.14, 0.62, 0);
      forkGroup.add(wipLoad);
    } else if (cargo === 'sofa') {
      const sofaLoad = new THREE.Mesh(
        createBeveledBoxGeometry(0.82, 0.58, 0.84, 0.06, 0.03),
        mats.fabricNavy,
      );
      sofaLoad.position.set(1.14, 0.64, 0);
      forkGroup.add(sofaLoad);
      const wrap = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.64, 0.9),
        mats.plasticWrap,
      );
      wrap.position.set(1.14, 0.66, 0);
      forkGroup.add(wrap);
    }
  }
  g.add(forkGroup);

  enableShadows(g);
  return g;
}

// 13. Upgraded Cargo Delivery Truck (Receiving & Shipping Cut-Off Docks)
export function createDeliveryTruck(
  mats: FactoryMaterials,
  mode: 'receiving' | 'shipping',
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 6.5, 3.1);

  const cargoBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 2.25, 2.15),
    mats.truckWhite,
  );
  cargoBox.position.set(-0.6, 1.72, 0);
  g.add(cargoBox);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(3.92, 0.3, 2.18),
    mode === 'receiving' ? mats.safetyYellow : mats.truckBlue,
  );
  stripe.position.set(-0.6, 1.46, 0);
  g.add(stripe);

  // Corrugated steel roof ribs on truck container
  for (let rx = -2.2; rx <= 1.0; rx += 0.55) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.06, 2.12),
      mats.steelLight,
    );
    rib.position.set(rx, 2.86, 0);
    g.add(rib);
  }

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(5.35, 0.36, 1.88),
    mats.steelDark,
  );
  chassis.position.set(0.08, 0.56, 0);
  g.add(chassis);

  // Aerodynamic cab + roof wind deflector
  const cab = new THREE.Mesh(
    createBeveledBoxGeometry(1.52, 1.72, 2.02, 0.1, 0.04),
    mode === 'receiving' ? mats.machineTeal : mats.truckBlue,
  );
  cab.position.set(2.2, 1.5, 0);
  g.add(cab);

  const deflector = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.42, 1.84),
    mats.truckWhite,
  );
  deflector.position.set(1.96, 2.52, 0);
  deflector.rotation.z = -0.35;
  g.add(deflector);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.72, 1.74),
    mats.glassDark,
  );
  windshield.position.set(2.94, 1.8, 0);
  g.add(windshield);

  // Glowing truck headlights
  const lightGeo = new THREE.BoxGeometry(0.08, 0.22, 0.32);
  [-0.7, 0.7].forEach((lz) => {
    const hl = new THREE.Mesh(lightGeo, mats.headlightEmissive);
    hl.position.set(2.96, 0.94, lz);
    g.add(hl);
  });

  // 6 heavy truck tires with chrome hubs
  const tireGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.3, 18);
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.32, 12);
  rimGeo.rotateX(Math.PI / 2);

  [
    [2.15, -0.94],
    [2.15, 0.94],
    [-1.4, -0.94],
    [-1.4, 0.94],
    [-2.15, -0.94],
    [-2.15, 0.94],
  ].forEach(([tx, tz]) => {
    const tire = new THREE.Mesh(tireGeo, mats.tireRubber);
    tire.position.set(tx, 0.43, tz);
    g.add(tire);

    const rim = new THREE.Mesh(rimGeo, mats.chrome);
    rim.position.set(tx, 0.43, tz);
    g.add(rim);
  });

  // Rear hydraulic tailgate + Cut-Off cargo crate
  const tailgate = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 2.02),
    mats.steelLight,
  );
  tailgate.position.set(-2.98, 0.62, 0);
  g.add(tailgate);

  const tailCrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.78, 1.44),
    mode === 'receiving' ? mats.woodPlywood : mats.cardboard,
  );
  tailCrate.position.set(-2.88, 1.05, 0);
  g.add(tailCrate);

  enableShadows(g);
  return g;
}

// 14. Articulated Factory Worker Figure
export function createWorkerFigure(
  mats: FactoryMaterials,
  vestMat?: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 0.8, 0.8);

  const legGeo = new THREE.BoxGeometry(0.14, 0.66, 0.16);
  const legL = new THREE.Mesh(legGeo, mats.steelDark);
  legL.position.set(-0.1, 0.33, 0);
  g.add(legL);

  const legR = legL.clone();
  legR.position.set(0.1, 0.33, 0);
  g.add(legR);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.24),
    vestMat || mats.hiVisOrange,
  );
  torso.position.set(0, 0.94, 0);
  g.add(torso);

  // Reflective hi-vis belt stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.07, 0.26),
    mats.chrome,
  );
  stripe.position.set(0, 0.88, 0);
  g.add(stripe);

  // Arms holding clipboard/tool
  const armGeo = new THREE.BoxGeometry(0.11, 0.44, 0.12);
  const armL = new THREE.Mesh(armGeo, mats.steelLight);
  armL.position.set(-0.27, 0.95, 0.08);
  armL.rotation.x = -0.5;
  g.add(armL);

  const armR = armL.clone();
  armR.position.set(0.27, 0.95, 0.08);
  g.add(armR);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 10),
    mats.skinTone,
  );
  head.position.set(0, 1.39, 0);
  g.add(head);

  const hat = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.helmetWhite,
  );
  hat.position.set(0, 1.43, 0);
  g.add(hat);

  enableShadows(g);
  return g;
}

// 15. Industrial Street / Yard Lamp Post (Lathe pole + LED head)
export function createStreetLamp(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.1, 1.1);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.35, 10),
    mats.steelDark,
  );
  base.position.set(0, 0.175, 0);
  g.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 3.8, 10),
    mats.steelDark,
  );
  pole.position.set(0, 2.05, 0);
  g.add(pole);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.08, 0.08),
    mats.steelDark,
  );
  arm.position.set(0.38, 3.92, 0);
  g.add(arm);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.12, 0.28),
    mats.steelLight,
  );
  head.position.set(0.68, 3.88, 0);
  g.add(head);

  const bulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.04, 0.2),
    mats.lampEmissiveWarm,
  );
  bulb.position.set(0.68, 3.8, 0);
  g.add(bulb);

  enableShadows(g);
  return g;
}

// 16. Safety Barrier
export function createSafetyBarrier(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.9, 0.55);

  const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.96, 10);
  const footGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.07, 10);
  [-0.75, 0.75].forEach((px) => {
    const foot = new THREE.Mesh(footGeo, mats.steelDark);
    foot.position.set(px, 0.035, 0);
    g.add(foot);

    const post = new THREE.Mesh(postGeo, mats.safetyYellow);
    post.position.set(px, 0.48, 0);
    g.add(post);
  });

  const railTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.08, 0.06),
    mats.safetyYellow,
  );
  railTop.position.set(0, 0.84, 0);
  g.add(railTop);

  const railMid = railTop.clone();
  railMid.position.set(0, 0.48, 0);
  g.add(railMid);

  enableShadows(g);
  return g;
}

// 17. Shipping Crate with diagonal battens & barcode label
export function createShippingCrate(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 1.55, 1.55);

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.06, 1.2),
    mats.woodPlywood,
  );
  core.position.set(0, 0.55, 0);
  g.add(core);

  const battenH = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.1, 1.28),
    mats.woodJati,
  );
  battenH.position.set(0, 0.08, 0);
  g.add(battenH);

  const battenTop = battenH.clone();
  battenTop.position.set(0, 1.04, 0);
  g.add(battenTop);

  const label = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.24, 0.03),
    mats.barcodeMat,
  );
  label.position.set(0, 0.62, 0.62);
  g.add(label);

  enableShadows(g);
  return g;
}

// 18. Security Guard Post (Pos Satpam Campus Perimeter)
export function createGuardPost(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.0, 2.6);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.05, 2.0),
    mats.steelCorrugated,
  );
  base.position.set(0, 0.525, 0);
  g.add(base);

  const glassBand = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.85, 1.9),
    mats.glassBooth,
  );
  glassBand.position.set(0, 1.46, 0);
  g.add(glassBand);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.18, 2.45),
    mats.steelDark,
  );
  roof.position.set(0, 1.98, 0);
  g.add(roof);

  // Boom gate bar
  const gateBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.95, 0.42),
    mats.safetyYellow,
  );
  gateBox.position.set(1.65, 0.475, 0.65);
  g.add(gateBox);

  const boomArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 3.4),
    mats.machineRed,
  );
  boomArm.position.set(1.65, 0.82, 2.35);
  g.add(boomArm);

  enableShadows(g);
  return g;
}

// 19. Architectural Campus Tree
export function createPottedTree(mats: FactoryMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.0, 2.0);

  const planter = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.36, 1.16),
    mats.steelLight,
  );
  planter.position.set(0, 0.18, 0);
  g.add(planter);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.15, 1.2, 8),
    mats.woodMahoni,
  );
  trunk.position.set(0, 0.92, 0);
  g.add(trunk);

  const crown1 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.78, 0),
    mats.foliageDark,
  );
  crown1.position.set(0, 1.85, 0);
  g.add(crown1);

  const crown2 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.58, 0),
    mats.foliageLight,
  );
  crown2.position.set(0.38, 2.32, 0.24);
  g.add(crown2);

  const crown3 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.48, 0),
    mats.foliageLight,
  );
  crown3.position.set(-0.34, 2.15, -0.22);
  g.add(crown3);

  enableShadows(g);
  return g;
}

// Unified builder asset factory (16 modular assets)
export function createBuilderAssetMesh(
  type: BuilderAssetType,
  mats: FactoryMaterials,
): THREE.Group {
  switch (type) {
    case 'timber_rack':
      return createTimberRack(mats);
    case 'fabric_rack':
      return createFabricRack(mats);
    case 'cutting_machine':
      return createCuttingMachine(mats);
    case 'dust_collector':
      return createDustCollector(mats);
    case 'assembly_bench':
      return createAssemblyBench(mats);
    case 'spray_booth':
      return createSprayBooth(mats);
    case 'upholstery_station':
      return createUpholsteryStation(mats);
    case 'conveyor_belt':
      return createConveyorBelt(mats);
    case 'wip_pallet':
      return createWipPallet(mats);
    case 'finished_sofa_pallet':
      return createFinishedSofaPallet(mats, '3seater');
    case 'admin_desk':
      return createAdminDesk(mats);
    case 'forklift_static':
      return createForklift(mats, 'timber');
    case 'safety_barrier':
      return createSafetyBarrier(mats);
    case 'shipping_crate':
      return createShippingCrate(mats);
    case 'street_lamp':
      return createStreetLamp(mats);
    case 'potted_tree':
      return createPottedTree(mats);
  }
}
