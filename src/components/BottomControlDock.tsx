import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eraser,
  FastForward,
  FileCode2,
  Hammer,
  Layers,
  LayoutGrid,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sun,
  Sunrise,
  Trash2,
  Undo2,
  Workflow,
} from 'lucide-react';
import { BUILDER_CATALOG, CAMERA_PRESETS } from '../data/auditData';
import {
  AppMode,
  BuilderAssetType,
  BuilderCategory,
  BuilderTool,
  CutawayMode,
  LightingPreset,
  ZoneId,
} from '../types/factory';

interface BottomControlDockProps {
  mode: AppMode;
  collapsed: boolean;
  onToggleCollapse: () => void;
  // Scene atmosphere & cutaway controls
  lighting: LightingPreset;
  onChangeLighting: (preset: LightingPreset) => void;
  cutaway: CutawayMode;
  onChangeCutaway: (cutaway: CutawayMode) => void;
  showFlow: boolean;
  onToggleFlow: () => void;
  onOrbitStep: (dir: -1 | 1) => void;
  onCaptureSnapshot: () => void;
  onDownloadSingleHtml: () => void;
  // Audit mode props
  activeZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
  simSpeed: number;
  onChangeSimSpeed: (speed: number) => void;
  onResetCamera: () => void;
  // Builder mode props
  builderTool: BuilderTool;
  onChangeBuilderTool: (tool: BuilderTool) => void;
  selectedAsset: BuilderAssetType;
  onSelectAsset: (asset: BuilderAssetType) => void;
  rotationY: number;
  onRotate: () => void;
  placedCount: number;
  onApplyPreset: () => void;
  onUndo: () => void;
  onClearBuilder: () => void;
}

