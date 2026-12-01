import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AUDIT_CHECKPOINTS, BUILDER_CATALOG, CAMERA_PRESETS } from '../data/auditData';
import {
  AppMode,
  AuditCheckpoint,
  BuilderAssetType,
  BuilderTool,
  CutawayMode,
  HoveredObjectInfo,
  LightingPreset,
  PlacedBuilderItem,
  ZoneId,
} from '../types/factory';
import {
  createAdminDesk,
  createAssemblyBench,
  createBuilderAssetMesh,
  createConveyorBelt,
  createCuttingMachine,
  createDeliveryTruck,
  createDustCollector,
  createFabricRack,
  createFactoryMaterials,
  createFinishedSofaPallet,
  createForklift,
  createGuardPost,
  createPottedTree,
  createSafetyBarrier,
  createSprayBooth,
  createStreetLamp,
  createTimberRack,
  createUpholsteryStation,
  createWipPallet,
  createWorkerFigure,
  FactoryMaterials,
} from './models';
import {
  createCheckpointBadgeTexture,
  createIlluminatedSignTexture,
  createProceduralTextures,
  createZonePlaqueTexture,
  TextureBundle,
} from './textures';

export interface FactorySceneCallbacks {
  onSelectCheckpoint: (checkpoint: AuditCheckpoint) => void;
  onPlaceBuilderItem: (item: Omit<PlacedBuilderItem, 'id'>) => void;
  onEraseBuilderItem: (id: string) => void;
  onHoverChange: (info: HoveredObjectInfo | null) => void;
}

interface AnimatedForklift {
  mesh: THREE.Group;
  waypoints: THREE.Vector3[];
  segmentIndex: number;
  segmentT: number;
  speed: number;
}

interface CheckpointVisual {
  checkpoint: AuditCheckpoint;
  group: THREE.Group;
  sprite: THREE.Sprite;
  ring: THREE.Mesh;
  hitbox: THREE.Mesh;
  baseY: number;
  completed: boolean;
}

interface PopAnimation {
  mesh: THREE.Object3D;
  progress: number;
}

interface FlowPulse {
  mesh: THREE.Mesh;
  t: number;
}

const CELL_SIZE = 2;
const GRID_HALF_X = 18;
const GRID_HALF_Z = 10;

