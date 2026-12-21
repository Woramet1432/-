import React, { useRef, useState } from 'react';
import { PaletteMode, TableItem, ThemeTokens } from '../types';
import { ZONES } from '../data/seatingData';

interface BanquetTableNodeProps {
  table: TableItem;
  theme: ThemeTokens;
  paletteMode: PaletteMode;
  showChairs: boolean;
  isSelected: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  dragEnabled: boolean;
  zoom: number;
  onSelect: (tableId: string) => void;
  onDragStart?: (tableId: string) => void;
  onMove: (
    tableId: string,
    offsetX: number,
    offsetY: number
  ) => { x: number; y: number } | void;
  onDragEnd?: (tableId: string) => void;
  compact?: boolean;
}

const DRAG_THRESHOLD_PX = 4;

export const BanquetTableNode: React.FC<BanquetTableNodeProps> = ({
  table,
  theme,
  paletteMode,
  showChairs,
  isSelected,
  isHighlighted,
  isDimmed,
  dragEnabled,
  zoom,
  onSelect,
  onDragStart,
  onMove,
  onDragEnd,
  compact = false,
}) => {
  const zoneMeta = ZONES[table.zone];
  const colorSet = zoneMeta[paletteMode];

  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
    moved: boolean;
  } | null>(null);

  const offsetX = table.offsetX ?? 0;
  const offsetY = table.offsetY ?? 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragEnabled) return;
    const isTouch = e.pointerType === 'touch';
    // On touch screens, only drag the already-selected table so scrolling/tapping never scrambles neighbors!
    if (isTouch && !isSelected) return;
    if (!isTouch && e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: offsetX,
      originOffsetY: offsetY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const rawDx = e.clientX - state.startX;
    const rawDy = e.clientY - state.startY;
    const threshold = e.pointerType === 'touch' ? 6 : DRAG_THRESHOLD_PX;
    if (!state.moved && Math.hypot(rawDx, rawDy) < threshold) {
      return;
    }

    if (!state.moved) {
      state.moved = true;
      setIsDragging(true);
      onDragStart?.(table.id);
    }

    const safeZoom = Math.max(zoom, 0.25);
    const rawNextX = Math.round(state.originOffsetX + rawDx / safeZoom);
    const rawNextY = Math.round(state.originOffsetY + rawDy / safeZoom);

    onMove(table.id, rawNextX, rawNextY);
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasMoved = state.moved;
    dragStateRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      onDragEnd?.(table.id);
    } else {
      onSelect(table.id);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Prevent duplicate select when pointerup already fired on mouse drag-enabled tables
    if (dragEnabled && e.detail > 0 && dragStateRef.current === null && isSelected) return;
    onSelect(table.id);
  };

  // Only block native touch scroll when drag is enabled AND this specific table is actively selected
  const lockTouchScroll = dragEnabled && isSelected;

  const wrapperStyle: React.CSSProperties = {
    transform: `translate(${offsetX}px, ${offsetY}px)`,
    cursor: !dragEnabled ? 'pointer' : isDragging ? 'grabbing' : 'grab',
    touchAction: lockTouchScroll ? 'none' : 'pan-x pan-y',
    zIndex: isDragging ? 60 : isSelected ? 30 : 10,
  };

  // Special rectangular VIP table spanning 2 rows
  if (table.shape === 'vip_rect') {
    return (
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onClick={handleClick}
        className={`group relative w-full h-full flex flex-col items-center justify-center rounded-md transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
          isDimmed ? 'opacity-25' : 'opacity-100'
        }`}
        style={wrapperStyle}
        title={`โต๊ะ ${table.displayNumber} — ${table.label}${
          dragEnabled ? ' (ลากเพื่อย้ายตำแหน่ง)' : ''
        }`}
      >
        <div className="relative flex items-center justify-center pointer-events-none">
          {showChairs && (
            <div className="flex flex-col justify-between h-[116px] mr-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span
                  key={`l-${idx}`}
                  className="block w-[7px] h-[14px] rounded-[2px]"
                  style={{
                    backgroundColor: theme.chairColor,
                    border: `1px solid ${theme.chairStroke}`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Velvet VP head table */}
          <div
            data-table-disc={table.id}
            className={`relative w-[68px] h-[134px] rounded-[12px] flex flex-col items-center justify-center transition-transform duration-150 ${
              isDragging
                ? 'scale-[1.07]'
                : isSelected || isHighlighted
                ? 'scale-[1.05]'
                : 'group-hover:scale-[1.04]'
            }`}
            style={{
              backgroundColor: colorSet.fill,
              border: `2.5px solid ${isSelected ? '#FFFFFF' : colorSet.ring}`,
              boxShadow: isDragging
                ? '0 16px 32px rgba(0,0,0,0.36)'
                : isSelected
                ? `0 0 0 3px ${theme.outerFrameBorder}, 0 10px 24px rgba(0,0,0,0.28)`
                : isHighlighted
                ? `0 0 0 3px ${colorSet.ring}, 0 8px 20px rgba(0,0,0,0.25)`
                : '0 6px 14px rgba(0,0,0,0.22)',
            }}
          >
            <div
              className="absolute inset-[5px] rounded-[7px]"
              style={{
                border: `1px solid rgba(255, 240, 200, 0.5)`,
              }}
            />

            <span
              className="font-display font-bold tracking-wider leading-none"
              style={{
                fontSize: '26px',
                color: colorSet.text,
                transform: 'rotate(-16deg)',
              }}
            >
              {table.displayNumber}
            </span>
            <span
              className="mt-2.5 text-[8.5px] font-semibold leading-tight text-center px-1.5"
              style={{ color: 'rgba(255, 246, 224, 0.92)' }}
            >
              VIP
            </span>
          </div>

          {showChairs && (
            <div className="flex flex-col justify-between h-[116px] ml-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span
                  key={`r-${idx}`}
                  className="block w-[7px] h-[14px] rounded-[2px]"
                  style={{
                    backgroundColor: theme.chairColor,
                    border: `1px solid ${theme.chairStroke}`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
        <span
          className="mt-1.5 text-[9.5px] font-semibold tracking-wide text-center leading-tight pointer-events-none"
          style={{ color: theme.labelTextColor }}
        >
          {table.label}
        </span>
      </button>
    );
  }

  const labelLines = table.label
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const circleSize = compact ? 38 : 42;
  const chairOrbit = compact ? 23 : 26;
  const chairCount = Math.min(Math.max(table.seats || 8, 4), 10);

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointerDrag}
      onPointerCancel={finishPointerDrag}
      onClick={handleClick}
      className={`group relative w-full h-full flex flex-col items-center justify-end rounded-md px-0.5 py-0.5 transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 ${
        isDimmed ? 'opacity-20' : 'opacity-100'
      }`}
      style={wrapperStyle}
      title={`โต๊ะ ${table.displayNumber} — ${labelLines.join(' / ')}${
        dragEnabled ? ' (ลากเพื่อย้ายตำแหน่ง)' : ''
      }`}
    >
      {/* Multi-line department label above the table */}
      {!compact && (
        <div className="w-full min-h-[34px] flex flex-col items-center justify-end mb-1.5 px-0.5 pointer-events-none">
          {labelLines.map((line, idx) => (
            <span
              key={idx}
              className="block w-full text-center font-semibold leading-[1.15] tracking-[0.005em] whitespace-nowrap overflow-hidden text-ellipsis"
              style={{
                fontSize: labelLines.length >= 3 ? '8.4px' : line.length > 14 ? '8.6px' : '9.4px',
                color: isHighlighted || isSelected ? colorSet.labelDot : theme.labelTextColor,
              }}
            >
              {line}
            </span>
          ))}
        </div>
      )}

      {/* Round banquet table with optional surrounding chairs */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-150 pointer-events-none ${
          isDragging ? 'scale-[1.15]' : isSelected || isHighlighted ? 'scale-[1.12]' : 'group-hover:scale-[1.09]'
        }`}
        style={{
          width: `${circleSize + 16}px`,
          height: `${circleSize + 16}px`,
        }}
      >
        {showChairs &&
          Array.from({ length: chairCount }).map((_, i) => {
            const angleDeg = (360 / chairCount) * i - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = Math.cos(angleRad) * chairOrbit;
            const y = Math.sin(angleRad) * chairOrbit;
            return (
              <span
                key={i}
                aria-hidden="true"
                className="absolute block rounded-[2px]"
                style={{
                  width: compact ? '6px' : '7px',
                  height: compact ? '4px' : '4.5px',
                  backgroundColor: theme.chairColor,
                  border: `0.7px solid ${theme.chairStroke}`,
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angleDeg + 90}deg)`,
                }}
              />
            );
          })}

        {/* Table linen circle */}
        <div
          data-table-disc={table.id}
          className="relative rounded-full flex items-center justify-center tabular-nums font-bold"
          style={{
            width: `${circleSize}px`,
            height: `${circleSize}px`,
            backgroundColor: colorSet.fill,
            border: `2px solid ${isSelected ? (theme.isDark ? '#FFFFFF' : '#0C1654') : colorSet.ring}`,
            color: colorSet.text,
            fontSize: compact ? '13.5px' : '15px',
            boxShadow: isDragging
              ? '0 12px 26px rgba(0,0,0,0.34)'
              : isSelected
              ? `0 0 0 3px ${theme.isDark ? '#D4AF6A' : '#0C1654'}, 0 6px 14px rgba(0,0,0,0.28)`
              : isHighlighted
              ? `0 0 0 3px ${colorSet.ring}, 0 6px 14px rgba(0,0,0,0.22)`
              : '0 2px 6px rgba(0,0,0,0.16)',
          }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-[3px] rounded-full"
            style={{
              border: '0.8px solid rgba(255,255,255,0.38)',
            }}
          />
          <span className="relative z-10 leading-none">{table.displayNumber}</span>
        </div>
      </div>
    </button>
  );
};