const CATEGORIES: { id: BuilderCategory | 'semua'; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'gudang', label: 'Gudang' },
  { id: 'produksi', label: 'Produksi' },
  { id: 'logistik', label: 'Logistik' },
  { id: 'fasilitas', label: 'Fasilitas' },
];

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  mode,
  collapsed,
  onToggleCollapse,
  lighting,
  onChangeLighting,
  cutaway,
  onChangeCutaway,
  showFlow,
  onToggleFlow,
  onOrbitStep,
  onCaptureSnapshot,
  onDownloadSingleHtml,
  activeZone,
  onSelectZone,
  simSpeed,
  onChangeSimSpeed,
  onResetCamera,
  builderTool,
  onChangeBuilderTool,
  selectedAsset,
  onSelectAsset,
  rotationY,
  onRotate,
  placedCount,
  onApplyPreset,
  onUndo,
  onClearBuilder,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<
    BuilderCategory | 'semua'
  >('semua');

  const filteredCatalog =
    categoryFilter === 'semua'
      ? BUILDER_CATALOG
      : BUILDER_CATALOG.filter((item) => item.category === categoryFilter);

  const cycleCutaway = () => {
    const order: CutawayMode[] = ['truss', 'open', 'xray'];
    const next = order[(order.indexOf(cutaway) + 1) % order.length];
    onChangeCutaway(next);
  };

  const cutawayLabel =
    cutaway === 'truss'
      ? 'Atap Rangka'
      : cutaway === 'open'
        ? 'Atap Terbuka'
        : 'Dinding X-Ray';

  return (
    <div
      className="fixed bottom-4 left-1/2 z-20 flex flex-col items-center pointer-events-none transition-transform duration-200 ease-out"
      style={{
        width: 'min(960px, 95vw)',
        transform: collapsed
          ? 'translateX(-50%) translateY(calc(100% - 28px))'
          : 'translateX(-50%) translateY(0)',
      }}
    >
      {/* Collapse / Expand Handle (Zen Mode Toggle) */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-[#0f172a]/[0.95] text-slate-300 hover:text-white border border-b-0 border-slate-700/80 text-xs font-medium cursor-pointer transition-colors"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Tampilkan Kontrol (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Sembunyikan Kontrol (H)</span>
          </>
        )}
      </button>

      {/* Main Solid/RGBA Dock Container (Never uses backdrop-filter over WebGL) */}
      <div className="pointer-events-auto w-full rounded-xl bg-[#0f172a]/[0.95] border border-slate-700/80 shadow-2xl px-4 py-3 text-slate-100 space-y-2.5">
        {/* Shared Architectural Environment Strip: Lighting, Cutaway, Flow, Isometric Rotate Q/E, Snapshot */}
        <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-slate-800/90">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Day / Sunset / Night Shift Lighting Switcher */}
            <div className="flex items-center bg-slate-800/90 rounded-md p-0.5 border border-slate-700/70">
              <button
                type="button"
                onClick={() => onChangeLighting('day')}
                title="Pencahayaan Pagi Studio"
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  lighting === 'day'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Pagi</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeLighting('sunset')}
                title="Pencahayaan Senja (Golden Hour)"
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  lighting === 'sunset'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sunrise className="w-3 h-3" />
                <span>Senja</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeLighting('night')}
                title="Shift Malam Industri (Lampu Pabrik & Forklift)"
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  lighting === 'night'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>Malam</span>
              </button>
            </div>

            {/* Cutaway Roof / X-Ray Wall Cycle */}
            <button
              type="button"
              onClick={cycleCutaway}
              title="Ubah Tampilan Rangka Atap & Dinding X-Ray"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-sky-400" />
              <span>{cutawayLabel}</span>
            </button>

            {/* 3D Material Flow Pipeline Toggle */}
            <button
              type="button"
              onClick={onToggleFlow}
              title="Tampilkan / Sembunyikan Garis Alur Produksi 3D"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                showFlow
                  ? 'bg-sky-950/90 border-sky-500/70 text-sky-200'
                  : 'bg-slate-800/90 border-slate-700/70 text-slate-400 hover:text-white'
              }`}
            >
              <Workflow className="w-3.5 h-3.5" />
              <span>Alur 3D</span>
            </button>
          </div>

          {/* Right Utilities: Q/E Isometric Camera Rotate, Reset, Screenshot */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center bg-slate-800/90 rounded-md p-0.5 border border-slate-700/70">
              <button
                type="button"
                onClick={() => onOrbitStep(-1)}
                title="Putar Sudut Isometrik Kiri 45° (Tombol Q)"
                className="px-2 py-1 rounded text-[11px] font-mono-num text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Q ↺
              </button>
              <button
                type="button"
                onClick={() => onOrbitStep(1)}
                title="Putar Sudut Isometrik Kanan 45° (Tombol E)"
                className="px-2 py-1 rounded text-[11px] font-mono-num text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer transition-colors"
              >
                E ↻
              </button>
            </div>

            <button
              type="button"
              onClick={onResetCamera}
              title="Reset Sudut Kamera Isometrik"
              className="p-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/70 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onCaptureSnapshot}
              title="Simpan Gambar Diorama PNG"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">PNG</span>
            </button>

            <button
              type="button"
              onClick={onDownloadSingleHtml}
              title="Unduh Aplikasi sebagai 1 File Single HTML"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">HTML</span>
            </button>
          </div>
        </div>

        {/* Mode-Specific Controls */}
        {mode === 'audit' ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1 overflow-x-auto catalog-scroll pb-0.5">
                {CAMERA_PRESETS.map((preset, index) => {
                  const isActive = activeZone === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectZone(preset.id)}
                      title={preset.description}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      <span className="font-mono-num opacity-70 mr-1">
                        {index + 1}.
                      </span>
                      {preset.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Flow Simulation Speed */}
              <div className="flex items-center bg-slate-800/90 rounded-md p-0.5 border border-slate-700/70 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeSimSpeed(simSpeed === 0 ? 1 : 0)}
                  title={
                    simSpeed === 0
                      ? 'Lanjutkan Animasi Pabrik'
                      : 'Jeda Animasi Pabrik'
                  }
                  className={`p-1.5 rounded text-xs cursor-pointer transition-colors ${
                    simSpeed === 0
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {simSpeed === 0 ? (
                    <Play className="w-3.5 h-3.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSimSpeed(simSpeed === 2 ? 1 : 2)}
                  title="Kecepatan Animasi 2x"
                  className={`px-2 py-1 rounded text-xs font-mono-num cursor-pointer transition-colors flex items-center gap-1 ${
                    simSpeed === 2
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <FastForward className="w-3 h-3" />
                  <span>2x</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
              <div className="flex items-center gap-4 flex-wrap">
                <span>
                  <strong className="text-amber-400 font-mono-num">SO</strong>{' '}
                  Stock Opname
                </span>
                <span>
                  <strong className="text-rose-400 font-mono-num">CO</strong>{' '}
                  Uji Cut-Off 31 Des
                </span>
                <span>
                  <strong className="text-blue-400 font-mono-num">AT</strong>{' '}
                  Audit Trail Dokumen
                </span>
              </div>
              <span className="hidden md:inline text-slate-500">
                Klik penanda 3D di pabrik untuk membuka Kertas Kerja Audit
              </span>
            </div>
          </div>
        ) : (
          /* ISOMETRIC BUILDER MODE CONTROLS */
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-800/90 rounded-md p-0.5 border border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => onChangeBuilderTool('place')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      builderTool === 'place'
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Hammer className="w-3.5 h-3.5" />
                    <span>Pasang</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeBuilderTool('erase')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      builderTool === 'erase'
                        ? 'bg-rose-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="hidden md:flex items-center gap-1 bg-slate-800/60 rounded-md p-0.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`px-2 py-1 rounded text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        categoryFilter === cat.id
                          ? 'bg-slate-700 text-white font-medium'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onApplyPreset}
                  title="Tambahkan Preset Ekspansi Lini Otomatis"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Preset Ekspansi</span>
                </button>

                <button
                  type="button"
                  onClick={onRotate}
                  title="Putar Objek 90° (Tombol R)"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-mono-num">{rotationY * 90}°</span>
                </button>

                <button
                  type="button"
                  onClick={onUndo}
                  disabled={placedCount === 0}
                  title="Batalkan Objek Terakhir"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 border border-slate-700/70 text-xs font-medium cursor-pointer transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Undo</span>
                </button>

                <button
                  type="button"
                  onClick={onClearBuilder}
                  disabled={placedCount === 0}
                  title="Hapus Semua Objek Tambahan"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-rose-950/90 hover:text-rose-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 border border-slate-700/70 text-xs font-medium cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="font-mono-num">{placedCount}</span>
                </button>
              </div>
            </div>

            {/* Horizontal 16-Asset Modular Catalog */}
            <div className="flex items-center gap-2 overflow-x-auto catalog-scroll pb-1">
              {filteredCatalog.map((item) => {
                const isSelected =
                  builderTool === 'place' && selectedAsset === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      onChangeBuilderTool('place');
                      onSelectAsset(item.type);
                    }}
                    className={`flex flex-col items-start text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer shrink-0 w-36 ${
                      isSelected
                        ? 'bg-slate-800 border-amber-400 text-white'
                        : 'bg-slate-900/90 border-slate-700/70 text-slate-300 hover:border-slate-500 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-0.5">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: item.accentHex }}
                      />
                      <span className="text-[10px] font-mono-num text-slate-400">
                        {item.footprint[0]}×{item.footprint[1]}
                      </span>
                    </div>
                    <span className="text-xs font-semibold truncate w-full">
                      {item.name}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate w-full">
                      {item.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