// Module-scope scratch math objects (Zero GC inside animation loop)
const _vA = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _rayHit = new THREE.Vector3();
const _mouseNDC = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _targetSkyColor = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetSunPos = new THREE.Vector3();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FactoryScene {
  private container: HTMLElement;
  private callbacks: FactorySceneCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private controls: OrbitControls;
  private textures: TextureBundle;
  private materials: FactoryMaterials;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private extraTextures: THREE.Texture[] = [];

  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Lighting rig references for real-time Day / Sunset / Night transitions
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private nightBayLights: THREE.PointLight[] = [];
  private lightingPreset: LightingPreset = 'day';

  // Architectural Cutaway & Flow Overlay groups
  private roofTrussGroup = new THREE.Group();
  private bridgeCrane!: THREE.Group;
  private partitionWalls: THREE.MeshStandardMaterial[] = [];
  private cutawayMode: CutawayMode = 'truss';
  private roofTargetY = 0;
  private flowOverlayGroup = new THREE.Group();
  private flowCurve!: THREE.CatmullRomCurve3;
  private flowPulses: FlowPulse[] = [];
  private showFlowOverlay = true;

  // Dynamic animations & particles
  private spinners: THREE.Object3D[] = [];
  private slidingGantries: { obj: THREE.Object3D; baseX: number; phase: number }[] = [];
  private workers: { mesh: THREE.Group; phase: number; baseY: number }[] = [];
  private forklifts: AnimatedForklift[] = [];
  private sawdustPoints!: THREE.Points;
  private sawdustPositions!: Float32Array;
  private sawdustVelocities!: Float32Array;
  private sawdustOrigins: [number, number, number][] = [
    [-10.4, 1.12, -3.45],
    [-10.4, 1.12, 1.45],
  ];

  // Audit Checkpoints
  private checkpoints = new Map<string, CheckpointVisual>();
  private checkpointHitboxes: THREE.Mesh[] = [];

  // Isometric Builder
  private mode: AppMode = 'audit';
  private builderTool: BuilderTool = 'place';
  private selectedAssetType: BuilderAssetType = 'timber_rack';
  private builderRotationY = 0;
  private gridOverlay: THREE.GridHelper;
  private ghostContainer = new THREE.Group();
  private ghostMesh: THREE.Group | null = null;
  private ghostFootprintFrame!: THREE.LineSegments;
  private ghostValidMat: THREE.MeshStandardMaterial;
  private ghostInvalidMat: THREE.MeshStandardMaterial;
  private ghostFootprintValidMat: THREE.LineBasicMaterial;
  private ghostFootprintInvalidMat: THREE.LineBasicMaterial;
  private eraseHighlightMat: THREE.MeshStandardMaterial;
  private ghostGridPos: { x: number; z: number } | null = null;
  private ghostCanPlace = true;
  private occupiedCells = new Set<string>();
  private placedMeshes = new Map<string, THREE.Group>();
  private placedHitboxes: THREE.Mesh[] = [];
  private hoveredEraseId: string | null = null;
  private popAnimations: PopAnimation[] = [];

  // Camera choreography
  private isTitleScreen = true;
  private simSpeed = 1;
  private frustumSize = 27;
  private targetAzimuth = Math.PI / 4;
  private cameraAzimuthActive = false;
  private cameraTransition: {
    target: THREE.Vector3;
    zoom: number;
    active: boolean;
  } = {
    target: new THREE.Vector3(0, 0, 0),
    zoom: 1.0,
    active: false,
  };

  private pointerDownPos = { x: 0, y: 0 };
  private lastRaycastMs = 0;

  constructor(container: HTMLElement, callbacks: FactorySceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    // 1. Renderer setup with ACESFilmic & software-GL guard
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    // 2. Scene & Studio RoomEnvironment
    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xdbe6f1);
    this.scene.background = skyColor;
    this.scene.fog = new THREE.FogExp2(0xdbe6f1, 0.0044);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3. Orthographic Isometric Camera
    const aspect = width / height;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      -120,
      280,
    );
    this.camera.position.set(36, 31, 36);
    this.camera.lookAt(0, 0, 0);
    this.camera.zoom = 0.96;
    this.camera.updateProjectionMatrix();

    // 4. OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.minPolarAngle = 0.34;
    this.controls.maxPolarAngle = Math.PI / 2.25;
    this.controls.minZoom = 0.58;
    this.controls.maxZoom = 3.5;
    this.controls.target.set(0, 0, 0);
    this.controls.addEventListener('start', () => {
      this.cameraTransition.active = false;
      this.cameraAzimuthActive = false;
    });

    // 5. Three-point studio lighting + Night-shift factory bay lights
    this.setupLighting();

    // 6. Procedural Textures & Materials
    this.textures = createProceduralTextures(this.renderer);
    this.materials = createFactoryMaterials(this.textures);

    this.ghostValidMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.52,
      roughness: 0.4,
      depthWrite: false,
    });
    this.ghostInvalidMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.56,
      roughness: 0.4,
      depthWrite: false,
    });
    this.ghostFootprintValidMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.95,
    });
    this.ghostFootprintInvalidMat = new THREE.LineBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.95,
    });
    this.eraseHighlightMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.72,
      roughness: 0.35,
    });

    // 7. Build Detailed Campus, Architecture, Roof Trusses, Factory Contents & Flow Pipeline
    this.buildCampusEnvironment();
    this.buildFactoryArchitecture();
    this.buildRoofTrussesAndCrane();
    this.populatePtAbcFactory();
    this.setupAnimatedForklifts();
    this.buildMaterialFlowOverlay();
    this.buildSawdustParticles();
    this.buildAuditCheckpoints();

    // 8. Isometric Builder Grid & Ghost Container
    this.gridOverlay = new THREE.GridHelper(
      GRID_HALF_X * 2 * CELL_SIZE,
      GRID_HALF_X * 2,
      0x2563eb,
      0x64748b,
    );
    this.gridOverlay.position.set(0, 0.048, 0);
    const gridMats = Array.isArray(this.gridOverlay.material)
      ? this.gridOverlay.material
      : [this.gridOverlay.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
      m.depthWrite = false;
    });
    this.gridOverlay.visible = false;
    this.scene.add(this.gridOverlay);

    this.ghostContainer.visible = false;
    this.scene.add(this.ghostContainer);
    this.rebuildGhostMesh();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.clock.start();
    this.tick();
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x8b7e6d, 0.88);
    this.hemiLight.position.set(0, 42, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff5e4, 1.75);
    this.keyLight.position.set(28, 42, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 125;
    const d = 40;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = 28;
    this.keyLight.shadow.camera.bottom = -28;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xbcd8ff, 0.55);
    this.rimLight.position.set(-28, 22, -28);
    this.scene.add(this.rimLight);

    // 4 Interior Industrial High-Bay PointLights (active during Sunset & Night Shift!)
    const bayXs = [-19, -6, 6, 20];
    bayXs.forEach((bx) => {
      const pl = new THREE.PointLight(0xffdca8, 0, 22, 1.4);
      pl.position.set(bx, 5.2, -1.5);
      this.scene.add(pl);
      this.nightBayLights.push(pl);
    });
  }

  private buildCampusEnvironment() {
    // Extended landscaped industrial park terrain
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x94a698,
      roughness: 0.94,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 220), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.18;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Wide asphalt logistics yard & truck driveways
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltYard,
      roughness: 0.9,
      metalness: 0.02,
    });
    const asphalt = new THREE.Mesh(new THREE.BoxGeometry(86, 0.14, 40), asphaltMat);
    asphalt.position.set(0, -0.1, 0);
    asphalt.receiveShadow = true;
    this.scene.add(asphalt);

    // Painted asphalt logistics road markings & zebra pedestrian crossings
    const roadPaintMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    // Dashed road divider along front logistics lane (z = 14)
    for (let rx = -38; rx <= 38; rx += 5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.22), roadPaintMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(rx, -0.02, 14.2);
      this.scene.add(dash);
    }
    // Pedestrian zebra crosswalks leading into factory front
    for (let s = -2; s <= 2; s++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.2), roadPaintMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(-14.5 + s * 0.85, -0.02, 11.4);
      this.scene.add(stripe);

      const stripe2 = stripe.clone();
      stripe2.position.set(16.5 + s * 0.85, -0.02, 11.4);
      this.scene.add(stripe2);
    }

    // Perimeter concrete curbs
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.8,
      metalness: 0.04,
    });
    const curbN = new THREE.Mesh(new THREE.BoxGeometry(86.8, 0.24, 0.52), curbMat);
    curbN.position.set(0, -0.03, -20.1);
    this.scene.add(curbN);
    const curbS = curbN.clone();
    curbS.position.set(0, -0.03, 20.1);
    this.scene.add(curbS);

    // Security Guard Post (Pos Satpam) at front-left logistics entrance
    const guardPost = createGuardPost(this.materials);
    guardPost.position.set(-34.5, -0.03, 12.2);
    this.scene.add(guardPost);

    // Yard Street Lamps around Receiving & Shipping Aprons
    const lampCoords: [number, number, number][] = [
      [-34, -10.5, 0],
      [-34, 8.5, 0],
      [34, -10.5, Math.PI],
      [34, 8.5, Math.PI],
      [-10, 17.2, Math.PI / 2],
      [12, 17.2, Math.PI / 2],
    ];
    lampCoords.forEach(([lx, lz, rot]) => {
      const lamp = createStreetLamp(this.materials);
      lamp.position.set(lx, -0.03, lz);
      lamp.rotation.y = rot;
      this.scene.add(lamp);
    });

    // Campus perimeter trees
    const treePositions: [number, number][] = [
      [-38, -16],
      [-26, -16.5],
      [-12, -16.5],
      [2, -16.5],
      [16, -16.5],
      [30, -16.5],
      [38, -16],
      [-38, 17],
      [-22, 17.5],
      [-2, 17.5],
      [22, 17.5],
      [38, 17],
    ];
    treePositions.forEach(([tx, tz]) => {
      const tree = createPottedTree(this.materials);
      tree.position.set(tx, -0.03, tz);
      const s = 0.92 + ((Math.abs(tx * 7 + tz * 3) % 5) * 0.06);
      tree.scale.setScalar(s);
      this.scene.add(tree);
    });
  }

  private buildFactoryArchitecture() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    // Main factory epoxy-concrete slab with bump map relief (50m × 20m)
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.concreteFloor,
      bumpMap: this.textures.concreteBump,
      bumpScale: 0.03,
      roughness: 0.72,
      metalness: 0.08,
    });
    const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(50, 0.28, 20), floorMat);
    floorSlab.position.set(0, -0.14, 0);
    floorSlab.receiveShadow = true;
    this.scene.add(floorSlab);

    // Loading Dock Hazard Aprons + Roll-up Shutter Canopies + Illuminated Dock Signs
    const hazardMat = new THREE.MeshStandardMaterial({
      map: this.textures.hazardStripe,
      roughness: 0.58,
      metalness: 0.06,
    });

    const dockLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 6.4), hazardMat);
    dockLeft.position.set(-24.8, 0.025, -2.0);
    this.scene.add(dockLeft);

    const dockRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 6.4), hazardMat);
    dockRight.position.set(24.8, 0.025, -2.0);
    this.scene.add(dockRight);

    // Build Left Receiving Bay & Right Shipping Bay architectural canopies
    const buildDockCanopy = (
      sideX: number,
      topText: string,
      mainText: string,
      accentHex: string,
    ) => {
      const signDir = sideX < 0 ? -1 : 1;
      const g = new THREE.Group();
      g.position.set(sideX, 0, -2.0);

      // Steel doorway frame + partially open corrugated shutter door
      const postGeo = new THREE.BoxGeometry(0.26, 3.6, 0.26);
      [-2.8, 2.8].forEach((pz) => {
        const post = new THREE.Mesh(postGeo, this.materials.steelDark);
        post.position.set(0, 1.8, pz);
        g.add(post);

        // Yellow dock safety bollard outside bay
        const bollard = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.95, 10),
          this.materials.safetyYellow,
        );
        bollard.position.set(signDir * 0.7, 0.475, pz + (pz > 0 ? 0.35 : -0.35));
        g.add(bollard);
      });

      const shutterTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.05, 5.4),
        this.materials.steelCorrugated,
      );
      shutterTop.position.set(0, 3.05, 0);
      g.add(shutterTop);

      // Cantilevered metal dock canopy
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.18, 6.2),
        this.materials.steelDark,
      );
      canopy.position.set(signDir * 1.0, 3.62, 0);
      canopy.castShadow = true;
      g.add(canopy);

      // Glowing illuminated dock sign mounted on canopy edge
      const signTex = createIlluminatedSignTexture(
        topText,
        mainText,
        accentHex,
        maxAniso,
      );
      this.extraTextures.push(signTex);
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.48,
        roughness: 0.25,
      });
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 3.4), signMat);
      signBox.position.set(signDir * 2.08, 3.98, 0);
      g.add(signBox);

      this.scene.add(g);
    };

    buildDockCanopy(-24.85, 'CUT-OFF 31 DES', 'RECEIVING BAY 01', '#f59e0b');
    buildDockCanopy(24.85, 'CUT-OFF 31 DES', 'SHIPPING BAY 02', '#38bdf8');

    // 6 Color-Coded Epoxy Zone Overlays & Floor Plaques
    const zoneSpecs: {
      xStart: number;
      xEnd: number;
      tint: number;
      code: string;
      title: string;
      accentHex: string;
      restricted?: boolean;
    }[] = [
      {
        xStart: -24.4,
        xEnd: -14.3,
        tint: 0xfef3c7,
        code: 'ZONA 01 · AKSES TERBATAS',
        title: 'Gudang Bahan Baku',
        accentHex: '#d97706',
        restricted: true,
      },
      {
        xStart: -13.9,
        xEnd: -6.3,
        tint: 0xffe4e6,
        code: 'DEPT. 01 · PRODUKSI',
        title: 'Pemotongan & Pola',
        accentHex: '#e11d48',
      },
      {
        xStart: -5.9,
        xEnd: 1.7,
        tint: 0xffedd5,
        code: 'DEPT. 02 · PRODUKSI',
        title: 'Perakitan & Finishing',
        accentHex: '#ea580c',
      },
      {
        xStart: 2.1,
        xEnd: 8.7,
        tint: 0xfef9c3,
        code: 'ZONA 02 · AKSES TERBATAS',
        title: 'Gudang WIP',
        accentHex: '#ca8a04',
        restricted: true,
      },
      {
        xStart: 9.1,
        xEnd: 16.7,
        tint: 0xe0e7ff,
        code: 'DEPT. 03 · PRODUKSI',
        title: 'Pelapisan & QC',
        accentHex: '#4f46e5',
      },
      {
        xStart: 17.1,
        xEnd: 24.4,
        tint: 0xd1fae5,
        code: 'ZONA 03 · AKSES TERBATAS',
        title: 'Gudang Barang Jadi',
        accentHex: '#059669',
        restricted: true,
      },
    ];

    zoneSpecs.forEach((z) => {
      const w = z.xEnd - z.xStart;
      const cx = (z.xStart + z.xEnd) / 2;

      const overlayMat = new THREE.MeshStandardMaterial({
        color: z.tint,
        roughness: 0.65,
        metalness: 0.06,
        transparent: true,
        opacity: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const overlay = new THREE.Mesh(new THREE.PlaneGeometry(w, 13.8), overlayMat);
      overlay.rotation.x = -Math.PI / 2;
      overlay.position.set(cx, 0.022, -2.0);
      overlay.receiveShadow = true;
      this.scene.add(overlay);

      // Front architectural zone floor plaque
      const plaqueTex = createZonePlaqueTexture(
        z.code,
        z.title,
        z.accentHex,
        maxAniso,
      );
      this.extraTextures.push(plaqueTex);
      const plaqueMat = new THREE.MeshBasicMaterial({
        map: plaqueTex,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(w - 0.3, 6.2), 1.55),
        plaqueMat,
      );
      plaque.rotation.x = -Math.PI / 2;
      plaque.position.set(cx, 0.036, 9.1);
      this.scene.add(plaque);

      // Restricted-Access Warehouse Wire-Mesh Security Cage fronts (Internal Control!)
      if (z.restricted) {
        const cageFront = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 3.2, 1.55),
          this.materials.wireMeshMat,
        );
        cageFront.position.set(cx - 0.8, 0.85, 5.05);
        this.scene.add(cageFront);

        const topBar = new THREE.Mesh(
          new THREE.BoxGeometry(w - 3.1, 0.07, 0.07),
          this.materials.safetyYellow,
        );
        topBar.position.set(cx - 0.8, 1.62, 5.05);
        this.scene.add(topBar);
      }
    });

    // Main Forklift Transport Corridor along front (z = 6.55)
    const laneMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.82,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(49.2, 2.7), laneMat);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(0, 0.025, 6.55);
    lane.receiveShadow = true;
    this.scene.add(lane);

    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    [5.25, 7.85].forEach((lz) => {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(49.2, 0.14), lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.032, lz);
      this.scene.add(line);
    });

    // Painted flow arrows along corridor
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(-0.5, -0.3);
    arrowShape.lineTo(0.15, -0.3);
    arrowShape.lineTo(0.15, -0.54);
    arrowShape.lineTo(0.75, 0);
    arrowShape.lineTo(0.15, 0.54);
    arrowShape.lineTo(0.15, 0.3);
    arrowShape.lineTo(-0.5, 0.3);
    arrowShape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(arrowShape);
    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    for (let ax = -20; ax <= 20; ax += 6.5) {
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.position.set(ax, 0.034, 6.55);
      this.scene.add(arrow);
    }

    // Architectural Corrugated Industrial Back Wall with Clerestory Windows & Illuminated PT. ABC Sign
    const backWallLower = new THREE.Mesh(
      new THREE.BoxGeometry(50, 2.35, 0.4),
      this.materials.steelCorrugated,
    );
    backWallLower.position.set(0, 1.175, -9.65);
    backWallLower.castShadow = true;
    backWallLower.receiveShadow = true;
    this.scene.add(backWallLower);

    // Clerestory industrial window band above lower wall
    const windowMullionTop = new THREE.Mesh(
      new THREE.BoxGeometry(50.2, 0.22, 0.48),
      this.materials.steelDark,
    );
    windowMullionTop.position.set(0, 3.6, -9.65);
    this.scene.add(windowMullionTop);

    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(49.2, 1.12, 0.14),
      this.materials.glassBooth,
    );
    windowGlass.position.set(0, 2.92, -9.65);
    this.scene.add(windowGlass);

    // Illuminated PT. ABC Factory Roof Fascia Signboard
    const headerTex = createIlluminatedSignTexture(
      'MANUFAKTUR MEBEL & SOFA · PLANT 01',
      'PT. ABC FURNITURE',
      '#f59e0b',
      maxAniso,
    );
    this.extraTextures.push(headerTex);
    const headerMat = new THREE.MeshStandardMaterial({
      map: headerTex,
      emissiveMap: headerTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
      roughness: 0.28,
    });
    const headerBoard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.65, 0.28), headerMat);
    headerBoard.position.set(0, 4.55, -9.62);
    this.scene.add(headerBoard);

    // Structural Steel I-Beam Columns along back wall + HVAC rooftop condensers
    const colGeo = new THREE.BoxGeometry(0.34, 3.85, 0.52);
    const dividerXs = [-24.8, -14.1, -6.1, 1.9, 8.9, 16.9, 24.8];
    dividerXs.forEach((cx) => {
      const col = new THREE.Mesh(colGeo, this.materials.steelDark);
      col.position.set(cx, 1.925, -9.6);
      col.castShadow = true;
      this.scene.add(col);
    });

    // External Industrial HVAC / Chiller units behind back wall with spinning fans
    [-18, -2, 14].forEach((hx) => {
      const unit = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.15, 1.25),
        this.materials.steelLight,
      );
      unit.position.set(hx, 0.575, -10.75);
      unit.castShadow = true;
      this.scene.add(unit);

      const fan = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.04, 0.14),
        this.materials.steelDark,
      );
      fan.position.set(hx, 1.18, -10.75);
      fan.userData.isSpinner = true;
      this.scene.add(fan);
    });

    // Cutaway Internal Zone Partition Walls (can turn X-Ray!)
    const internalDividers = [-14.1, -6.1, 1.9, 8.9, 16.9];
    internalDividers.forEach((dx) => {
      const partMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.78,
        metalness: 0.06,
        transparent: true,
        opacity: 1.0,
      });
      this.partitionWalls.push(partMat);

      const partBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 1.48, 6.4),
        partMat,
      );
      partBack.position.set(dx, 0.74, -6.2);
      partBack.castShadow = true;
      partBack.receiveShadow = true;
      this.scene.add(partBack);

      // Wire mesh upper security fence on warehouse boundaries
      if (dx === -14.1 || dx === 1.9 || dx === 8.9 || dx === 16.9) {
        const meshTop = new THREE.Mesh(
          new THREE.PlaneGeometry(6.3, 1.15),
          this.materials.wireMeshMat,
        );
        meshTop.rotation.y = Math.PI / 2;
        meshTop.position.set(dx, 2.08, -6.2);
        this.scene.add(meshTop);
      }

      const railCap = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.09, 6.48),
        this.materials.steelDark,
      );
      railCap.position.set(dx, 1.5, -6.2);
      this.scene.add(railCap);

      const partFront = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.96, 2.5),
        partMat,
      );
      partFront.position.set(dx, 0.48, 3.6);
      partFront.castShadow = true;
      this.scene.add(partFront);
    });
  }

  private buildRoofTrussesAndCrane() {
    // Open architectural steel roof trusses + suspended LED high-bay lamps + overhead bridge crane
    const trussXs = [-24.8, -14.1, -6.1, 1.9, 8.9, 16.9, 24.8];
    const chordGeo = new THREE.BoxGeometry(0.22, 0.22, 19.6);
    const strutGeo = new THREE.BoxGeometry(0.1, 1.3, 0.1);

    trussXs.forEach((tx) => {
      // Bottom & top steel truss chords spanning north-south
      const bottomChord = new THREE.Mesh(chordGeo, this.materials.steelDark);
      bottomChord.position.set(tx, 5.2, 0);
      this.roofTrussGroup.add(bottomChord);

      const topChord = new THREE.Mesh(chordGeo, this.materials.steelLight);
      topChord.position.set(tx, 6.1, 0);
      this.roofTrussGroup.add(topChord);

      // Front steel corner support pillars at outer ends
      if (tx === -24.8 || tx === 24.8) {
        const frontCol = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 5.3, 0.32),
          this.materials.steelDark,
        );
        frontCol.position.set(tx, 2.65, 9.65);
        this.roofTrussGroup.add(frontCol);
      }

      // Diagonal truss webbing
      for (let tz = -8; tz <= 8; tz += 3.2) {
        const diag = new THREE.Mesh(strutGeo, this.materials.steelLight);
        diag.position.set(tx, 5.65, tz);
        diag.rotation.x = tz % 2 === 0 ? 0.65 : -0.65;
        this.roofTrussGroup.add(diag);
      }
    });

    // Longitudinal roof purlins
    [-8.8, -2.5, 3.5, 9.4].forEach((pz) => {
      const purlin = new THREE.Mesh(
        new THREE.BoxGeometry(49.8, 0.14, 0.14),
        this.materials.steelDark,
      );
      purlin.position.set(0, 6.18, pz);
      this.roofTrussGroup.add(purlin);
    });

    // Suspended Industrial LED High-Bay Lamps across all 6 zones
    const lampXs = [-19.5, -10.2, -2.2, 5.4, 12.8, 20.8];
    lampXs.forEach((lx) => {
      [-3.5, 2.2].forEach((lz) => {
        const cord = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6),
          this.materials.steelDark,
        );
        cord.position.set(lx, 5.55, lz);
        this.roofTrussGroup.add(cord);

        const shade = new THREE.Mesh(
          new THREE.ConeGeometry(0.45, 0.28, 12),
          this.materials.steelDark,
        );
        shade.position.set(lx, 5.1, lz);
        this.roofTrussGroup.add(shade);

        const emitter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12),
          this.materials.lampEmissiveWarm,
        );
        emitter.position.set(lx, 4.95, lz);
        this.roofTrussGroup.add(emitter);
      });
    });

    // Animated Yellow Overhead Bridge Crane spanning Dept. 1 & Dept. 2
    this.bridgeCrane = new THREE.Group();
    const craneBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.42, 13.5),
      this.materials.safetyYellow,
    );
    craneBeam.position.set(0, 4.55, -2.0);
    this.bridgeCrane.add(craneBeam);

    const hoistTrolley = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.48, 0.92),
      this.materials.steelDark,
    );
    hoistTrolley.position.set(0, 4.2, -2.2);
    this.bridgeCrane.add(hoistTrolley);

    const hookCable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6),
      this.materials.chrome,
    );
    hookCable.position.set(0, 3.45, -2.2);
    this.bridgeCrane.add(hookCable);

    const hookBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.3, 0.24),
      this.materials.safetyYellow,
    );
    hookBlock.position.set(0, 2.75, -2.2);
    this.bridgeCrane.add(hookBlock);

    this.bridgeCrane.position.set(-6, 0, 0);
    this.roofTrussGroup.add(this.bridgeCrane);

    this.scene.add(this.roofTrussGroup);
  }

  private populatePtAbcFactory() {
    // --- ZONA 1: GUDANG BAHAN BAKU ---
    const timberRack1 = createTimberRack(this.materials);
    timberRack1.position.set(-20.6, 0, -6.2);
    this.scene.add(timberRack1);

    const timberRack2 = createTimberRack(this.materials);
    timberRack2.position.set(-20.6, 0, -3.4);
    this.scene.add(timberRack2);

    const fabricRack1 = createFabricRack(this.materials);
    fabricRack1.position.set(-19.2, 0, 1.2);
    this.scene.add(fabricRack1);

    const fabricRack2 = createFabricRack(this.materials);
    fabricRack2.position.set(-19.2, 0, 3.6);
    this.scene.add(fabricRack2);

    const rawDesk = createAdminDesk(this.materials);
    rawDesk.position.set(-15.7, 0, -7.2);
    this.scene.add(rawDesk);

    const receivingTruck = createDeliveryTruck(this.materials, 'receiving');
    receivingTruck.position.set(-29.2, -0.03, -2.0);
    receivingTruck.rotation.y = Math.PI;
    this.scene.add(receivingTruck);

    // --- DEPT. 1: PEMOTONGAN & PEMBENTUKAN ---
    const saw1 = createCuttingMachine(this.materials);
    saw1.position.set(-10.6, 0, -3.5);
    this.scene.add(saw1);

    const saw2 = createCuttingMachine(this.materials);
    saw2.position.set(-10.6, 0, 1.4);
    this.scene.add(saw2);

    // Cyclone Dust Collector connected to Dept. 1
    const cyclone = createDustCollector(this.materials);
    cyclone.position.set(-12.8, 0, -7.2);
    this.scene.add(cyclone);

    const cuttingDesk = createAdminDesk(this.materials);
    cuttingDesk.position.set(-7.5, 0, -7.2);
    this.scene.add(cuttingDesk);

    const worker1 = createWorkerFigure(this.materials, this.materials.hiVisOrange);
    worker1.position.set(-8.6, 0, -2.4);
    worker1.rotation.y = -Math.PI / 2;
    this.scene.add(worker1);
    this.workers.push({ mesh: worker1, phase: 0.4, baseY: 0 });

    // --- DEPT. 2: PERAKITAN RANGKA & FINISHING ---
    const bench1 = createAssemblyBench(this.materials);
    bench1.position.set(-2.5, 0, -3.5);
    this.scene.add(bench1);

    const sprayBooth = createSprayBooth(this.materials);
    sprayBooth.position.set(-2.5, 0, 1.4);
    this.scene.add(sprayBooth);

    const assemblyDesk = createAdminDesk(this.materials);
    assemblyDesk.position.set(0.5, 0, -7.2);
    this.scene.add(assemblyDesk);

    const worker2 = createWorkerFigure(this.materials, this.materials.truckBlue);
    worker2.position.set(-0.5, 0, -2.3);
    worker2.rotation.y = -Math.PI / 2;
    this.scene.add(worker2);
    this.workers.push({ mesh: worker2, phase: 1.9, baseY: 0 });

    // --- ZONA 2: GUDANG WIP ---
    const wipCoords: [number, number][] = [
      [4.2, -3.6],
      [6.9, -3.6],
      [4.2, 0.8],
      [6.9, 0.8],
    ];
    wipCoords.forEach(([wx, wz]) => {
      const pallet = createWipPallet(this.materials);
      pallet.position.set(wx, 0, wz);
      this.scene.add(pallet);
    });

    const wipBarrier = createSafetyBarrier(this.materials);
    wipBarrier.position.set(5.5, 0, 3.7);
    this.scene.add(wipBarrier);

    const wipDesk = createAdminDesk(this.materials);
    wipDesk.position.set(7.4, 0, -7.2);
    this.scene.add(wipDesk);

    // --- DEPT. 3: PELAPISAN & PENGEPAKAN ---
    const uph1 = createUpholsteryStation(this.materials);
    uph1.position.set(12.6, 0, -3.5);
    this.scene.add(uph1);

    const uph2 = createUpholsteryStation(this.materials);
    uph2.position.set(12.6, 0, 1.4);
    this.scene.add(uph2);

    // Roller Conveyor linking Dept. 3 QC to Finished Goods Warehouse
    const conveyor = createConveyorBelt(this.materials);
    conveyor.position.set(16.9, 0, -0.8);
    this.scene.add(conveyor);

    const uphDesk = createAdminDesk(this.materials);
    uphDesk.position.set(15.5, 0, -7.2);
    this.scene.add(uphDesk);

    const worker3 = createWorkerFigure(this.materials, this.materials.machineTeal);
    worker3.position.set(14.3, 0, -2.4);
    worker3.rotation.y = -Math.PI / 2;
    this.scene.add(worker3);
    this.workers.push({ mesh: worker3, phase: 3.1, baseY: 0 });

    // --- ZONA 3: GUDANG BARANG JADI ---
    const sofa1 = createFinishedSofaPallet(
      this.materials,
      '3seater',
      this.materials.fabricNavy,
    );
    sofa1.position.set(20.6, 0, -3.8);
    this.scene.add(sofa1);

    const sofa2 = createFinishedSofaPallet(
      this.materials,
      'lshape',
      this.materials.fabricEmerald,
    );
    sofa2.position.set(20.6, 0, -0.6);
    this.scene.add(sofa2);

    const sofa3 = createFinishedSofaPallet(
      this.materials,
      '3seater',
      this.materials.fabricCream,
    );
    sofa3.position.set(20.6, 0, 2.8);
    this.scene.add(sofa3);

    const sofa4 = createFinishedSofaPallet(
      this.materials,
      'armchair',
      this.materials.fabricTerracotta,
    );
    sofa4.position.set(18.6, 0, -7.0);
    this.scene.add(sofa4);

    const fgDesk = createAdminDesk(this.materials);
    fgDesk.position.set(23.1, 0, -7.2);
    this.scene.add(fgDesk);

    const shippingTruck = createDeliveryTruck(this.materials, 'shipping');
    shippingTruck.position.set(29.2, -0.03, -2.0);
    this.scene.add(shippingTruck);

    // Collect animated machine elements
    let gantryIdx = 0;
    this.scene.traverse((obj) => {
      if (obj.userData.isSpinner) {
        this.spinners.push(obj);
      }
      if (obj.userData.isSlidingGantry) {
        this.slidingGantries.push({
          obj,
          baseX: obj.position.x,
          phase: gantryIdx * 1.8,
        });
        gantryIdx++;
      }
    });
  }

  private buildMaterialFlowOverlay() {
    // Sleek elevated glowing flow pipeline visualizing the linear PT. ABC audit trail
    this.flowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-27.5, 0.65, -2.0), // Receiving Dock
      new THREE.Vector3(-20.0, 0.65, -2.0), // Raw Material Warehouse
      new THREE.Vector3(-10.5, 0.65, -1.0), // Dept 1 Cutting
      new THREE.Vector3(-2.5, 0.65, -1.0), // Dept 2 Assembly
      new THREE.Vector3(5.5, 0.65, -1.0), // WIP Warehouse
      new THREE.Vector3(12.8, 0.65, -1.0), // Dept 3 Upholstery
      new THREE.Vector3(21.0, 0.65, -1.6), // Finished Goods
      new THREE.Vector3(27.8, 0.65, -2.0), // Shipping Dock
    ]);

    const tubeGeo = new THREE.TubeGeometry(this.flowCurve, 80, 0.065, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    this.flowOverlayGroup.add(tube);

    // Animated glowing beads gliding linearly along the flow tube
    const pulseGeo = new THREE.SphereGeometry(0.18, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
    });
    const pulseCount = 10;
    for (let i = 0; i < pulseCount; i++) {
      const m = new THREE.Mesh(pulseGeo, pulseMat);
      this.flowOverlayGroup.add(m);
      this.flowPulses.push({ mesh: m, t: i / pulseCount });
    }

    this.flowOverlayGroup.visible = this.showFlowOverlay;
    this.scene.add(this.flowOverlayGroup);
  }

  private buildSawdustParticles() {
    const count = 48;
    this.sawdustPositions = new Float32Array(count * 3);
    this.sawdustVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      this.resetSawdustParticle(i);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(this.sawdustPositions, 3),
    );
    const mat = new THREE.PointsMaterial({
      color: 0xe6c79c,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.sawdustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.sawdustPoints);
  }

  private resetSawdustParticle(index: number) {
    const origin = this.sawdustOrigins[index % this.sawdustOrigins.length];
    const i3 = index * 3;
    this.sawdustPositions[i3] = origin[0] + (Math.random() - 0.5) * 0.4;
    this.sawdustPositions[i3 + 1] = origin[1] + Math.random() * 0.15;
    this.sawdustPositions[i3 + 2] = origin[2] + (Math.random() - 0.5) * 0.3;

    this.sawdustVelocities[i3] = (Math.random() - 0.5) * 0.8;
    this.sawdustVelocities[i3 + 1] = 0.5 + Math.random() * 0.75;
    this.sawdustVelocities[i3 + 2] = (Math.random() - 0.5) * 0.8;
  }

  private setupAnimatedForklifts() {
    const fl1 = createForklift(this.materials, 'timber');
    this.scene.add(fl1);
    this.forklifts.push({
      mesh: fl1,
      waypoints: [
        new THREE.Vector3(-22.2, 0, 6.5),
        new THREE.Vector3(-10.5, 0, 6.5),
        new THREE.Vector3(-2.5, 0, 6.5),
        new THREE.Vector3(-2.5, 0, 4.4),
        new THREE.Vector3(-2.5, 0, 6.5),
        new THREE.Vector3(-22.2, 0, 6.5),
      ],
      segmentIndex: 0,
      segmentT: 0.1,
      speed: 2.8,
    });

    const fl2 = createForklift(this.materials, 'wip');
    this.scene.add(fl2);
    this.forklifts.push({
      mesh: fl2,
      waypoints: [
        new THREE.Vector3(-0.5, 0, 6.55),
        new THREE.Vector3(5.5, 0, 6.55),
        new THREE.Vector3(12.5, 0, 6.55),
        new THREE.Vector3(12.5, 0, 4.4),
        new THREE.Vector3(12.5, 0, 6.55),
        new THREE.Vector3(-0.5, 0, 6.55),
      ],
      segmentIndex: 1,
      segmentT: 0.35,
      speed: 2.5,
    });

    const fl3 = createForklift(this.materials, 'sofa');
    this.scene.add(fl3);
    this.forklifts.push({
      mesh: fl3,
      waypoints: [
        new THREE.Vector3(14.0, 0, 6.6),
        new THREE.Vector3(22.2, 0, 6.6),
        new THREE.Vector3(24.0, 0, 2.2),
        new THREE.Vector3(24.0, 0, -1.6),
        new THREE.Vector3(24.0, 0, 6.6),
        new THREE.Vector3(14.0, 0, 6.6),
      ],
      segmentIndex: 0,
      segmentT: 0.6,
      speed: 2.6,
    });
  }

  private getProcedureColor(procedure: AuditCheckpoint['procedure']): string {
    switch (procedure) {
      case 'stock_opname':
        return '#d97706';
      case 'cut_off':
        return '#dc2626';
      case 'audit_trail':
        return '#2563eb';
    }
  }

  private buildAuditCheckpoints() {
    const stemMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.68,
    });

    AUDIT_CHECKPOINTS.forEach((cp) => {
      const group = new THREE.Group();
      const [wx, wy, wz] = cp.worldPos;
      group.position.set(wx, 0, wz);

      const bgHex = this.getProcedureColor(cp.procedure);
      const badgeTex = createCheckpointBadgeTexture(cp.code, bgHex, false);
      this.extraTextures.push(badgeTex);

      const spriteMat = new THREE.SpriteMaterial({
        map: badgeTex,
        depthTest: false,
        transparent: true,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(2.35, 1.18, 1);
      sprite.position.set(0, wy + 0.9, 0);
      sprite.renderOrder = 20;
      group.add(sprite);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, wy + 0.3, 6),
        stemMat,
      );
      stem.position.set(0, (wy + 0.3) / 2, 0);
      group.add(stem);

      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(bgHex),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.88, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.06, 0);
      group.add(ring);

      const hitbox = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, wy + 2.2, 2.8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitbox.position.set(0, (wy + 2.2) / 2, 0);
      hitbox.userData.checkpointId = cp.id;
      group.add(hitbox);

      this.scene.add(group);
      this.checkpointHitboxes.push(hitbox);
      this.checkpoints.set(cp.id, {
        checkpoint: cp,
        group,
        sprite,
        ring,
        hitbox,
        baseY: wy + 0.9,
        completed: false,
      });
    });
  }

  public setLightingPreset(preset: LightingPreset) {
    this.lightingPreset = preset;
  }

  public setCutawayMode(mode: CutawayMode) {
    this.cutawayMode = mode;
    this.roofTargetY = mode === 'truss' ? 0 : 12;
  }

  public setShowFlowOverlay(show: boolean) {
    this.showFlowOverlay = show;
    this.flowOverlayGroup.visible = show;
  }

  public rotateCameraByStep(dir: -1 | 1) {
    // Smoothly orbit camera around current target in crisp 45-degree isometric increments
    const dx = this.camera.position.x - this.controls.target.x;
    const dz = this.camera.position.z - this.controls.target.z;
    const currentAz = Math.atan2(dz, dx);
    if (!this.cameraAzimuthActive) {
      this.targetAzimuth = currentAz;
    }
    this.targetAzimuth += dir * (Math.PI / 4);
    this.cameraAzimuthActive = true;
  }

  public captureScreenshot(): string {
    // Render right before toDataURL so drawing buffer is guaranteed fresh
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  public setCompletedCheckpoints(completedIds: Set<string>) {
    this.checkpoints.forEach((vis, id) => {
      const done = completedIds.has(id);
      if (vis.completed !== done) {
        vis.completed = done;
        const bgHex = this.getProcedureColor(vis.checkpoint.procedure);
        const oldMap = vis.sprite.material.map;
        const newTex = createCheckpointBadgeTexture(vis.checkpoint.code, bgHex, done);
        this.extraTextures.push(newTex);
        vis.sprite.material.map = newTex;
        vis.sprite.material.needsUpdate = true;
        if (oldMap) oldMap.dispose();

        (vis.ring.material as THREE.MeshBasicMaterial).color.set(
          done ? '#059669' : bgHex,
        );
      }
    });
  }

  public setTitleScreen(active: boolean) {
    this.isTitleScreen = active;
    if (!active) {
      this.flyToZone('overview');
    }
  }

  public setSimSpeed(speed: number) {
    this.simSpeed = speed;
  }

  public setMode(mode: AppMode) {
    this.mode = mode;
    this.gridOverlay.visible = mode === 'builder';

    this.checkpoints.forEach((vis) => {
      vis.group.visible = mode === 'audit';
    });

    this.ghostContainer.visible =
      mode === 'builder' &&
      this.builderTool === 'place' &&
      this.ghostGridPos !== null;

    this.clearEraseHighlight();
    this.callbacks.onHoverChange(null);
  }

  public setBuilderConfig(
    tool: BuilderTool,
    assetType: BuilderAssetType,
    rotationY: number,
  ) {
    const typeChanged = this.selectedAssetType !== assetType;
    this.builderTool = tool;
    this.selectedAssetType = assetType;
    this.builderRotationY = rotationY % 4;

    if (typeChanged) {
      this.rebuildGhostMesh();
    }
    this.ghostContainer.rotation.y = (this.builderRotationY * Math.PI) / 2;
    this.ghostContainer.visible =
      this.mode === 'builder' &&
      this.builderTool === 'place' &&
      this.ghostGridPos !== null;

    if (tool !== 'erase') {
      this.clearEraseHighlight();
    }
  }

  public syncPlacedItems(items: PlacedBuilderItem[]) {
    const incomingIds = new Set(items.map((i) => i.id));
    this.occupiedCells.clear();

    // Remove deleted items
    for (const [id, mesh] of this.placedMeshes.entries()) {
      if (!incomingIds.has(id)) {
        this.scene.remove(mesh);
        this.placedMeshes.delete(id);
      }
    }

    // Track occupied cells & add new meshes
    items.forEach((item) => {
      this.occupiedCells.add(`${item.gridX},${item.gridZ}`);

      if (!this.placedMeshes.has(item.id)) {
        const mesh = createBuilderAssetMesh(item.type, this.materials);
        mesh.position.set(item.gridX * CELL_SIZE, 0, item.gridZ * CELL_SIZE);
        mesh.rotation.y = (item.rotationY * Math.PI) / 2;
        mesh.userData.builderItemId = item.id;
        mesh.userData.builderAssetType = item.type;

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 2.2, 1.8),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        hit.position.set(0, 1.1, 0);
        hit.userData.builderItemId = item.id;
        hit.userData.builderAssetType = item.type;
        mesh.add(hit);

        mesh.scale.setScalar(0.08);
        this.popAnimations.push({ mesh, progress: 0 });

        this.scene.add(mesh);
        this.placedMeshes.set(item.id, mesh);
      }
    });

    this.placedHitboxes = [];
    this.placedMeshes.forEach((group) => {
      group.children.forEach((c) => {
        if ((c as THREE.Mesh).isMesh && c.userData.builderItemId) {
          this.placedHitboxes.push(c as THREE.Mesh);
        }
      });
    });
  }

  private rebuildGhostMesh() {
    while (this.ghostContainer.children.length > 0) {
      this.ghostContainer.remove(this.ghostContainer.children[0]);
    }

    const preview = createBuilderAssetMesh(
      this.selectedAssetType,
      this.materials,
    );
    preview.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.castShadow = false;
        m.receiveShadow = false;
        m.material = this.ghostValidMat;
      }
    });
    this.ghostMesh = preview;
    this.ghostContainer.add(preview);

    // Crisp glowing isometric footprint border box matching catalog cell dimensions
    const spec = BUILDER_CATALOG.find((c) => c.type === this.selectedAssetType);
    const fw = (spec ? spec.footprint[0] : 1) * CELL_SIZE;
    const fd = (spec ? spec.footprint[1] : 1) * CELL_SIZE;
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(fw, 0.14, fd));
    this.ghostFootprintFrame = new THREE.LineSegments(
      boxEdges,
      this.ghostFootprintValidMat,
    );
    this.ghostFootprintFrame.position.y = 0.08;
    this.ghostContainer.add(this.ghostFootprintFrame);
    this.ghostContainer.rotation.y = (this.builderRotationY * Math.PI) / 2;
  }

  private applyGhostValidity(valid: boolean) {
    this.ghostCanPlace = valid;
    const targetMat = valid ? this.ghostValidMat : this.ghostInvalidMat;
    if (this.ghostMesh) {
      this.ghostMesh.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).material = targetMat;
        }
      });
    }
    if (this.ghostFootprintFrame) {
      this.ghostFootprintFrame.material = valid
        ? this.ghostFootprintValidMat
        : this.ghostFootprintInvalidMat;
    }
  }

  public flyToZone(zoneId: ZoneId) {
    const preset = CAMERA_PRESETS.find((p) => p.id === zoneId);
    if (!preset) return;
    this.cameraTransition.target.set(
      preset.target[0],
      preset.target[1],
      preset.target[2],
    );
    this.cameraTransition.zoom = preset.zoom;
    this.cameraTransition.active = true;
  }

  public resetCameraView() {
    this.cameraAzimuthActive = false;
    this.camera.position.set(36, 31, 36);
    this.flyToZone('overview');
  }

  private updateMouseNDC(event: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    _mouseNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private clearEraseHighlight() {
    if (!this.hoveredEraseId) return;
    const prev = this.placedMeshes.get(this.hoveredEraseId);
    if (prev) {
      prev.traverse((c) => {
        if ((c as THREE.Mesh).isMesh && c.userData.origMaterial) {
          (c as THREE.Mesh).material = c.userData.origMaterial;
          delete c.userData.origMaterial;
        }
      });
    }
    this.hoveredEraseId = null;
  }

  private applyEraseHighlight(id: string) {
    if (this.hoveredEraseId === id) return;
    this.clearEraseHighlight();
    const target = this.placedMeshes.get(id);
    if (!target) return;
    target.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && !c.userData.builderItemId) {
        const mesh = c as THREE.Mesh;
        if (!mesh.userData.origMaterial) {
          mesh.userData.origMaterial = mesh.material;
        }
        mesh.material = this.eraseHighlightMat;
      }
    });
    this.hoveredEraseId = id;
  }

  private handlePointerMove = (e: PointerEvent) => {
    if (this.isTitleScreen) return;
    const now = performance.now();
    if (now - this.lastRaycastMs < 28) return;
    this.lastRaycastMs = now;

    this.updateMouseNDC(e);
    this.raycaster.setFromCamera(_mouseNDC, this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();

    if (this.mode === 'audit') {
      const hits = this.raycaster.intersectObjects(this.checkpointHitboxes, false);
      if (hits.length > 0) {
        const cpId = hits[0].object.userData.checkpointId as string;
        const vis = this.checkpoints.get(cpId);
        if (vis) {
          this.renderer.domElement.style.cursor = 'pointer';
          _proj.set(
            vis.checkpoint.worldPos[0],
            vis.checkpoint.worldPos[1] + 1.4,
            vis.checkpoint.worldPos[2],
          );
          _proj.project(this.camera);
          const sx = ((_proj.x + 1) / 2) * rect.width;
          const sy = (-(_proj.y - 1) / 2) * rect.height;
          this.callbacks.onHoverChange({
            kind: 'checkpoint',
            id: vis.checkpoint.id,
            title: `${vis.checkpoint.code} · ${vis.checkpoint.title}`,
            subtitle: vis.checkpoint.zoneName,
            screenX: sx,
            screenY: sy,
          });
          return;
        }
      }
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverChange(null);
      return;
    }

    // Builder Place Tool
    if (this.builderTool === 'place') {
      this.clearEraseHighlight();
      const intersected = this.raycaster.ray.intersectPlane(_groundPlane, _rayHit);
      if (intersected) {
        const gx = Math.round(_rayHit.x / CELL_SIZE);
        const gz = Math.round(_rayHit.z / CELL_SIZE);
        const inBounds =
          Math.abs(gx) <= GRID_HALF_X && Math.abs(gz) <= GRID_HALF_Z;

        if (inBounds) {
          this.ghostGridPos = { x: gx, z: gz };
          const occupied = this.occupiedCells.has(`${gx},${gz}`);
          this.applyGhostValidity(!occupied);
          this.ghostContainer.position.set(gx * CELL_SIZE, 0.02, gz * CELL_SIZE);
          this.ghostContainer.visible = true;
          this.renderer.domElement.style.cursor = occupied
            ? 'not-allowed'
            : 'crosshair';

          this.callbacks.onHoverChange({
            kind: 'grid_cell',
            id: `${gx},${gz}`,
            title: occupied
              ? `Grid (${gx}, ${gz}) · Terisi`
              : `Grid (${gx}, ${gz}) · Klik Pasang`,
            subtitle: `Rotasi ${this.builderRotationY * 90}° · Tekan R untuk putar`,
            screenX: e.clientX - rect.left,
            screenY: e.clientY - rect.top - 18,
          });
        } else {
          this.ghostGridPos = null;
          this.ghostContainer.visible = false;
          this.renderer.domElement.style.cursor = 'not-allowed';
          this.callbacks.onHoverChange(null);
        }
      }
      return;
    }

    // Builder Erase Tool
    if (this.builderTool === 'erase') {
      this.ghostContainer.visible = false;
      const hits = this.raycaster.intersectObjects(this.placedHitboxes, false);
      if (hits.length > 0) {
        const itemId = hits[0].object.userData.builderItemId as string;
        this.applyEraseHighlight(itemId);
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHoverChange({
          kind: 'builder_item',
          id: itemId,
          title: 'Klik untuk menghapus objek',
          subtitle: 'Mode Hapus Builder',
          screenX: e.clientX - rect.left,
          screenY: e.clientY - rect.top - 16,
        });
      } else {
        this.clearEraseHighlight();
        this.renderer.domElement.style.cursor = 'default';
        this.callbacks.onHoverChange(null);
      }
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.isTitleScreen) return;
    if (e.button !== 0) return;

    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.updateMouseNDC(e);
    this.raycaster.setFromCamera(_mouseNDC, this.camera);

    if (this.mode === 'audit') {
      const hits = this.raycaster.intersectObjects(this.checkpointHitboxes, false);
      if (hits.length > 0) {
        const cpId = hits[0].object.userData.checkpointId as string;
        const vis = this.checkpoints.get(cpId);
        if (vis) {
          this.callbacks.onSelectCheckpoint(vis.checkpoint);
        }
      }
      return;
    }

    if (this.builderTool === 'place' && this.ghostGridPos && this.ghostCanPlace) {
      this.callbacks.onPlaceBuilderItem({
        type: this.selectedAssetType,
        gridX: this.ghostGridPos.x,
        gridZ: this.ghostGridPos.z,
        rotationY: this.builderRotationY,
      });
    } else if (this.builderTool === 'erase') {
      const hits = this.raycaster.intersectObjects(this.placedHitboxes, false);
      if (hits.length > 0) {
        const itemId = hits[0].object.userData.builderItemId as string;
        this.clearEraseHighlight();
        this.callbacks.onEraseBuilderItem(itemId);
        this.callbacks.onHoverChange(null);
      }
    }
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const aspect = width / height;

    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private handleContextRestored = () => {
    if (!this.disposed) {
      this.tick();
    }
  };

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
    window.addEventListener('resize', this.handleResize);
  }

  private updateLightingAtmosphere(dt: number, elapsed: number) {
    let targetKeyIntensity = 1.75;
    let targetHemiIntensity = 0.88;
    let targetRimIntensity = 0.55;
    let targetBayIntensity = 0.0;
    let targetLampEmissive = 0.35;
    let targetHeadlightEmissive = 0.5;
    let targetExposure = 1.08;

    if (this.lightingPreset === 'day') {
      _targetSkyColor.setHex(0xdbe6f1);
      _targetSunColor.setHex(0xfff5e4);
      _targetSunPos.set(28, 42, 22);
      _targetHemiSky.setHex(0xdceeff);
      _targetHemiGround.setHex(0x8b7e6d);
    } else if (this.lightingPreset === 'sunset') {
      _targetSkyColor.setHex(0x3a2d40);
      _targetSunColor.setHex(0xff9f5a);
      _targetSunPos.set(-38, 18, 26);
      _targetHemiSky.setHex(0xffc794);
      _targetHemiGround.setHex(0x3b2f3d);
      targetKeyIntensity = 1.65;
      targetHemiIntensity = 0.58;
      targetRimIntensity = 0.72;
      targetBayIntensity = 11;
      targetLampEmissive = 1.35;
      targetHeadlightEmissive = 1.4;
      targetExposure = 1.04;
    } else {
      // Night Shift Industrial
      _targetSkyColor.setHex(0x0f172a);
      _targetSunColor.setHex(0x6c8cc7);
      _targetSunPos.set(-22, 34, -24);
      _targetHemiSky.setHex(0x283a5c);
      _targetHemiGround.setHex(0x131a29);
      targetKeyIntensity = 0.52;
      targetHemiIntensity = 0.36;
      targetRimIntensity = 0.45;
      targetBayIntensity = 24;
      targetLampEmissive = 2.1;
      targetHeadlightEmissive = 2.4;
      targetExposure = 1.15;
    }

    const alpha = 1 - Math.exp(-3.8 * dt);
    (this.scene.background as THREE.Color).lerp(_targetSkyColor, alpha);
    if (this.scene.fog) {
      this.scene.fog.color.copy(this.scene.background as THREE.Color);
    }

    this.keyLight.color.lerp(_targetSunColor, alpha);
    this.keyLight.position.lerp(_targetSunPos, alpha);
    this.keyLight.intensity = THREE.MathUtils.damp(
      this.keyLight.intensity,
      targetKeyIntensity,
      4,
      dt,
    );

    this.hemiLight.color.lerp(_targetHemiSky, alpha);
    this.hemiLight.groundColor.lerp(_targetHemiGround, alpha);
    this.hemiLight.intensity = THREE.MathUtils.damp(
      this.hemiLight.intensity,
      targetHemiIntensity,
      4,
      dt,
    );

    this.rimLight.intensity = THREE.MathUtils.damp(
      this.rimLight.intensity,
      targetRimIntensity,
      4,
      dt,
    );

    this.renderer.toneMappingExposure = THREE.MathUtils.damp(
      this.renderer.toneMappingExposure,
      targetExposure,
      4,
      dt,
    );

    for (let i = 0; i < this.nightBayLights.length; i++) {
      this.nightBayLights[i].intensity = THREE.MathUtils.damp(
        this.nightBayLights[i].intensity,
        targetBayIntensity,
        4,
        dt,
      );
    }

    this.materials.lampEmissiveWarm.emissiveIntensity = THREE.MathUtils.damp(
      this.materials.lampEmissiveWarm.emissiveIntensity,
      targetLampEmissive,
      4,
      dt,
    );
    this.materials.headlightEmissive.emissiveIntensity = THREE.MathUtils.damp(
      this.materials.headlightEmissive.emissiveIntensity,
      targetHeadlightEmissive,
      4,
      dt,
    );
    // Subtle flashing amber forklift beacon
    this.materials.beaconEmissive.emissiveIntensity =
      0.8 + Math.max(0, Math.sin(elapsed * 7.5)) * 1.4;
  }

  private updateForklifts(dt: number, elapsed: number) {
    if (this.simSpeed <= 0) return;
    const stepDt = dt * this.simSpeed;

    for (let i = 0; i < this.forklifts.length; i++) {
      const fl = this.forklifts[i];
      const from = fl.waypoints[fl.segmentIndex];
      const nextIdx = (fl.segmentIndex + 1) % fl.waypoints.length;
      const to = fl.waypoints[nextIdx];

      const dist = Math.max(from.distanceTo(to), 0.01);
      fl.segmentT += (fl.speed * stepDt) / dist;

      if (fl.segmentT >= 1) {
        fl.segmentT = 0;
        fl.segmentIndex = nextIdx;
      }

      const curFrom = fl.waypoints[fl.segmentIndex];
      const curTo = fl.waypoints[(fl.segmentIndex + 1) % fl.waypoints.length];
      _vA.lerpVectors(curFrom, curTo, fl.segmentT);
      fl.mesh.position.set(_vA.x, Math.sin(elapsed * 14 + i) * 0.012, _vA.z);

      _vDir.subVectors(curTo, curFrom);
      if (_vDir.lengthSq() > 0.001) {
        const targetYaw = Math.atan2(-_vDir.z, _vDir.x);
        let diff = targetYaw - fl.mesh.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        fl.mesh.rotation.y += diff * (1 - Math.exp(-8 * dt));
      }
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.getElapsedTime();

    // 1. Real-time atmosphere lighting transitions
    this.updateLightingAtmosphere(dt, elapsed);

    // 2. Smooth Roof Truss & Partition Wall Cutaway damping
    this.roofTrussGroup.position.y = THREE.MathUtils.damp(
      this.roofTrussGroup.position.y,
      this.roofTargetY,
      5.5,
      dt,
    );
    this.roofTrussGroup.visible = this.roofTrussGroup.position.y < 10.5;

    const wallTargetOpacity = this.cutawayMode === 'xray' ? 0.24 : 1.0;
    for (let i = 0; i < this.partitionWalls.length; i++) {
      this.partitionWalls[i].opacity = THREE.MathUtils.damp(
        this.partitionWalls[i].opacity,
        wallTargetOpacity,
        6,
        dt,
      );
    }

    // 3. Camera Choreography
    if (this.isTitleScreen) {
      const angle = Math.PI / 4 + Math.sin(elapsed * 0.14) * 0.24;
      const radius = 50;
      this.camera.position.set(
        Math.cos(angle) * radius,
        31,
        Math.sin(angle) * radius,
      );
      this.controls.target.set(Math.sin(elapsed * 0.18) * 3.5, 0, 0);
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, 1.04, 3, dt);
      this.camera.updateProjectionMatrix();
    } else {
      if (this.cameraTransition.active) {
        const alpha = 1 - Math.exp(-6.5 * dt);
        this.controls.target.lerp(this.cameraTransition.target, alpha);
        this.camera.zoom = THREE.MathUtils.damp(
          this.camera.zoom,
          this.cameraTransition.zoom,
          6.5,
          dt,
        );
        this.camera.updateProjectionMatrix();

        if (
          this.controls.target.distanceTo(this.cameraTransition.target) < 0.06 &&
          Math.abs(this.camera.zoom - this.cameraTransition.zoom) < 0.01
        ) {
          this.controls.target.copy(this.cameraTransition.target);
          this.camera.zoom = this.cameraTransition.zoom;
          this.camera.updateProjectionMatrix();
          this.cameraTransition.active = false;
        }
      }

      if (this.cameraAzimuthActive) {
        const dx = this.camera.position.x - this.controls.target.x;
        const dz = this.camera.position.z - this.controls.target.z;
        const radius = Math.hypot(dx, dz);
        const curAz = Math.atan2(dz, dx);
        let diff = this.targetAzimuth - curAz;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const nextAz = curAz + diff * (1 - Math.exp(-7 * dt));
        this.camera.position.x = this.controls.target.x + Math.cos(nextAz) * radius;
        this.camera.position.z = this.controls.target.z + Math.sin(nextAz) * radius;
        if (Math.abs(diff) < 0.008) {
          this.cameraAzimuthActive = false;
        }
      }
    }

    this.controls.update();

    // 4. Industrial Machinery Motion (Saws, Cyclone Fans, CNC Gantries, Overhead Crane, Sawdust Particles)
    if (this.simSpeed > 0) {
      for (let i = 0; i < this.spinners.length; i++) {
        this.spinners[i].rotation.y += dt * 11 * this.simSpeed;
      }
      for (let i = 0; i < this.slidingGantries.length; i++) {
        const sg = this.slidingGantries[i];
        sg.obj.position.x =
          sg.baseX + Math.sin(elapsed * 1.3 * this.simSpeed + sg.phase) * 0.65;
      }
      if (this.bridgeCrane) {
        this.bridgeCrane.position.x = -6 + Math.sin(elapsed * 0.35 * this.simSpeed) * 5.2;
      }

      // Update sawdust particle spray
      const count = this.sawdustPositions.length / 3;
      const pDt = dt * this.simSpeed;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        this.sawdustPositions[i3] += this.sawdustVelocities[i3] * pDt;
        this.sawdustPositions[i3 + 1] += this.sawdustVelocities[i3 + 1] * pDt;
        this.sawdustPositions[i3 + 2] += this.sawdustVelocities[i3 + 2] * pDt;
        this.sawdustVelocities[i3 + 1] -= 1.65 * pDt; // gravity
        if (this.sawdustPositions[i3 + 1] < 0.25) {
          this.resetSawdustParticle(i);
        }
      }
      this.sawdustPoints.geometry.attributes.position.needsUpdate = true;

      // Update glowing flow pulses along the material flow spline
      if (this.showFlowOverlay) {
        for (let i = 0; i < this.flowPulses.length; i++) {
          const p = this.flowPulses[i];
          p.t = (p.t + dt * 0.095 * this.simSpeed) % 1;
          this.flowCurve.getPointAt(p.t, _vA);
          p.mesh.position.copy(_vA);
        }
      }
    }

    // 5. Workers subtle breathing/motion
    for (let i = 0; i < this.workers.length; i++) {
      const w = this.workers[i];
      w.mesh.position.y =
        w.baseY + Math.abs(Math.sin(elapsed * 2.2 + w.phase)) * 0.035;
    }

    // 6. Forklifts
    this.updateForklifts(dt, elapsed);

    // 7. Audit Checkpoints gentle float
    let cpIdx = 0;
    this.checkpoints.forEach((vis) => {
      vis.sprite.position.y =
        vis.baseY + Math.sin(elapsed * 2.4 + cpIdx * 0.8) * 0.14;
      cpIdx++;
    });

    // 8. Builder spring pop-in
    for (let i = this.popAnimations.length - 1; i >= 0; i--) {
      const anim = this.popAnimations[i];
      anim.progress = Math.min(1, anim.progress + dt * 5.2);
      const t = anim.progress;
      const overshoot = 1 + Math.sin(t * Math.PI) * 0.13 * (1 - t);
      anim.mesh.scale.setScalar(Math.max(0.05, t * overshoot));
      if (anim.progress >= 1) {
        anim.mesh.scale.setScalar(1);
        this.popAnimations.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    window.removeEventListener('resize', this.handleResize);

    this.controls.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry?.dispose();
      }
    });

    this.materials.dispose();
    this.textures.dispose();
    this.extraTextures.forEach((t) => t.dispose());
    this.partitionWalls.forEach((m) => m.dispose());
    this.ghostValidMat.dispose();
    this.ghostInvalidMat.dispose();
    this.ghostFootprintValidMat.dispose();
    this.ghostFootprintInvalidMat.dispose();
    this.eraseHighlightMat.dispose();
    if (this.envRT) this.envRT.dispose();

    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
