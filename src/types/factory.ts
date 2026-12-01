export type AppScreen = 'title' | 'playing';
export type AppMode = 'audit' | 'builder';
export type BuilderTool = 'place' | 'erase';

export type LightingPreset = 'day' | 'sunset' | 'night';
export type CutawayMode = 'open' | 'truss' | 'xray';

export type ZoneId =
  | 'overview'
  | 'raw_warehouse'
  | 'dept_cutting'
  | 'dept_assembly'
  | 'wip_warehouse'
  | 'dept_upholstery'
  | 'fg_warehouse';

export type AuditProcedureType = 'stock_opname' | 'cut_off' | 'audit_trail';

export interface DocumentRow {
  label: string;
  value: string;
  highlight?: 'normal' | 'warning' | 'verified';
}

export interface AuditDocumentSample {
  docNumber: string;
  docTitle: string;
  date: string;
  department: string;
  authorizedBy: string;
  statusNote: string;
  rows: DocumentRow[];
}

export interface AuditOption {
  id: string;
  label: string;
  detail: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AuditCheckpoint {
  id: string;
  code: string;
  zoneId: Exclude<ZoneId, 'overview'>;
  zoneName: string;
  procedure: AuditProcedureType;
  procedureLabel: string;
  title: string;
  subtitle: string;
  worldPos: [number, number, number];
  physicalCountLabel?: string;
  physicalCountValue?: string;
  bookCountLabel?: string;
  bookCountValue?: string;
  scenarioBrief: string;
  document: AuditDocumentSample;
  question: string;
  options: AuditOption[];
  points: number;
}

export interface AuditAnswerRecord {
  checkpointId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  answeredAt: number;
}

export type BuilderAssetType =
  | 'timber_rack'
  | 'fabric_rack'
  | 'cutting_machine'
  | 'assembly_bench'
  | 'spray_booth'
  | 'upholstery_station'
  | 'conveyor_belt'
  | 'dust_collector'
  | 'wip_pallet'
  | 'finished_sofa_pallet'
  | 'admin_desk'
  | 'forklift_static'
  | 'safety_barrier'
  | 'shipping_crate'
  | 'street_lamp'
  | 'potted_tree';

export type BuilderCategory = 'gudang' | 'produksi' | 'logistik' | 'fasilitas';

export interface BuilderCatalogItem {
  type: BuilderAssetType;
  name: string;
  category: BuilderCategory;
  footprint: [number, number]; // grid cells (width, depth)
  description: string;
  accentHex: string;
}

export interface PlacedBuilderItem {
  id: string;
  type: BuilderAssetType;
  gridX: number;
  gridZ: number;
  rotationY: number; // 0, 1, 2, 3 (multiples of 90 deg)
}

export interface CameraPreset {
  id: ZoneId;
  label: string;
  shortLabel: string;
  target: [number, number, number];
  zoom: number;
  description: string;
}

export interface HoveredObjectInfo {
  kind: 'checkpoint' | 'builder_item' | 'grid_cell';
  id: string;
  title: string;
  subtitle: string;
  screenX: number;
  screenY: number;
}
