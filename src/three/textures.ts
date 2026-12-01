import * as THREE from 'three';

export interface TextureBundle {
  concreteFloor: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  asphaltYard: THREE.CanvasTexture;
  hazardStripe: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  fabricWeave: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  wireMesh: THREE.CanvasTexture;
  barcodeLabel: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function configureDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  // Data maps (bump/roughness) stay linear (NoColorSpace)
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer,
): TextureBundle {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const created: THREE.Texture[] = [];

  // 1. Industrial polished epoxy-concrete floor (albedo + bump)
  const concreteCanvas = document.createElement('canvas');
  concreteCanvas.width = 512;
  concreteCanvas.height = 512;
  const cCtx = concreteCanvas.getContext('2d')!;
  cCtx.fillStyle = '#d4dbe3';
  cCtx.fillRect(0, 0, 512, 512);

  // Subtle trowel tonal patches
  for (let i = 0; i < 42; i++) {
    const px = (i * 137) % 512;
    const py = (i * 89) % 512;
    const rad = 28 + (i % 5) * 16;
    const g = cCtx.createRadialGradient(px, py, 2, px, py, rad);
    g.addColorStop(
      0,
      i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(71,85,105,0.06)',
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = g;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  // Fine aggregate speckle
  for (let i = 0; i < 4200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53 + Math.floor(i / 5)) % 512;
    cCtx.fillStyle =
      i % 2 === 0 ? 'rgba(71,85,105,0.07)' : 'rgba(255,255,255,0.09)';
    cCtx.fillRect(x, y, 2, 2);
  }
  // Concrete slab expansion joints
  cCtx.strokeStyle = 'rgba(51, 65, 85, 0.24)';
  cCtx.lineWidth = 3;
  for (let p = 0; p <= 512; p += 128) {
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, 512);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, p);
    cCtx.lineTo(512, p);
    cCtx.stroke();
  }
  const concreteFloor = configureColorTexture(concreteCanvas, maxAniso, 13, 6);
  created.push(concreteFloor);

  // Concrete bump map (recessed joints)
  const concreteBumpCanvas = document.createElement('canvas');
  concreteBumpCanvas.width = 256;
  concreteBumpCanvas.height = 256;
  const cbCtx = concreteBumpCanvas.getContext('2d')!;
  cbCtx.fillStyle = '#c8c8c8';
  cbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const x = (i * 61) % 256;
    const y = (i * 37) % 256;
    cbCtx.fillStyle = i % 2 === 0 ? '#b2b2b2' : '#dadada';
    cbCtx.fillRect(x, y, 2, 2);
  }
  cbCtx.strokeStyle = '#383838';
  cbCtx.lineWidth = 3;
  for (let p = 0; p <= 256; p += 64) {
    cbCtx.beginPath();
    cbCtx.moveTo(p, 0);
    cbCtx.lineTo(p, 256);
    cbCtx.stroke();
    cbCtx.beginPath();
    cbCtx.moveTo(0, p);
    cbCtx.lineTo(256, p);
    cbCtx.stroke();
  }
  const concreteBump = configureDataTexture(concreteBumpCanvas, maxAniso, 13, 6);
  created.push(concreteBump);

  // 2. Outdoor industrial asphalt apron
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = 256;
  asphaltCanvas.height = 256;
  const aCtx = asphaltCanvas.getContext('2d')!;
  aCtx.fillStyle = '#334155';
  aCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const x = (i * 73) % 256;
    const y = (i * 41 + Math.floor(i / 3)) % 256;
    aCtx.fillStyle =
      i % 3 === 0 ? 'rgba(15, 23, 42, 0.28)' : 'rgba(148, 163, 184, 0.14)';
    aCtx.fillRect(x, y, 2, 2);
  }
  const asphaltYard = configureColorTexture(asphaltCanvas, maxAniso, 20, 14);
  created.push(asphaltYard);

  // 3. Yellow & dark charcoal safety hazard stripes
  const hazardCanvas = document.createElement('canvas');
  hazardCanvas.width = 256;
  hazardCanvas.height = 64;
  const hCtx = hazardCanvas.getContext('2d')!;
  hCtx.fillStyle = '#eab308';
  hCtx.fillRect(0, 0, 256, 64);
  hCtx.fillStyle = '#1e293b';
  for (let x = -64; x < 320; x += 48) {
    hCtx.beginPath();
    hCtx.moveTo(x, 64);
    hCtx.lineTo(x + 22, 64);
    hCtx.lineTo(x + 54, 0);
    hCtx.lineTo(x + 32, 0);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazardStripe = configureColorTexture(hazardCanvas, maxAniso, 6, 1);
  created.push(hazardStripe);

  // 4. Warm rich wood grain (albedo + bump)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;
  const wCtx = woodCanvas.getContext('2d')!;
  wCtx.fillStyle = '#be824d';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 0.5 + 0.5;
    const alpha = 0.08 + wave * 0.12;
    wCtx.fillStyle =
      y % 4 === 0 ? `rgba(68,34,12,${alpha})` : `rgba(235,186,130,${alpha})`;
    wCtx.fillRect(0, y, 256, 2);
  }
  const woodGrain = configureColorTexture(woodCanvas, maxAniso, 1, 1);
  created.push(woodGrain);

  const woodBumpCanvas = document.createElement('canvas');
  woodBumpCanvas.width = 256;
  woodBumpCanvas.height = 256;
  const wbCtx = woodBumpCanvas.getContext('2d')!;
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = Math.floor(110 + Math.sin(y * 0.35) * 35);
    wbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    wbCtx.fillRect(0, y, 256, 2);
  }
  const woodBump = configureDataTexture(woodBumpCanvas, maxAniso, 1, 1);
  created.push(woodBump);

  // 5. Fine upholstery fabric weave
  const fabCanvas = document.createElement('canvas');
  fabCanvas.width = 128;
  fabCanvas.height = 128;
  const fCtx = fabCanvas.getContext('2d')!;
  fCtx.fillStyle = '#ffffff';
  fCtx.fillRect(0, 0, 128, 128);
  fCtx.fillStyle = 'rgba(15, 23, 42, 0.11)';
  for (let y = 0; y < 128; y += 4) {
    for (let x = y % 8 === 0 ? 0 : 2; x < 128; x += 4) {
      fCtx.fillRect(x, y, 2, 2);
    }
  }
  const fabricWeave = configureColorTexture(fabCanvas, maxAniso, 3, 3);
  created.push(fabricWeave);

  // 6. Corrugated industrial metal wall siding bump map
  const corrCanvas = document.createElement('canvas');
  corrCanvas.width = 256;
  corrCanvas.height = 64;
  const coCtx = corrCanvas.getContext('2d')!;
  for (let x = 0; x < 256; x++) {
    const v = Math.floor(128 + Math.sin((x / 256) * Math.PI * 16) * 95);
    coCtx.fillStyle = `rgb(${v},${v},${v})`;
    coCtx.fillRect(x, 0, 1, 64);
  }
  const corrugatedBump = configureDataTexture(corrCanvas, maxAniso, 10, 1);
  created.push(corrugatedBump);

  // 7. Warehouse restricted-access diamond wire mesh texture
  const meshCanvas = document.createElement('canvas');
  meshCanvas.width = 128;
  meshCanvas.height = 128;
  const mCtx = meshCanvas.getContext('2d')!;
  mCtx.clearRect(0, 0, 128, 128);
  mCtx.strokeStyle = 'rgba(148, 163, 184, 0.78)';
  mCtx.lineWidth = 3;
  for (let i = -128; i < 256; i += 24) {
    mCtx.beginPath();
    mCtx.moveTo(i, 0);
    mCtx.lineTo(i + 128, 128);
    mCtx.stroke();
    mCtx.beginPath();
    mCtx.moveTo(i + 128, 0);
    mCtx.lineTo(i, 128);
    mCtx.stroke();
  }
  const wireMesh = configureColorTexture(meshCanvas, maxAniso, 4, 2);
  created.push(wireMesh);

  // 8. Barcode shipping / batch label
  const barCanvas = document.createElement('canvas');
  barCanvas.width = 128;
  barCanvas.height = 64;
  const bCtx = barCanvas.getContext('2d')!;
  bCtx.fillStyle = '#f8fafc';
  bCtx.fillRect(0, 0, 128, 64);
  bCtx.fillStyle = '#0f172a';
  bCtx.fillRect(8, 8, 112, 8);
  for (let x = 10; x < 116; x += 6) {
    const w = (x * 7) % 5 === 0 ? 4 : 2;
    bCtx.fillRect(x, 22, w, 28);
  }
  bCtx.fillStyle = '#d97706';
  bCtx.fillRect(8, 54, 112, 4);
  const barcodeLabel = configureColorTexture(barCanvas, maxAniso, 1, 1);
  created.push(barcodeLabel);

  // 9. Soft radial contact shadow decal
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.58)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;
  created.push(contactShadow);

  return {
    concreteFloor,
    concreteBump,
    asphaltYard,
    hazardStripe,
    woodGrain,
    woodBump,
    fabricWeave,
    corrugatedBump,
    wireMesh,
    barcodeLabel,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}

// Architectural floor zone stencil plaque
export function createZonePlaqueTexture(
  code: string,
  title: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(8, 14, 496, 100, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(8, 14, 496, 12, [14, 14, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, 256, 58);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 256, 95);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

// Illuminated architectural signboard (Factory header, Receiving Bay, Shipping Bay)
export function createIlluminatedSignTexture(
  topText: string,
  mainText: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = accentHex;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(topText, 256, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(mainText, 256, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

// Crisp floating audit checkpoint badge
export function createCheckpointBadgeTexture(
  code: string,
  bgHex: string,
  completed: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 192, 96);

  ctx.fillStyle = completed ? '#059669' : bgHex;
  ctx.beginPath();
  ctx.roundRect(12, 12, 168, 66, 16);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(12, 12, 168, 66, 16);
  ctx.stroke();

  ctx.fillStyle = completed ? '#059669' : bgHex;
  ctx.beginPath();
  ctx.moveTo(82, 76);
  ctx.lineTo(110, 76);
  ctx.lineTo(96, 92);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(completed ? `✓ ${code}` : code, 96, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
