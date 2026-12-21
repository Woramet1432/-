import React, { useState } from 'react';
import {
  Palette,
  Type,
  LayoutGrid,
  RotateCcw,
  ArrowLeftRight,
  Printer,
  Download,
  Check,
  X,
  Link2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  PosterConfig,
  PosterDecorations,
  PosterThemeId,
  TableItem,
  ZoneKey,
} from '../types';
import { POSTER_THEMES, ZONES, ZONE_ORDER } from '../data/seatingData';

export type InspectorTab = 'design' | 'text' | 'table';

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  themeId: PosterThemeId;
  onThemeChange: (id: PosterThemeId) => void;
  decorations: PosterDecorations;
  onDecorationsChange: (next: Partial<PosterDecorations>) => void;
  config: PosterConfig;
  onConfigChange: (next: Partial<PosterConfig>) => void;
  tables: TableItem[];
  selectedTableId: string | null;
  onSelectTable: (id: string | null) => void;
  onUpdateTable: (id: string, patch: Partial<TableItem>) => void;
  onAddTable: (payload: {
    displayNumber: string;
    label: string;
    zone: ZoneKey;
    seats: number;
  }) => void;
  onDeleteTable: (id: string) => void;
  onSwapTables: (idA: string, idB: string) => void;
  onResetPositions: () => void;
  movedCount: number;
  onResetAll: () => void;
  onOpenShare: () => void;
  onExportPng: () => void;
  onPrint: () => void;
  isExporting: boolean;
  onCloseMobile?: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onTabChange,
  themeId,
  onThemeChange,
  decorations,
  onDecorationsChange,
  config,
  onConfigChange,
  tables,
  selectedTableId,
  onSelectTable,
  onUpdateTable,
  onAddTable,
  onDeleteTable,
  onSwapTables,
  onResetPositions,
  movedCount,
  onResetAll,
  onOpenShare,
  onExportPng,
  onPrint,
  isExporting,
  onCloseMobile,
}) => {
  const [swapTargetId, setSwapTargetId] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNumber, setNewNumber] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newZone, setNewZone] = useState<ZoneKey>('operations');
  const [newSeats, setNewSeats] = useState(8);

  const selectedTable = tables.find((t) => t.id === selectedTableId) || null;
  const swappableTables = tables.filter(
    (t) => t.id !== selectedTableId && t.shape === selectedTable?.shape
  );

  const allThemes = (Object.keys(POSTER_THEMES) as PosterThemeId[]).map(
    (id) => POSTER_THEMES[id]
  );
  const festiveThemes = allThemes.filter((t) => t.category === 'festive');
  const classicThemes = allThemes.filter((t) => t.category === 'classic');

  const suggestNextNumber = () => {
    const nums = tables
      .map((t) => Number.parseInt(t.displayNumber, 10))
      .filter((n) => Number.isFinite(n));
    return String(nums.length > 0 ? Math.max(...nums) + 1 : 1);
  };

  const openAddForm = () => {
    setNewNumber(suggestNextNumber());
    setNewLabel('');
    setNewZone('operations');
    setNewSeats(8);
    setShowAddForm(true);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = newNumber.trim() || suggestNextNumber();
    const lbl = newLabel.trim() || 'แผนกใหม่';
    onAddTable({
      displayNumber: num,
      label: lbl,
      zone: newZone,
      seats: newSeats,
    });
    setShowAddForm(false);
  };

  const handleToggle = (key: keyof Omit<PosterDecorations, 'paletteMode'>) => {
    onDecorationsChange({ [key]: !decorations[key] });
  };

  return (
    <aside className="no-print w-full lg:w-[320px] shrink-0 bg-white border-l border-[#dbe2ec] flex flex-col h-full overflow-hidden">
      {/* Mobile close bar */}
      {onCloseMobile && (
        <div className="flex lg:hidden items-center justify-between px-4 py-3 border-b border-[#e5ebf2]">
          <span className="text-sm font-semibold text-[#0C1654]">เครื่องมือตกแต่ง</span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="ปิดแผงเครื่องมือ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Inspector Tabs */}
      <div className="px-4 pt-3 pb-3 border-b border-[#e5ebf2]">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#f1f4f9] rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange('design')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'design'
                ? 'bg-white text-[#0C1654] shadow-sm'
                : 'text-slate-600 hover:text-[#0C1654]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>ตกแต่ง</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('text')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'text'
                ? 'bg-white text-[#0C1654] shadow-sm'
                : 'text-slate-600 hover:text-[#0C1654]'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>ข้อความ</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('table')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'table'
                ? 'bg-white text-[#0C1654] shadow-sm'
                : 'text-slate-600 hover:text-[#0C1654]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>แก้โต๊ะ</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {activeTab === 'design' && (
          <>
            {/* Theme Selector: Festive + Classic Color Grid */}
            <section className="space-y-4">
              <div>
                <h2 className="text-xs font-semibold text-slate-500 mb-2">
                  ธีมเทศกาล (ปีใหม่ / คริสต์มาส)
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {festiveThemes.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onThemeChange(t.id)}
                        className={`relative flex flex-col items-start gap-2 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#0C1654] bg-[#f4f6fb] ring-1 ring-[#0C1654]/20'
                            : 'border-[#e2e8f0] hover:border-[#cbd5e1] bg-white'
                        }`}
                      >
                        <div className="w-full h-7 rounded border border-slate-200 overflow-hidden flex">
                          <span
                            className="w-2/3 h-full"
                            style={{ backgroundColor: t.swatchPrimary }}
                          />
                          <span
                            className="w-1/3 h-full"
                            style={{ backgroundColor: t.swatchAccent }}
                          />
                        </div>
                        <div className="w-full min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[12.5px] font-semibold text-[#141c33] truncate">
                              {t.nameTh}
                            </span>
                            {active && (
                              <Check className="w-3.5 h-3.5 text-[#0C1654] shrink-0" />
                            )}
                          </div>
                          <div className="text-[10.5px] text-slate-500 truncate">
                            {t.nameEn}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-slate-500 mb-2">
                  ธีมสีงานเลี้ยง ({classicThemes.length} สี)
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {classicThemes.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onThemeChange(t.id)}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#0C1654] bg-[#f4f6fb]'
                            : 'border-[#e2e8f0] hover:border-[#cbd5e1] bg-white'
                        }`}
                      >
                        <div className="w-7 h-7 rounded border border-slate-200 overflow-hidden shrink-0 flex">
                          <span
                            className="w-1/2 h-full"
                            style={{ backgroundColor: t.swatchPrimary }}
                          />
                          <span
                            className="w-1/2 h-full"
                            style={{ backgroundColor: t.swatchAccent }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[11.5px] font-semibold text-[#141c33] truncate">
                            {t.nameTh}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {t.nameEn}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Palette Mode */}
            <section className="pt-4 border-t border-[#eef2f6]">
              <h2 className="text-xs font-semibold text-slate-500 mb-2.5">
                โทนสีวงกลมโต๊ะ
              </h2>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#f1f4f9] rounded-lg">
                <button
                  type="button"
                  onClick={() => onDecorationsChange({ paletteMode: 'refined' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    decorations.paletteMode === 'refined'
                      ? 'bg-white text-[#0C1654] shadow-sm'
                      : 'text-slate-600 hover:text-[#0C1654]'
                  }`}
                >
                  โทนหรู (แนะนำ)
                </button>
                <button
                  type="button"
                  onClick={() => onDecorationsChange({ paletteMode: 'classic' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    decorations.paletteMode === 'classic'
                      ? 'bg-white text-[#0C1654] shadow-sm'
                      : 'text-slate-600 hover:text-[#0C1654]'
                  }`}
                >
                  สีเดิมต้นฉบับ
                </button>
              </div>
            </section>

            {/* Decoration Toggles */}
            <section className="pt-4 border-t border-[#eef2f6]">
              <h2 className="text-xs font-semibold text-slate-500 mb-2.5">
                องค์ประกอบตกแต่ง
              </h2>
              <div className="divide-y divide-[#f1f4f9]">
                {(
                  [
                    ['showChairs', 'แสดงเก้าอี้รอบโต๊ะ'],
                    ['showStageLights', 'แสงไฟสปอตไลต์เวที'],
                    ['showCornerOrnaments', 'ลวดลายกรอบมุม'],
                    ['showAbZone', 'แสดงโซน AB ข้างเวที'],
                    ['showLegend', 'แถบสัญลักษณ์สีแผนก'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between py-2.5 cursor-pointer select-none"
                  >
                    <span className="text-[13px] font-medium text-[#1f2937]">
                      {label}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={decorations[key]}
                      onClick={() => handleToggle(key)}
                      className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                        decorations[key] ? 'bg-[#0C1654]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                          decorations[key] ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </label>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <FieldInput
              label="หัวข้องานเลี้ยง"
              value={config.eventTitle}
              onChange={(v) => onConfigChange({ eventTitle: v })}
            />
            <FieldInput
              label="คำโปรยรอง (EN / TH)"
              value={config.eventSubtitle}
              onChange={(v) => onConfigChange({ eventSubtitle: v })}
            />
            <FieldInput
              label="ชื่อบริษัท / สถานที่จัดงาน"
              value={config.eventVenue}
              onChange={(v) => onConfigChange({ eventVenue: v })}
            />
            <FieldInput
              label="วันและเวลา"
              value={config.eventDate}
              onChange={(v) => onConfigChange({ eventDate: v })}
            />
            <div className="pt-3 border-t border-[#eef2f6] space-y-4">
              <FieldInput
                label="ข้อความบนเวทีหลัก"
                value={config.stageTitle}
                onChange={(v) => onConfigChange({ stageTitle: v })}
              />
              <FieldInput
                label="รายละเอียดบนเวที"
                value={config.stageSubtitle}
                onChange={(v) => onConfigChange({ stageSubtitle: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <FieldInput
                  label="ป้ายโซน AB"
                  value={config.abLabel}
                  onChange={(v) => onConfigChange({ abLabel: v })}
                />
                <FieldInput
                  label="ป้ายโซนนักดนตรี"
                  value={config.musicianZoneLabel}
                  onChange={(v) => onConfigChange({ musicianZoneLabel: v })}
                />
              </div>
              <FieldInput
                label="คำอธิบายใต้ AB"
                value={config.abSubtitle}
                onChange={(v) => onConfigChange({ abSubtitle: v })}
              />
            </div>
            <div className="pt-3 border-t border-[#eef2f6]">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                ข้อความท้ายโปสเตอร์
              </label>
              <textarea
                rows={2}
                value={config.footerNote}
                onChange={(e) => onConfigChange({ footerNote: e.target.value })}
                className="w-full rounded-md border border-[#d6dee8] px-3 py-2 text-[13px] text-[#141c33] focus:outline-none focus:border-[#0C1654] focus:ring-1 focus:ring-[#0C1654]"
              />
            </div>
          </div>
        )}

        {activeTab === 'table' && (
          <div className="space-y-4">
            {/* Add New Table Button & Inline Form */}
            {!showAddForm ? (
              <button
                type="button"
                onClick={openAddForm}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#0C1654] text-white text-xs font-semibold hover:bg-[#172880] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มโต๊ะใหม่</span>
              </button>
            ) : (
              <form
                onSubmit={handleSubmitAdd}
                className="p-3 rounded-lg border border-[#0C1654]/25 bg-[#f6f8fc] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0C1654]">
                    เพิ่มโต๊ะใหม่
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="ปิดฟอร์มเพิ่มโต๊ะ"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-[84px_1fr] gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      เลขโต๊ะ
                    </label>
                    <input
                      type="text"
                      value={newNumber}
                      onChange={(e) => setNewNumber(e.target.value)}
                      className="w-full rounded border border-[#d6dee8] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:outline-none focus:border-[#0C1654]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      ชื่อแผนก
                    </label>
                    <input
                      type="text"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder="เช่น แขกรับเชิญ"
                      className="w-full rounded border border-[#d6dee8] bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0C1654]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_76px] gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      กลุ่มสี / โซน
                    </label>
                    <select
                      value={newZone}
                      onChange={(e) => setNewZone(e.target.value as ZoneKey)}
                      className="w-full rounded border border-[#d6dee8] bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-[#0C1654]"
                    >
                      {ZONE_ORDER.filter((z) => z !== 'vip').map((zk) => (
                        <option key={zk} value={zk}>
                          {ZONES[zk].labelTh}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      เก้าอี้
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={10}
                      value={newSeats}
                      onChange={(e) =>
                        setNewSeats(
                          Math.min(10, Math.max(4, Number(e.target.value) || 8))
                        )
                      }
                      className="w-full rounded border border-[#d6dee8] bg-white px-2 py-1.5 text-xs tabular-nums focus:outline-none focus:border-[#0C1654]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-2.5 py-1.5 text-xs rounded border border-[#cbd5e1] bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs rounded bg-[#0C1654] text-white font-semibold hover:bg-[#172880] cursor-pointer"
                  >
                    ยืนยันเพิ่มโต๊ะ
                  </button>
                </div>
              </form>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                เลือกโต๊ะที่ต้องการแก้ไข
              </label>
              <select
                value={selectedTableId || ''}
                onChange={(e) => {
                  onSelectTable(e.target.value || null);
                  setSwapTargetId('');
                  setConfirmDelete(false);
                }}
                className="w-full rounded-md border border-[#d6dee8] bg-white px-3 py-2 text-[13px] text-[#141c33] focus:outline-none focus:border-[#0C1654] focus:ring-1 focus:ring-[#0C1654]"
              >
                <option value="">— คลิกโต๊ะบนผัง หรือเลือกจากรายการ —</option>
                {tables
                  .slice()
                  .sort((a, b) => {
                    if (a.id === 'VP') return -1;
                    if (b.id === 'VP') return 1;
                    const na = Number.parseInt(a.displayNumber, 10);
                    const nb = Number.parseInt(b.displayNumber, 10);
                    if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
                      return na - nb;
                    }
                    return a.displayNumber.localeCompare(b.displayNumber);
                  })
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      โต๊ะ {t.displayNumber} — {t.label.replace(/\n/g, ' / ')}
                    </option>
                  ))}
              </select>
            </div>

            {selectedTable ? (
              <div className="space-y-4 pt-2 border-t border-[#eef2f6]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold tabular-nums shadow-sm"
                      style={{
                        backgroundColor:
                          ZONES[selectedTable.zone][decorations.paletteMode].fill,
                        color:
                          ZONES[selectedTable.zone][decorations.paletteMode].text,
                        border: `2px solid ${
                          ZONES[selectedTable.zone][decorations.paletteMode].ring
                        }`,
                      }}
                    >
                      {selectedTable.displayNumber}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#141c33]">
                        โต๊ะ {selectedTable.displayNumber}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ZONES[selectedTable.zone].labelTh}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTable(null)}
                    className="text-xs text-slate-500 hover:text-[#0C1654] cursor-pointer"
                  >
                    ยกเลิกเลือก
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    ชื่อแผนก / รายละเอียด (ขึ้นบรรทัดใหม่ได้)
                  </label>
                  <textarea
                    rows={3}
                    value={selectedTable.label}
                    onChange={(e) =>
                      onUpdateTable(selectedTable.id, { label: e.target.value })
                    }
                    className="w-full rounded-md border border-[#d6dee8] px-3 py-2 text-[13px] text-[#141c33] focus:outline-none focus:border-[#0C1654] focus:ring-1 focus:ring-[#0C1654]"
                    placeholder="เช่น FORMING=4&#10;BENDING=4"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    กลุ่มสี / โซนแผนก
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {ZONE_ORDER.map((zk: ZoneKey) => {
                      const z = ZONES[zk];
                      const active = selectedTable.zone === zk;
                      return (
                        <button
                          key={zk}
                          type="button"
                          onClick={() =>
                            onUpdateTable(selectedTable.id, { zone: zk })
                          }
                          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md border text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0C1654] bg-[#f4f6fb] font-semibold text-[#0C1654]'
                              : 'border-[#e8edf4] hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{
                              backgroundColor: z[decorations.paletteMode].fill,
                            }}
                          />
                          <span className="truncate">{z.labelTh}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedTable.shape === 'circle' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-600">
                        จำนวนเก้าอี้รอบโต๊ะ
                      </label>
                      <span className="text-xs font-bold tabular-nums text-[#0C1654]">
                        {selectedTable.seats} ที่นั่ง
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={10}
                      step={1}
                      value={selectedTable.seats}
                      onChange={(e) =>
                        onUpdateTable(selectedTable.id, {
                          seats: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#0C1654]"
                    />
                  </div>
                )}

                {/* Position Offset Control */}
                <div className="pt-3 border-t border-[#eef2f6]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      ตำแหน่งที่เลื่อน (X / Y)
                    </label>
                    {((selectedTable.offsetX ?? 0) !== 0 ||
                      (selectedTable.offsetY ?? 0) !== 0) && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTable(selectedTable.id, {
                            offsetX: 0,
                            offsetY: 0,
                          })
                        }
                        className="text-[11px] font-medium text-[#0C1654] hover:underline cursor-pointer"
                      >
                        คืนตำแหน่งเดิม
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center justify-between rounded-md border border-[#d6dee8] px-2 py-1 text-xs">
                      <span className="text-slate-500">X</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTable(selectedTable.id, {
                              offsetX: (selectedTable.offsetX ?? 0) - 8,
                            })
                          }
                          className="w-5 h-5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-9 text-center font-semibold tabular-nums">
                          {selectedTable.offsetX ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTable(selectedTable.id, {
                              offsetX: (selectedTable.offsetX ?? 0) + 8,
                            })
                          }
                          className="w-5 h-5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-md border border-[#d6dee8] px-2 py-1 text-xs">
                      <span className="text-slate-500">Y</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTable(selectedTable.id, {
                              offsetY: (selectedTable.offsetY ?? 0) - 8,
                            })
                          }
                          className="w-5 h-5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-9 text-center font-semibold tabular-nums">
                          {selectedTable.offsetY ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTable(selectedTable.id, {
                              offsetY: (selectedTable.offsetY ?? 0) + 8,
                            })
                          }
                          className="w-5 h-5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {swappableTables.length > 0 && (
                  <div className="pt-3 border-t border-[#eef2f6]">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      สลับแผนกกับโต๊ะอื่น
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={swapTargetId}
                        onChange={(e) => setSwapTargetId(e.target.value)}
                        className="flex-1 min-w-0 rounded-md border border-[#d6dee8] bg-white px-2.5 py-1.5 text-xs text-[#141c33] focus:outline-none focus:border-[#0C1654]"
                      >
                        <option value="">เลือกโต๊ะ...</option>
                        {swappableTables
                          .slice()
                          .sort((a, b) => {
                            const na = Number.parseInt(a.displayNumber, 10);
                            const nb = Number.parseInt(b.displayNumber, 10);
                            if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
                              return na - nb;
                            }
                            return a.displayNumber.localeCompare(b.displayNumber);
                          })
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              โต๊ะ {t.displayNumber} ({t.label.replace(/\n/g, ' ')})
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        disabled={!swapTargetId}
                        onClick={() => {
                          if (!swapTargetId) return;
                          onSwapTables(selectedTable.id, swapTargetId);
                          setSwapTargetId('');
                        }}
                        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#0C1654] text-white text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed hover:bg-[#172880] cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        สลับ
                      </button>
                    </div>
                  </div>
                )}

                {/* Delete Table Control */}
                <div className="pt-3 border-t border-[#eef2f6]">
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-rose-200 bg-rose-50/70 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ลบโต๊ะ {selectedTable.displayNumber}</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-rose-50 border border-rose-200">
                      <span className="text-xs font-medium text-rose-800">
                        ยืนยันลบโต๊ะ {selectedTable.displayNumber}?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="px-2 py-1 text-[11px] rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTable(selectedTable.id);
                            setConfirmDelete(false);
                          }}
                          className="px-2.5 py-1 text-[11px] rounded bg-rose-700 text-white font-semibold hover:bg-rose-800 cursor-pointer"
                        >
                          ลบเลย
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-500 leading-relaxed space-y-3">
                <p>
                  คลิกที่วงกลมโต๊ะใดก็ได้บนผังเพื่อแก้ไขชื่อแผนก
                  <br />
                  หรือกดค้างแล้วลากเพื่อย้ายตำแหน่งโต๊ะได้ทันที
                </p>
                {movedCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetPositions}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-semibold text-[#0C1654] hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>จัดโต๊ะกลับเข้าแถว ({movedCount})</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Export & Reset Bar */}
      <div className="px-4 py-3.5 border-t border-[#e5ebf2] bg-[#fafbfd] space-y-2">
        <button
          type="button"
          onClick={onOpenShare}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-[#0C1654]/30 bg-white text-[#0C1654] text-xs font-semibold hover:bg-[#f0f4fa] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>แชร์ลิงก์ให้แก้ไข (ไม่ต้องล็อกอิน)</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportPng}
            disabled={isExporting}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#0C1654] text-white text-xs font-semibold hover:bg-[#172880] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'กำลังสร้าง...' : 'บันทึก PNG'}</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-[#cbd5e1] bg-white text-[#141c33] text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>พิมพ์ A3/A4</span>
          </button>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[11.5px] font-medium text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>รีเซ็ตผังเป็นค่าต้นฉบับ</span>
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-rose-700">
              ยืนยันการรีเซ็ตทั้งหมด?
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-[11px] rounded border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="px-2 py-1 text-[11px] rounded bg-rose-700 text-white font-semibold hover:bg-rose-800 cursor-pointer"
              >
                รีเซ็ต
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-[#d6dee8] px-3 py-2 text-[13px] text-[#141c33] focus:outline-none focus:border-[#0C1654] focus:ring-1 focus:ring-[#0C1654]"
      />
    </div>
  );
}
