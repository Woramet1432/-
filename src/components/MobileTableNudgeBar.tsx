import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import { PaletteMode, TableItem } from '../types';
import { ZONES } from '../data/seatingData';

interface MobileTableNudgeBarProps {
  table: TableItem;
  paletteMode: PaletteMode;
  canUndo: boolean;
  onUndo: () => void;
  onNudge: (dx: number, dy: number) => void;
  onResetPosition: () => void;
  onOpenFullEditor: () => void;
  onClose: () => void;
}

export const MobileTableNudgeBar: React.FC<MobileTableNudgeBarProps> = ({
  table,
  paletteMode,
  canUndo,
  onUndo,
  onNudge,
  onResetPosition,
  onOpenFullEditor,
  onClose,
}) => {
  const colors = ZONES[table.zone][paletteMode];
  const isMoved = (table.offsetX ?? 0) !== 0 || (table.offsetY ?? 0) !== 0;

  return (
    <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#dbe2ec] shadow-[0_-8px_24px_rgba(12,22,84,0.12)] px-3.5 pt-2.5 pb-[max(12px,env(safe-area-inset-bottom))]">
      {/* Top compact row: Selected Table Info + Actions */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 shadow-sm"
            style={{
              backgroundColor: colors.fill,
              color: colors.text,
              border: `2px solid ${colors.ring}`,
            }}
          >
            {table.displayNumber}
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-[#0C1654] truncate">
              โต๊ะ {table.displayNumber}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {table.label.replace(/\n/g, ' / ')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="h-9 px-2.5 rounded-md border border-[#d6dee8] bg-white text-[#141c33] text-xs font-semibold inline-flex items-center gap-1 active:bg-slate-100"
              aria-label="ย้อนกลับ"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenFullEditor}
            className="h-9 px-3 rounded-md bg-[#0C1654] text-white text-xs font-semibold inline-flex items-center gap-1.5 active:bg-[#172880]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>แก้ไข</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-md border border-[#e2e8f0] text-slate-500 inline-flex items-center justify-center active:bg-slate-100"
            aria-label="เสร็จสิ้น"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom row: Big thumb-friendly directional nudge pad */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 font-medium leading-tight">
          กดปุ่มเลื่อนโต๊ะทีละนิด
          <br />
          หรือลากเฉพาะโต๊ะนี้บนผัง
        </span>

        <div className="flex items-center gap-1.5">
          {isMoved && (
            <button
              type="button"
              onClick={onResetPosition}
              className="h-10 px-2.5 rounded-lg border border-[#d6dee8] bg-slate-50 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 active:bg-slate-200"
              aria-label="คืนตำแหน่งเดิม"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>เดิม</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNudge(-10, 0)}
            className="h-10 w-10 rounded-lg border border-[#cbd5e1] bg-white text-[#0C1654] inline-flex items-center justify-center shadow-sm active:bg-[#f0f4fa] active:scale-95"
            aria-label="เลื่อนซ้าย"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onNudge(0, -10)}
              className="h-8 w-10 rounded-md border border-[#cbd5e1] bg-white text-[#0C1654] inline-flex items-center justify-center shadow-sm active:bg-[#f0f4fa] active:scale-95"
              aria-label="เลื่อนขึ้น"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNudge(0, 10)}
              className="h-8 w-10 rounded-md border border-[#cbd5e1] bg-white text-[#0C1654] inline-flex items-center justify-center shadow-sm active:bg-[#f0f4fa] active:scale-95"
              aria-label="เลื่อนลง"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNudge(10, 0)}
            className="h-10 w-10 rounded-lg border border-[#cbd5e1] bg-white text-[#0C1654] inline-flex items-center justify-center shadow-sm active:bg-[#f0f4fa] active:scale-95"
            aria-label="เลื่อนขวา"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
