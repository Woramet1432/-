import { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  SlidersHorizontal,
  X,
  Download,
  Move,
  Lock,
  Link2,
  Undo2,
} from 'lucide-react';
import {
  PosterConfig,
  PosterDecorations,
  PosterThemeId,
  TableItem,
  ZoneKey,
} from './types';
import {
  INITIAL_DECORATIONS,
  INITIAL_POSTER_CONFIG,
  INITIAL_TABLES,
  POSTER_THEMES,
} from './data/seatingData';
import { PosterCanvas } from './components/PosterCanvas';
import { InspectorPanel, InspectorTab } from './components/InspectorPanel';
import { ShareModal } from './components/ShareModal';
import { MobileTableNudgeBar } from './components/MobileTableNudgeBar';
import { PlanSnapshot, readPlanFromUrlHash } from './utils/sharePlan';

const STORAGE_KEY = 'siam_steel_banquet_state_v1';

interface PersistedState {
  tables: TableItem[];
  themeId: PosterThemeId;
  config: PosterConfig;
  decorations: PosterDecorations;
}

function loadInitialState(): PersistedState & { loadedFromLink: boolean } {
  const fromLink = readPlanFromUrlHash();
  if (fromLink) {
    // Clear hash so future refreshes keep subsequent local edits
    try {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    } catch {
      // Ignore history API restrictions
    }
    return { ...fromLink, loadedFromLink: true };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        tables: INITIAL_TABLES,
        themeId: 'navy_gala',
        config: INITIAL_POSTER_CONFIG,
        decorations: INITIAL_DECORATIONS,
        loadedFromLink: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      tables: Array.isArray(parsed.tables) && parsed.tables.length > 0 ? parsed.tables : INITIAL_TABLES,
      themeId: parsed.themeId && POSTER_THEMES[parsed.themeId] ? parsed.themeId : 'navy_gala',
      config: { ...INITIAL_POSTER_CONFIG, ...(parsed.config || {}) },
      decorations: { ...INITIAL_DECORATIONS, ...(parsed.decorations || {}) },
      loadedFromLink: false,
    };
  } catch {
    return {
      tables: INITIAL_TABLES,
      themeId: 'navy_gala',
      config: INITIAL_POSTER_CONFIG,
      decorations: INITIAL_DECORATIONS,
      loadedFromLink: false,
    };
  }
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [tables, setTables] = useState<TableItem[]>(initial.tables);
  const [themeId, setThemeId] = useState<PosterThemeId>(initial.themeId);
  const [config, setConfig] = useState<PosterConfig>(initial.config);
  const [decorations, setDecorations] = useState<PosterDecorations>(initial.decorations);

  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [activeZoneFilter, setActiveZoneFilter] = useState<ZoneKey | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('design');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [dragEnabled, setDragEnabled] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [history, setHistory] = useState<TableItem[][]>([]);

  const [zoom, setZoom] = useState(0.76);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const pushHistory = (snapshot: TableItem[]) => {
    setHistory((prev) => [...prev.slice(-24), snapshot]);
  };

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previousTables = prev[prev.length - 1];
      setTables(previousTables);
      return prev.slice(0, -1);
    });
    showToast('ย้อนกลับตำแหน่ง/การแก้ไขก่อนหน้าแล้ว');
  };

  useEffect(() => {
    if (initial.loadedFromLink) {
      setExportNotice('โหลดผังจากลิงก์แชร์แล้ว แก้ไขเสร็จกด "แชร์ลิงก์" เพื่อส่งกลับได้เลย');
      const timer = window.setTimeout(() => setExportNotice(null), 4200);
      return () => window.clearTimeout(timer);
    }
  }, [initial.loadedFromLink]);

  const posterRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  // Persist user customizations locally
  useEffect(() => {
    try {
      const payload: PersistedState = { tables, themeId, config, decorations };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [tables, themeId, config, decorations]);

  // Fit poster comfortably inside viewport on initial load
  const handleFitScreen = () => {
    const el = viewportRef.current;
    if (!el) return;
    const pad = window.innerWidth < 640 ? 20 : 48;
    const availW = Math.max(el.clientWidth - pad, 300);
    const computed = Math.min(Math.max(availW / 920, 0.32), 0.92);
    setZoom(Number(computed.toFixed(2)));
  };

  useEffect(() => {
    handleFitScreen();
    window.addEventListener('resize', handleFitScreen);
    return () => window.removeEventListener('resize', handleFitScreen);
  }, []);

  // Native smooth two-finger pinch-to-zoom on mobile touchscreens
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    let startDist = 0;
    let startZoom = 1;

    const getDist = (t: TouchList) =>
      Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        startDist = getDist(e.touches);
        startZoom = zoomRef.current;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && startDist > 0) {
        e.preventDefault();
        const scaleRatio = getDist(e.touches) / startDist;
        const nextZoom = Math.min(1.5, Math.max(0.32, startZoom * scaleRatio));
        setZoom(Number(nextZoom.toFixed(2)));
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        startDist = 0;
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const theme = POSTER_THEMES[themeId];

  // Search matching table IDs
  const matchingIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matched = new Set<string>();
    for (const t of tables) {
      const haystack = `${t.displayNumber} ${t.label} ${t.zone}`.toLowerCase();
      if (haystack.includes(q)) {
        matched.add(t.id);
      }
    }
    return matched;
  }, [searchQuery, tables]);

  const handleSelectTable = (id: string) => {
    setSelectedTableId(id);
    setInspectorTab('table');
    // On mobile, show the sleek compact bottom nudge bar instead of covering the chart with a full drawer!
  };

  const handleToggleZoneFilter = (zone: ZoneKey) => {
    setActiveZoneFilter((prev) => (prev === zone ? null : zone));
  };

  const handleUpdateTable = (id: string, patch: Partial<TableItem>) => {
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleNudgeTable = (id: string, dx: number, dy: number) => {
    pushHistory(tables);
    setTables((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              offsetX: Math.round((t.offsetX ?? 0) + dx),
              offsetY: Math.round((t.offsetY ?? 0) + dy),
            }
          : t
      )
    );
  };

  const handleAddTable = (payload: {
    displayNumber: string;
    label: string;
    zone: ZoneKey;
    seats: number;
  }) => {
    pushHistory(tables);
    const occupied = new Set(
      tables
        .filter((t) => t.col >= 1 && t.col <= 6)
        .map((t) => `${t.row}-${t.col}`)
    );
    let targetRow = 9;
    let targetCol = 1;
    let found = false;
    for (let r = 9; r <= 24 && !found; r += 1) {
      for (let c = 1; c <= 6; c += 1) {
        if (!occupied.has(`${r}-${c}`)) {
          targetRow = r;
          targetCol = c;
          found = true;
          break;
        }
      }
    }

    const uniqueId = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newTable: TableItem = {
      id: uniqueId,
      displayNumber: payload.displayNumber,
      label: payload.label,
      zone: payload.zone,
      col: targetCol,
      row: targetRow,
      shape: 'circle',
      seats: payload.seats,
      offsetX: 0,
      offsetY: 0,
    };
    setTables((prev) => [...prev, newTable]);
    setSelectedTableId(uniqueId);
    showToast(`เพิ่มโต๊ะ ${payload.displayNumber} เรียบร้อยแล้ว`);
  };

  const handleDeleteTable = (id: string) => {
    pushHistory(tables);
    const target = tables.find((t) => t.id === id);
    setTables((prev) => prev.filter((t) => t.id !== id));
    if (selectedTableId === id) {
      setSelectedTableId(null);
    }
    showToast(`ลบโต๊ะ ${target?.displayNumber ?? ''} เรียบร้อยแล้ว`);
  };

  const handleMoveTable = (id: string, offsetX: number, offsetY: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, offsetX, offsetY } : t))
    );
  };

  const handleResetPositions = () => {
    pushHistory(tables);
    setTables((prev) => prev.map((t) => ({ ...t, offsetX: 0, offsetY: 0 })));
    showToast('จัดตำแหน่งโต๊ะทั้งหมดกลับเข้าแถวเรียบร้อยแล้ว');
  };

  const movedCount = useMemo(
    () => tables.filter((t) => (t.offsetX ?? 0) !== 0 || (t.offsetY ?? 0) !== 0).length,
    [tables]
  );

  const handleSwapTables = (idA: string, idB: string) => {
    pushHistory(tables);
    setTables((prev) => {
      const a = prev.find((t) => t.id === idA);
      const b = prev.find((t) => t.id === idB);
      if (!a || !b) return prev;
      return prev.map((t) => {
        if (t.id === idA) {
          return { ...t, label: b.label, zone: b.zone, seats: b.seats };
        }
        if (t.id === idB) {
          return { ...t, label: a.label, zone: a.zone, seats: a.seats };
        }
        return t;
      });
    });
  };

  const handleResetAll = () => {
    setTables(INITIAL_TABLES);
    setThemeId('navy_gala');
    setConfig(INITIAL_POSTER_CONFIG);
    setDecorations(INITIAL_DECORATIONS);
    setSelectedTableId(null);
    setActiveZoneFilter(null);
    setSearchQuery('');
  };

  const showToast = (msg: string) => {
    setExportNotice(msg);
    window.setTimeout(() => setExportNotice(null), 3200);
  };

  const handleImportPlan = (plan: PlanSnapshot) => {
    setTables(plan.tables);
    setThemeId(plan.themeId);
    setConfig(plan.config);
    setDecorations(plan.decorations);
    setSelectedTableId(null);
    setActiveZoneFilter(null);
    setSearchQuery('');
  };

  const handleExportPng = async () => {
    const node = posterRef.current;
    if (!node || isExporting) return;

    setIsExporting(true);
    // Clear transient highlights before capturing clean poster
    const prevSelected = selectedTableId;
    const prevZone = activeZoneFilter;
    const prevSearch = searchQuery;
    setSelectedTableId(null);
    setActiveZoneFilter(null);
    setSearchQuery('');

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: theme.canvasBg,
        width: 920,
      });
      const link = document.createElement('a');
      link.download = `siam-steel-banquet-plan-${themeId}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('บันทึกรูปโปสเตอร์ความละเอียดสูงเรียบร้อยแล้ว');
    } catch {
      showToast('ไม่สามารถสร้างรูป PNG ได้ กรุณาใช้ปุ่ม พิมพ์ A3/A4 แทน');
    } finally {
      setSelectedTableId(prevSelected);
      setActiveZoneFilter(prevZone);
      setSearchQuery(prevSearch);
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    setSelectedTableId(null);
    setActiveZoneFilter(null);
    setSearchQuery('');
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const openInspectorTab = (tab: InspectorTab) => {
    setInspectorTab(tab);
    if (window.innerWidth < 1024) {
      setMobilePanelOpen(true);
    }
  };

  // Dynamic visual scaled height wrapper so extra added rows scroll cleanly
  const maxGridRow = useMemo(
    () =>
      Math.max(
        9,
        ...tables
          .filter((t) => t.col >= 1 && t.col <= 6)
          .map((t) => t.row + (t.rowSpan || 1) - 1)
      ),
    [tables]
  );
  const estimatedPosterHeight = 1325 + Math.max(0, maxGridRow - 9) * 102;

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex flex-col bg-[#e9edf4] text-[#141c33] overflow-hidden">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="no-print h-[56px] shrink-0 bg-white border-b border-[#dbe2ec] px-3.5 sm:px-5 lg:px-7 flex items-center justify-between gap-3 sm:gap-8 z-30">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleFitScreen();
          }}
          className="text-[15px] sm:text-[17px] font-bold tracking-tight text-[#0C1654] whitespace-nowrap shrink-0 truncate"
        >
          Siam Steel Banquet
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-slate-600">
          <button
            type="button"
            onClick={() => openInspectorTab('design')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'design'
                ? 'border-[#0C1654] text-[#0C1654]'
                : 'border-transparent hover:text-[#0C1654]'
            }`}
          >
            ตกแต่งโปสเตอร์
          </button>
          <button
            type="button"
            onClick={() => openInspectorTab('text')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'text'
                ? 'border-[#0C1654] text-[#0C1654]'
                : 'border-transparent hover:text-[#0C1654]'
            }`}
          >
            ข้อความหัวผัง
          </button>
          <button
            type="button"
            onClick={() => openInspectorTab('table')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'table'
                ? 'border-[#0C1654] text-[#0C1654]'
                : 'border-transparent hover:text-[#0C1654]'
            }`}
          >
            แก้ไขโต๊ะ
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="py-1 border-b-2 border-transparent hover:text-[#0C1654] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            พิมพ์ A3/A4
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobilePanelOpen(true)}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-md border border-[#cbd5e1] text-xs font-semibold text-[#0C1654] whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>ปรับแต่ง</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-md bg-[#0C1654] text-white text-xs font-semibold hover:bg-[#172880] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isExporting ? 'กำลังสร้าง...' : 'ดาวน์โหลด PNG'}
            </span>
            <span className="sm:hidden">
              {isExporting ? '...' : 'PNG'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Left: Zoomable Poster Workspace */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Responsive Workspace Toolbar: Search + Share + Drag + Zoom */}
          <div className="no-print min-h-[48px] shrink-0 bg-[#f6f8fb] border-b border-[#dbe2ec] px-3 sm:px-4 lg:px-6 py-2 md:py-0 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-4">
            <div className="flex items-center gap-2 min-w-0 flex-1 w-full md:w-auto md:max-w-[380px]">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาเลขโต๊ะ หรือแผนก..."
                  className="w-full h-[32px] pl-8 pr-7 rounded-md bg-white border border-[#d6dee8] text-xs text-[#141c33] placeholder:text-slate-400 focus:outline-none focus:border-[#0C1654] focus:ring-1 focus:ring-[#0C1654]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {matchingIds && (
                <span className="text-[11px] font-medium text-[#0C1654] tabular-nums whitespace-nowrap shrink-0">
                  พบ {matchingIds.size}
                </span>
              )}
              {activeZoneFilter && (
                <button
                  type="button"
                  onClick={() => setActiveZoneFilter(null)}
                  className="text-[11px] font-semibold text-[#9E1F2E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ล้างกรอง
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-1.5 w-full md:w-auto shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 md:py-1 rounded border border-[#0C1654]/25 bg-white text-[11.5px] font-semibold text-[#0C1654] hover:bg-[#f0f4fa] whitespace-nowrap transition-colors cursor-pointer"
                  title="คัดลอกลิงก์ส่งให้หัวหน้าเปิดแก้ไขโดยไม่ต้องล็อกอิน"
                >
                  <Link2 className="w-3 h-3" />
                  <span>แชร์ลิงก์</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="inline-flex items-center gap-1 px-2 py-1.5 md:py-1 rounded border border-[#d6dee8] bg-white text-[11.5px] font-semibold text-slate-700 hover:text-[#0C1654] disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap transition-colors cursor-pointer"
                  title="ย้อนกลับการแก้ไขล่าสุด"
                  aria-label="ย้อนกลับ"
                >
                  <Undo2 className="w-3 h-3" />
                  <span className="hidden sm:inline">ย้อนกลับ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDragEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 md:py-1 rounded border text-[11.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    dragEnabled
                      ? 'border-[#0C1654] bg-[#0C1654] text-white'
                      : 'border-[#d6dee8] bg-white text-slate-600 hover:text-[#0C1654]'
                  }`}
                  title={
                    dragEnabled
                      ? 'เปิดโหมดลากขยับโต๊ะอยู่ (คลิกเพื่อล็อก)'
                      : 'ล็อกตำแหน่งโต๊ะอยู่ (คลิกเพื่อเปิดการลาก)'
                  }
                >
                  {dragEnabled ? (
                    <>
                      <Move className="w-3 h-3" />
                      <span>ขยับได้</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" />
                      <span>ล็อกโต๊ะ</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.32, Number((z - 0.1).toFixed(2))))}
                  className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#0C1654] transition-colors cursor-pointer"
                  aria-label="ย่อ"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="w-10 sm:w-12 text-center text-xs font-semibold tabular-nums text-[#141c33]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
                  className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#0C1654] transition-colors cursor-pointer"
                  aria-label="ขยาย"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleFitScreen}
                  className="ml-0.5 inline-flex items-center gap-1 px-2 py-1 rounded border border-[#d6dee8] bg-white text-[11.5px] font-medium text-slate-700 hover:text-[#0C1654] whitespace-nowrap cursor-pointer"
                  aria-label="พอดีจอ"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden sm:inline">พอดีจอ</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Poster Stage */}
          <div
            ref={viewportRef}
            className={`print-container flex-1 overflow-auto studio-desk-bg p-2.5 sm:p-5 lg:p-8 flex justify-center items-start ${
              selectedTableId ? 'pb-[148px] lg:pb-8' : ''
            }`}
            style={{ touchAction: 'pan-x pan-y' }}
          >
            <div
              className="print-poster-scaler shrink-0"
              style={{
                width: `${920 * zoom}px`,
                minHeight: `${estimatedPosterHeight * zoom}px`,
              }}
            >
              <div
                className="print-poster-inner"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: '920px',
                }}
              >
                <PosterCanvas
                  tables={tables}
                  theme={theme}
                  config={config}
                  decorations={decorations}
                  selectedTableId={selectedTableId}
                  activeZoneFilter={activeZoneFilter}
                  matchingIds={matchingIds}
                  dragEnabled={dragEnabled}
                  zoom={zoom}
                  onSelectTable={handleSelectTable}
                  onBeforeTableDrag={() => pushHistory(tables)}
                  onMoveTable={handleMoveTable}
                  onToggleZoneFilter={handleToggleZoneFilter}
                  posterRef={posterRef}
                />
              </div>
            </div>
          </div>
        </main>

        {/* Right: Desktop Inspector Rail */}
        <div className="hidden lg:flex h-full shrink-0">
          <InspectorPanel
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            themeId={themeId}
            onThemeChange={setThemeId}
            decorations={decorations}
            onDecorationsChange={(patch) =>
              setDecorations((prev) => ({ ...prev, ...patch }))
            }
            config={config}
            onConfigChange={(patch) =>
              setConfig((prev) => ({ ...prev, ...patch }))
            }
            tables={tables}
            selectedTableId={selectedTableId}
            onSelectTable={setSelectedTableId}
            onUpdateTable={handleUpdateTable}
            onAddTable={handleAddTable}
            onDeleteTable={handleDeleteTable}
            onSwapTables={handleSwapTables}
            onResetPositions={handleResetPositions}
            movedCount={movedCount}
            onResetAll={handleResetAll}
            onOpenShare={() => setShareModalOpen(true)}
            onExportPng={handleExportPng}
            onPrint={handlePrint}
            isExporting={isExporting}
          />
        </div>

        {/* Mobile Drawer Inspector */}
        {mobilePanelOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex justify-end bg-black/40">
            <div className="w-[320px] max-w-[90vw] h-full shadow-2xl">
              <InspectorPanel
                activeTab={inspectorTab}
                onTabChange={setInspectorTab}
                themeId={themeId}
                onThemeChange={setThemeId}
                decorations={decorations}
                onDecorationsChange={(patch) =>
                  setDecorations((prev) => ({ ...prev, ...patch }))
                }
                config={config}
                onConfigChange={(patch) =>
                  setConfig((prev) => ({ ...prev, ...patch }))
                }
                tables={tables}
                selectedTableId={selectedTableId}
                onSelectTable={setSelectedTableId}
                onUpdateTable={handleUpdateTable}
                onAddTable={handleAddTable}
                onDeleteTable={handleDeleteTable}
                onSwapTables={handleSwapTables}
                onResetPositions={handleResetPositions}
                movedCount={movedCount}
                onResetAll={handleResetAll}
                onOpenShare={() => {
                  setMobilePanelOpen(false);
                  setShareModalOpen(true);
                }}
                onExportPng={handleExportPng}
                onPrint={handlePrint}
                isExporting={isExporting}
                onCloseMobile={() => setMobilePanelOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Compact Bottom Nudge Bar when a table is selected */}
      {selectedTableId && !mobilePanelOpen && !shareModalOpen && (() => {
        const selected = tables.find((t) => t.id === selectedTableId);
        if (!selected) return null;
        return (
          <MobileTableNudgeBar
            table={selected}
            paletteMode={decorations.paletteMode}
            canUndo={history.length > 0}
            onUndo={handleUndo}
            onNudge={(dx, dy) => handleNudgeTable(selected.id, dx, dy)}
            onResetPosition={() => {
              pushHistory(tables);
              handleUpdateTable(selected.id, { offsetX: 0, offsetY: 0 });
            }}
            onOpenFullEditor={() => {
              setInspectorTab('table');
              setMobilePanelOpen(true);
            }}
            onClose={() => setSelectedTableId(null)}
          />
        );
      })()}

      {/* Zero-login Share Link & JSON Backup Modal */}
      <ShareModal
        open={shareModalOpen}
        plan={{ tables, themeId, config, decorations }}
        onClose={() => setShareModalOpen(false)}
        onImportPlan={handleImportPlan}
        onNotify={showToast}
      />

      {/* Subtle transient feedback toast */}
      {exportNotice && (
        <div
          className={`no-print fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-md bg-[#0C1654] text-white text-xs font-medium shadow-lg whitespace-nowrap max-w-[92vw] truncate ${
            selectedTableId ? 'bottom-[142px] lg:bottom-5' : 'bottom-5'
          }`}
        >
          {exportNotice}
        </div>
      )}
    </div>
  );
}
