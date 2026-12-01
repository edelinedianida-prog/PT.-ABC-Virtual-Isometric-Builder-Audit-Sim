import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  ClipboardCheck,
  FileSpreadsheet,
  Home,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { AuditModal } from './components/AuditModal';
import { AuditReportModal } from './components/AuditReportModal';
import { BottomControlDock } from './components/BottomControlDock';
import { TitleScreen } from './components/TitleScreen';
import {
  AUDIT_CHECKPOINTS,
  CAMERA_PRESETS,
  EXPANSION_PRESET_ITEMS,
} from './data/auditData';
import { FactoryScene } from './three/FactoryScene';
import {
  AppMode,
  AppScreen,
  AuditAnswerRecord,
  AuditCheckpoint,
  BuilderAssetType,
  BuilderTool,
  CutawayMode,
  HoveredObjectInfo,
  LightingPreset,
  PlacedBuilderItem,
  ZoneId,
} from './types/factory';

const STORAGE_BUILDER_KEY = 'pt_abc_iso_builder_items_v1';
const STORAGE_AUDIT_KEY = 'pt_abc_audit_answers_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<FactoryScene | null>(null);

  const [screen, setScreen] = useState<AppScreen>('title');
  const [mode, setMode] = useState<AppMode>('audit');
  const [activeZone, setActiveZone] = useState<ZoneId>('overview');
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  // Advanced architectural view states
  const [lighting, setLighting] = useState<LightingPreset>('day');
  const [cutaway, setCutaway] = useState<CutawayMode>('truss');
  const [showFlow, setShowFlow] = useState<boolean>(true);

  // Audit state
  const [answers, setAnswers] = useState<Record<string, AuditAnswerRecord>>(() =>
    loadStoredJson<Record<string, AuditAnswerRecord>>(STORAGE_AUDIT_KEY, {}),
  );
  const [activeCheckpoint, setActiveCheckpoint] =
    useState<AuditCheckpoint | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  // Isometric Builder state
  const [builderTool, setBuilderTool] = useState<BuilderTool>('place');
  const [selectedAsset, setSelectedAsset] =
    useState<BuilderAssetType>('timber_rack');
  const [rotationY, setRotationY] = useState<number>(0);
  const [placedItems, setPlacedItems] = useState<PlacedBuilderItem[]>(() =>
    loadStoredJson<PlacedBuilderItem[]>(STORAGE_BUILDER_KEY, []),
  );

  // Lightweight 3D hover tooltip
  const [hoveredInfo, setHoveredInfo] = useState<HoveredObjectInfo | null>(null);

  // Stable callback ref so Three.js mounts strictly ONCE
  const callbacksRef = useRef({
    onSelectCheckpoint: (cp: AuditCheckpoint) => {
      soundEngine.playInspect();
      setActiveCheckpoint(cp);
    },
    onPlaceBuilderItem: (item: Omit<PlacedBuilderItem, 'id'>) => {
      soundEngine.playPlace();
      setPlacedItems((prev) => [
        ...prev,
        {
          ...item,
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ]);
    },
    onEraseBuilderItem: (id: string) => {
      soundEngine.playErase();
      setPlacedItems((prev) => prev.filter((i) => i.id !== id));
    },
    onHoverChange: (info: HoveredObjectInfo | null) => {
      setHoveredInfo(info);
    },
  });

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const factoryScene = new FactoryScene(mountEl, {
      onSelectCheckpoint: (cp) => callbacksRef.current.onSelectCheckpoint(cp),
      onPlaceBuilderItem: (item) =>
        callbacksRef.current.onPlaceBuilderItem(item),
      onEraseBuilderItem: (id) => callbacksRef.current.onEraseBuilderItem(id),
      onHoverChange: (info) => callbacksRef.current.onHoverChange(info),
    });

    sceneRef.current = factoryScene;

    return () => {
      factoryScene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Persist builder & audit progress
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_BUILDER_KEY,
        JSON.stringify(placedItems),
      );
    } catch {
      // Ignore storage quota errors
    }
    sceneRef.current?.syncPlacedItems(placedItems);
  }, [placedItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_AUDIT_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage quota errors
    }
    sceneRef.current?.setCompletedCheckpoints(new Set(Object.keys(answers)));
  }, [answers]);

  // Sync interactive states to Three.js engine
  useEffect(() => {
    sceneRef.current?.setTitleScreen(screen === 'title');
  }, [screen]);

  useEffect(() => {
    sceneRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    sceneRef.current?.setSimSpeed(simSpeed);
  }, [simSpeed]);

  useEffect(() => {
    sceneRef.current?.setLightingPreset(lighting);
  }, [lighting]);

  useEffect(() => {
    sceneRef.current?.setCutawayMode(cutaway);
  }, [cutaway]);

  useEffect(() => {
    sceneRef.current?.setShowFlowOverlay(showFlow);
  }, [showFlow]);

  useEffect(() => {
    sceneRef.current?.setBuilderConfig(builderTool, selectedAsset, rotationY);
  }, [builderTool, selectedAsset, rotationY]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  const handleStart = useCallback((initialMode: AppMode) => {
    soundEngine.playUiClick();
    setMode(initialMode);
    setScreen('playing');
    setActiveZone('overview');
  }, []);

  const handleSelectZone = useCallback((zone: ZoneId) => {
    soundEngine.playUiClick();
    setActiveZone(zone);
    sceneRef.current?.flyToZone(zone);
  }, []);

  const handleResetCamera = useCallback(() => {
    soundEngine.playUiClick();
    setActiveZone('overview');
    sceneRef.current?.resetCameraView();
  }, []);

  const handleOrbitStep = useCallback((dir: -1 | 1) => {
    soundEngine.playRotate();
    sceneRef.current?.rotateCameraByStep(dir);
  }, []);

  const handleCaptureSnapshot = useCallback(() => {
    const dataUrl = sceneRef.current?.captureScreenshot();
    if (!dataUrl) return;
    soundEngine.playInspect();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `pt-abc-isometric-${lighting}-${Date.now()}.png`;
    a.click();
  }, [lighting]);

  const handleDownloadSingleHtml = useCallback(async () => {
    soundEngine.playInspect();
    try {
      let res = await fetch('./pt-abc-isometric-single.html');
      if (!res.ok) {
        res = await fetch('./index.html');
      }
      if (!res.ok) return;
      const htmlText = await res.text();
      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pt-abc-isometric-single.html';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: save current document HTML if already running standalone
      const blob = new Blob([`<!doctype html>\n${document.documentElement.outerHTML}`], {
        type: 'text/html;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pt-abc-isometric-single.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  }, []);

  const handleRotateBuilder = useCallback(() => {
    soundEngine.playRotate();
    setRotationY((prev) => (prev + 1) % 4);
  }, []);

  const handleApplyPreset = useCallback(() => {
    soundEngine.playPlace();
    setPlacedItems((prev) => {
      const existingCoords = new Set(
        prev.map((p) => `${p.gridX},${p.gridZ}`),
      );
      const additions: PlacedBuilderItem[] = [];
      EXPANSION_PRESET_ITEMS.forEach((item, idx) => {
        const key = `${item.gridX},${item.gridZ}`;
        if (!existingCoords.has(key)) {
          existingCoords.add(key);
          additions.push({
            ...item,
            id: `preset-${Date.now()}-${idx}`,
          });
        }
      });
      return [...prev, ...additions];
    });
  }, []);

  const handleUndoBuilder = useCallback(() => {
    soundEngine.playErase();
    setPlacedItems((prev) => prev.slice(0, -1));
  }, []);

  const handleClearBuilder = useCallback(() => {
    soundEngine.playErase();
    setPlacedItems([]);
  }, []);

  const handleSubmitAnswer = useCallback(
    (checkpointId: string, optionId: string) => {
      const cp = AUDIT_CHECKPOINTS.find((c) => c.id === checkpointId);
      if (!cp) return;
      const opt = cp.options.find((o) => o.id === optionId);
      if (!opt) return;

      if (opt.isCorrect) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playIncorrect();
      }

      setAnswers((prev) => ({
        ...prev,
        [checkpointId]: {
          checkpointId,
          selectedOptionId: optionId,
          isCorrect: opt.isCorrect,
          pointsEarned: opt.isCorrect ? cp.points : 0,
          answeredAt: Date.now(),
        },
      }));
    },
    [],
  );

  const handleJumpToCheckpoint = useCallback((cp: AuditCheckpoint) => {
    soundEngine.playInspect();
    setReportOpen(false);
    setMode('audit');
    setActiveZone(cp.zoneId);
    sceneRef.current?.flyToZone(cp.zoneId);
    setActiveCheckpoint(cp);
  }, []);

  const handleResetAudit = useCallback(() => {
    soundEngine.playUiClick();
    setAnswers({});
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart('audit');
        }
        return;
      }

      if (e.key === 'Escape') {
        if (activeCheckpoint) {
          setActiveCheckpoint(null);
          return;
        }
        if (reportOpen) {
          setReportOpen(false);
          return;
        }
      }

      if (activeCheckpoint || reportOpen) return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'q' || e.key === 'Q') {
        handleOrbitStep(-1);
      } else if (e.key === 'e' || e.key === 'E') {
        handleOrbitStep(1);
      } else if ((e.key === 'r' || e.key === 'R') && mode === 'builder') {
        handleRotateBuilder();
      } else if (e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1;
        if (CAMERA_PRESETS[idx]) {
          handleSelectZone(CAMERA_PRESETS[idx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    activeCheckpoint,
    reportOpen,
    mode,
    handleStart,
    handleOrbitStep,
    handleRotateBuilder,
    handleSelectZone,
  ]);

  const completedCount = Object.keys(answers).length;
  const totalScore = useMemo(
    () => Object.values(answers).reduce((sum, a) => sum + a.pointsEarned, 0),
    [answers],
  );
  const maxScore = useMemo(
    () => AUDIT_CHECKPOINTS.reduce((sum, cp) => sum + cp.points, 0),
    [],
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#131c2b]">
      {/* Isolated Full-Bleed Three.js Isometric WebGL Viewport */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="Simulasi Pabrik Isometrik 3D PT. ABC"
      />

      {/* Title Screen Game Shell */}
      {screen === 'title' && (
        <TitleScreen
          onStart={handleStart}
          completedCount={completedCount}
          totalCheckpoints={AUDIT_CHECKPOINTS.length}
        />
      )}

      {/* Playing Mode Perimeter HUD */}
      {screen === 'playing' && (
        <>
          <div className="fixed top-4 left-4 right-4 z-20 flex items-center justify-between gap-3 pointer-events-none">
            {/* Top-Left Brand + Mode Switcher */}
            <div className="flex items-center gap-2.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setScreen('title');
                }}
                title="Kembali ke Layar Awal"
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0f172a]/[0.95] hover:bg-slate-800 border border-slate-700/80 text-white cursor-pointer transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-display text-xs font-bold tracking-tight whitespace-nowrap">
                  PT. ABC
                </span>
              </button>

              <div className="flex items-center p-1 rounded-lg bg-[#0f172a]/[0.95] border border-slate-700/80">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMode('audit');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    mode === 'audit'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Simulasi Audit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMode('builder');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    mode === 'builder'
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Isometric Builder</span>
                </button>
              </div>
            </div>

            {/* Top-Right Audit Progress, Kertas Kerja & Audio Toggle */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-lg bg-[#0f172a]/[0.95] border border-slate-700/80 text-xs text-slate-300 font-mono-num">
                <span>
                  Audit{' '}
                  <strong className="text-white">
                    {completedCount}/{AUDIT_CHECKPOINTS.length}
                  </strong>
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  Skor{' '}
                  <strong className="text-amber-400">
                    {totalScore}/{maxScore}
                  </strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playInspect();
                  setReportOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0f172a]/[0.95] hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-100 cursor-pointer transition-colors whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400" />
                <span>Kertas Kerja</span>
              </button>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Nyalakan Audio' : 'Matikan Audio'}
                title={muted ? 'Nyalakan Audio' : 'Matikan Audio'}
                className="p-2 rounded-lg bg-[#0f172a]/[0.95] hover:bg-slate-800 border border-slate-700/80 text-slate-200 cursor-pointer transition-colors"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-400" />
                )}
              </button>
            </div>
          </div>

          {/* Lightweight 3D Hover Tooltip */}
          {hoveredInfo && !activeCheckpoint && !reportOpen && (
            <div
              className="fixed z-20 pointer-events-none px-3 py-2 rounded-lg bg-[#0f172a]/[0.95] border border-slate-600/80 shadow-xl max-w-xs"
              style={{
                left: Math.min(
                  Math.max(hoveredInfo.screenX, 110),
                  window.innerWidth - 140,
                ),
                top: Math.max(hoveredInfo.screenY - 22, 68),
                transform: 'translate(-50%, -100%)',
              }}
            >
              <div className="text-xs font-semibold text-white truncate">
                {hoveredInfo.title}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {hoveredInfo.subtitle}
              </div>
            </div>
          )}

          {/* Unified Collapsible Bottom Control Dock */}
          <BottomControlDock
            mode={mode}
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((c) => !c)}
            lighting={lighting}
            onChangeLighting={(p) => {
              soundEngine.playUiClick();
              setLighting(p);
            }}
            cutaway={cutaway}
            onChangeCutaway={(c) => {
              soundEngine.playUiClick();
              setCutaway(c);
            }}
            showFlow={showFlow}
            onToggleFlow={() => {
              soundEngine.playUiClick();
              setShowFlow((f) => !f);
            }}
            onOrbitStep={handleOrbitStep}
            onCaptureSnapshot={handleCaptureSnapshot}
            onDownloadSingleHtml={handleDownloadSingleHtml}
            activeZone={activeZone}
            onSelectZone={handleSelectZone}
            simSpeed={simSpeed}
            onChangeSimSpeed={setSimSpeed}
            onResetCamera={handleResetCamera}
            builderTool={builderTool}
            onChangeBuilderTool={setBuilderTool}
            selectedAsset={selectedAsset}
            onSelectAsset={setSelectedAsset}
            rotationY={rotationY}
            onRotate={handleRotateBuilder}
            placedCount={placedItems.length}
            onApplyPreset={handleApplyPreset}
            onUndo={handleUndoBuilder}
            onClearBuilder={handleClearBuilder}
          />
        </>
      )}

      {/* Interactive Audit Working Paper Modal */}
      {activeCheckpoint && (
        <AuditModal
          checkpoint={activeCheckpoint}
          existingAnswer={answers[activeCheckpoint.id]}
          onSubmitAnswer={handleSubmitAnswer}
          onClose={() => setActiveCheckpoint(null)}
        />
      )}

      {/* Final Audit Summary & Checklist Modal */}
      {reportOpen && (
        <AuditReportModal
          answers={answers}
          onJumpToCheckpoint={handleJumpToCheckpoint}
          onResetAudit={handleResetAudit}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}
