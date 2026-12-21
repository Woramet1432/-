import React, { useCallback, useRef, useState } from 'react';
import {
  PosterConfig,
  PosterDecorations,
  TableItem,
  ThemeTokens,
  ZoneKey,
} from '../types';
import { OFFICIAL_LOGO_PATH, ZONES, ZONE_ORDER } from '../data/seatingData';
import { StageIllustration } from './StageIllustration';
import { BanquetTableNode } from './BanquetTableNode';
import { FestiveDecorations } from './FestiveDecorations';

interface GuideSnapshot {
  dragId: string;
  boardWidth: number;
  boardHeight: number;
  boardCenterX: number;
  homeCx: number;
  homeCy: number;
  discSize: number;
  discHeight: number;
  others: Array<{ id: string; cx: number; cy: number }>;
}

interface ActiveGuides {
  vertical: { x: number; y1: number; y2: number; label?: string; dots: number[] } | null;
  horizontal: { y: number; x1: number; x2: number; label?: string; dots: number[] } | null;
  home: { cx: number; cy: number; w: number; h: number; isRect: boolean } | null;
}

const SNAP_THRESHOLD = 7;

interface PosterCanvasProps {
  tables: TableItem[];
  theme: ThemeTokens;
  config: PosterConfig;
  decorations: PosterDecorations;
  selectedTableId: string | null;
  activeZoneFilter: ZoneKey | null;
  matchingIds: Set<string> | null;
  dragEnabled: boolean;
  zoom: number;
  onSelectTable: (tableId: string) => void;
  onBeforeTableDrag?: () => void;
  onMoveTable: (tableId: string, offsetX: number, offsetY: number) => void;
  onToggleZoneFilter: (zone: ZoneKey) => void;
  posterRef: React.RefObject<HTMLDivElement | null>;
}

function CornerOrnament({
  color,
  position,
}: {
  color: string;
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotateMap = {
    tl: 'rotate(0)',
    tr: 'rotate(90)',
    bl: 'rotate(270)',
    br: 'rotate(180)',
  };
  const posClass = {
    tl: 'top-3 left-3',
    tr: 'top-3 right-3',
    bl: 'bottom-3 left-3',
    br: 'bottom-3 right-3',
  };

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      className={`absolute ${posClass[position]} pointer-events-none`}
      style={{ transform: rotateMap[position] }}
      aria-hidden="true"
    >
      <path
        d="M2 30V8C2 4.686 4.686 2 8 2H30"
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
      <path
        d="M7 26V10C7 8.343 8.343 7 10 7H26"
        fill="none"
        stroke={color}
        strokeWidth="0.9"
        opacity="0.7"
      />
      <rect x="1.5" y="1.5" width="4" height="4" fill={color} />
    </svg>
  );
}

export const PosterCanvas: React.FC<PosterCanvasProps> = ({
  tables,
  theme,
  config,
  decorations,
  selectedTableId,
  activeZoneFilter,
  matchingIds,
  dragEnabled,
  zoom,
  onSelectTable,
  onBeforeTableDrag,
  onMoveTable,
  onToggleZoneFilter,
  posterRef,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const guideSnapshotRef = useRef<GuideSnapshot | null>(null);
  const [activeGuides, setActiveGuides] = useState<ActiveGuides>({
    vertical: null,
    horizontal: null,
    home: null,
  });

  const tableMap = React.useMemo(() => {
    const map = new Map<string, TableItem>();
    for (const t of tables) map.set(t.id, t);
    return map;
  }, [tables]);

  const handleDragStart = useCallback(
    (tableId: string) => {
      onBeforeTableDrag?.();
      const board = boardRef.current;
      if (!board) return;

      const boardRect = board.getBoundingClientRect();
      const boardWidth = board.offsetWidth;
      const boardHeight = board.offsetHeight;
      if (!boardWidth || !boardRect.width) return;

      const scale = boardRect.width / boardWidth;
      const discs = board.querySelectorAll<HTMLElement>('[data-table-disc]');
      const others: Array<{ id: string; cx: number; cy: number }> = [];

      let homeCx = 0;
      let homeCy = 0;
      let discSize = 42;
      let discHeight = 42;

      const dragged = tableMap.get(tableId);
      const curOffX = dragged?.offsetX ?? 0;
      const curOffY = dragged?.offsetY ?? 0;

      discs.forEach((el) => {
        const id = el.dataset.tableDisc;
        if (!id) return;
        const rect = el.getBoundingClientRect();
        const cx = (rect.left + rect.width / 2 - boardRect.left) / scale;
        const cy = (rect.top + rect.height / 2 - boardRect.top) / scale;
        if (id === tableId) {
          homeCx = cx - curOffX;
          homeCy = cy - curOffY;
          discSize = rect.width / scale;
          discHeight = rect.height / scale;
        } else {
          others.push({ id, cx, cy });
        }
      });

      guideSnapshotRef.current = {
        dragId: tableId,
        boardWidth,
        boardHeight,
        boardCenterX: boardWidth / 2,
        homeCx,
        homeCy,
        discSize,
        discHeight,
        others,
      };
    },
    [tableMap, onBeforeTableDrag]
  );

  const handleGuidedMove = useCallback(
    (tableId: string, rawOffsetX: number, rawOffsetY: number) => {
      const snap = guideSnapshotRef.current;
      if (!snap || snap.dragId !== tableId) {
        onMoveTable(tableId, rawOffsetX, rawOffsetY);
        return;
      }

      const rawCx = snap.homeCx + rawOffsetX;
      const rawCy = snap.homeCy + rawOffsetY;

      let bestDx = SNAP_THRESHOLD + 1;
      let snappedX = rawOffsetX;
      let vTargetX: number | null = null;
      let vLabel: string | undefined;

      // Vertical candidates: poster center, home slot, other tables
      const checkV = (candidateX: number, label?: string) => {
        const diff = Math.abs(candidateX - rawCx);
        if (diff <= SNAP_THRESHOLD && diff < bestDx) {
          bestDx = diff;
          vTargetX = candidateX;
          vLabel = label;
          snappedX = Math.round(candidateX - snap.homeCx);
        }
      };

      checkV(snap.boardCenterX, 'กึ่งกลางผัง');
      checkV(snap.homeCx, 'ตำแหน่งเดิม');
      for (const o of snap.others) {
        checkV(o.cx);
      }

      let bestDy = SNAP_THRESHOLD + 1;
      let snappedY = rawOffsetY;
      let hTargetY: number | null = null;
      let hLabel: string | undefined;

      const checkH = (candidateY: number, label?: string) => {
        const diff = Math.abs(candidateY - rawCy);
        if (diff <= SNAP_THRESHOLD && diff < bestDy) {
          bestDy = diff;
          hTargetY = candidateY;
          hLabel = label;
          snappedY = Math.round(candidateY - snap.homeCy);
        }
      };

      checkH(snap.homeCy, 'ตำแหน่งเดิม');
      for (const o of snap.others) {
        checkH(o.cy);
      }

      const finalCx = snap.homeCx + snappedX;
      const finalCy = snap.homeCy + snappedY;

      // Collect matching sibling centers along the snapped vertical/horizontal lines
      let vertical: ActiveGuides['vertical'] = null;
      if (vTargetX !== null) {
        const matchedYs = snap.others
          .filter((o) => Math.abs(o.cx - vTargetX!) < 1.5)
          .map((o) => o.cy);
        const allYs = [finalCy, ...matchedYs];
        const y1 = Math.max(12, Math.min(...allYs) - 36);
        const y2 = Math.min(snap.boardHeight - 12, Math.max(...allYs) + 36);
        vertical = {
          x: vTargetX,
          y1: vLabel === 'กึ่งกลางผัง' ? 16 : y1,
          y2: vLabel === 'กึ่งกลางผัง' ? snap.boardHeight - 16 : y2,
          label: vLabel,
          dots: matchedYs,
        };
      }

      let horizontal: ActiveGuides['horizontal'] = null;
      if (hTargetY !== null) {
        const matchedXs = snap.others
          .filter((o) => Math.abs(o.cy - hTargetY!) < 1.5)
          .map((o) => o.cx);
        const allXs = [finalCx, ...matchedXs];
        const x1 = Math.max(12, Math.min(...allXs) - 36);
        const x2 = Math.min(snap.boardWidth - 12, Math.max(...allXs) + 36);
        horizontal = {
          y: hTargetY,
          x1,
          x2,
          label: hLabel,
          dots: matchedXs,
        };
      }

      const movedAway = Math.hypot(snappedX, snappedY) > 8;
      setActiveGuides({
        vertical,
        horizontal,
        home: movedAway
          ? {
              cx: snap.homeCx,
              cy: snap.homeCy,
              w: snap.discSize,
              h: snap.discHeight,
              isRect: tableMap.get(tableId)?.shape === 'vip_rect',
            }
          : null,
      });

      onMoveTable(tableId, snappedX, snappedY);
    },
    [onMoveTable, tableMap]
  );

  const handleDragEnd = useCallback(() => {
    guideSnapshotRef.current = null;
    setActiveGuides({ vertical: null, horizontal: null, home: null });
  }, []);

  const musicianTop = tableMap.get('50');
  const musicianBottom = tableMap.get('49');

  const zoneCounts = React.useMemo(() => {
    const counts: Record<ZoneKey, number> = {
      vip: 0,
      production: 0,
      safety_ops: 0,
      admin: 0,
      marketing: 0,
      operations: 0,
      npd: 0,
      driver: 0,
      musician: 0,
    };
    for (const t of tables) {
      counts[t.zone] = (counts[t.zone] || 0) + 1;
    }
    return counts;
  }, [tables]);

  const isTableDimmed = (id: string, zone: ZoneKey) => {
    if (matchingIds && !matchingIds.has(id)) return true;
    if (activeZoneFilter && zone !== activeZoneFilter) return true;
    return false;
  };

  const isTableHighlighted = (id: string, zone: ZoneKey) => {
    if (matchingIds && matchingIds.has(id)) return true;
    if (activeZoneFilter && zone === activeZoneFilter) return true;
    return false;
  };

  // Pre-build 6 columns for main grid with dynamic row count so added tables never clip
  const mainGridTables = tables.filter((t) => t.col >= 1 && t.col <= 6);
  const maxRow = Math.max(
    9,
    ...mainGridTables.map((t) => t.row + (t.rowSpan || 1) - 1)
  );

  return (
    <div
      ref={posterRef}
      className="print-poster-frame relative mx-auto overflow-hidden select-none"
      style={{
        width: '920px',
        backgroundColor: theme.canvasBg,
        backgroundImage: theme.canvasGradient,
        boxShadow: theme.isDark
          ? '0 24px 60px rgba(9, 16, 42, 0.45)'
          : '0 20px 52px rgba(12, 22, 84, 0.14)',
        borderRadius: '4px',
        border: `3px solid ${theme.outerFrameBorder}`,
      }}
    >
      {/* Inner delicate gold/accent frame */}
      <div
        ref={boardRef}
        className={`relative m-[10px] px-[26px] pb-[20px] ${
          theme.festiveVariant ? 'pt-[34px]' : 'pt-[22px]'
        }`}
        style={{
          border: `1px solid ${theme.innerFrameBorder}`,
        }}
      >
        {/* Seasonal New Year / Christmas SVG Ornaments */}
        <FestiveDecorations variant={theme.festiveVariant} />
        {/* Live Alignment Guide Overlay (visible only while dragging) */}
        {(activeGuides.vertical || activeGuides.horizontal || activeGuides.home) && (
          <svg
            aria-hidden="true"
            className="no-print absolute inset-0 w-full h-full pointer-events-none z-50 overflow-visible"
          >
            {/* Subtle ghost outline at the dragged table's home position */}
            {activeGuides.home &&
              (activeGuides.home.isRect ? (
                <rect
                  x={activeGuides.home.cx - activeGuides.home.w / 2}
                  y={activeGuides.home.cy - activeGuides.home.h / 2}
                  width={activeGuides.home.w}
                  height={activeGuides.home.h}
                  rx="12"
                  fill="none"
                  stroke={theme.isDark ? '#E2C27F' : '#0284C7'}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
              ) : (
                <circle
                  cx={activeGuides.home.cx}
                  cy={activeGuides.home.cy}
                  r={activeGuides.home.w / 2}
                  fill="none"
                  stroke={theme.isDark ? '#E2C27F' : '#0284C7'}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
              ))}

            {/* Vertical snap guide line */}
            {activeGuides.vertical && (
              <g>
                <line
                  x1={activeGuides.vertical.x}
                  y1={activeGuides.vertical.y1}
                  x2={activeGuides.vertical.x}
                  y2={activeGuides.vertical.y2}
                  stroke={theme.isDark ? '#F5D06F' : '#0284C7'}
                  strokeWidth="1.25"
                  strokeDasharray={activeGuides.vertical.label === 'กึ่งกลางผัง' ? '5 4' : '3 3'}
                />
                {activeGuides.vertical.dots.map((dy, idx) => (
                  <circle
                    key={`vd-${idx}`}
                    cx={activeGuides.vertical!.x}
                    cy={dy}
                    r="3.2"
                    fill={theme.isDark ? '#F5D06F' : '#0284C7'}
                  />
                ))}
                {activeGuides.vertical.label && (
                  <g>
                    <rect
                      x={activeGuides.vertical.x - 32}
                      y={activeGuides.vertical.y1 + 6}
                      width="64"
                      height="17"
                      rx="4"
                      fill={theme.isDark ? '#F5D06F' : '#0284C7'}
                    />
                    <text
                      x={activeGuides.vertical.x}
                      y={activeGuides.vertical.y1 + 17.5}
                      textAnchor="middle"
                      fill={theme.isDark ? '#09102A' : '#FFFFFF'}
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        fontFamily: '"IBM Plex Sans Thai", sans-serif',
                      }}
                    >
                      {activeGuides.vertical.label}
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* Horizontal snap guide line */}
            {activeGuides.horizontal && (
              <g>
                <line
                  x1={activeGuides.horizontal.x1}
                  y1={activeGuides.horizontal.y}
                  x2={activeGuides.horizontal.x2}
                  y2={activeGuides.horizontal.y}
                  stroke={theme.isDark ? '#F5D06F' : '#0284C7'}
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                />
                {activeGuides.horizontal.dots.map((dx, idx) => (
                  <circle
                    key={`hd-${idx}`}
                    cx={dx}
                    cy={activeGuides.horizontal!.y}
                    r="3.2"
                    fill={theme.isDark ? '#F5D06F' : '#0284C7'}
                  />
                ))}
                {activeGuides.horizontal.label && (
                  <g>
                    <rect
                      x={activeGuides.horizontal.x1 + 4}
                      y={activeGuides.horizontal.y - 21}
                      width="62"
                      height="17"
                      rx="4"
                      fill={theme.isDark ? '#F5D06F' : '#0284C7'}
                    />
                    <text
                      x={activeGuides.horizontal.x1 + 35}
                      y={activeGuides.horizontal.y - 9.5}
                      textAnchor="middle"
                      fill={theme.isDark ? '#09102A' : '#FFFFFF'}
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        fontFamily: '"IBM Plex Sans Thai", sans-serif',
                      }}
                    >
                      {activeGuides.horizontal.label}
                    </text>
                  </g>
                )}
              </g>
            )}
          </svg>
        )}
        {decorations.showCornerOrnaments && (
          <>
            <CornerOrnament color={theme.ornamentColor} position="tl" />
            <CornerOrnament color={theme.ornamentColor} position="tr" />
            <CornerOrnament color={theme.ornamentColor} position="bl" />
            <CornerOrnament color={theme.ornamentColor} position="br" />
          </>
        )}

        {/* Header: Official Siam Steel Logo + Event Title */}
        <header className="flex items-center justify-between gap-6 pb-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="shrink-0 flex items-center justify-center rounded-md overflow-hidden"
              style={{
                width: '78px',
                height: '78px',
                backgroundColor: theme.logoPlateBg,
                border: `1px solid ${theme.logoPlateBorder}`,
                padding: '4px',
                boxShadow: theme.isDark ? '0 4px 14px rgba(0,0,0,0.35)' : 'none',
              }}
            >
              <img
                src={OFFICIAL_LOGO_PATH}
                alt="Siam Steel Service Center"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <p
                className="text-[11px] font-semibold tracking-[0.14em] uppercase leading-tight"
                style={{ color: theme.headerSubColor }}
              >
                {config.eventVenue}
              </p>
              <h1
                className="mt-1 font-bold leading-[1.18] tracking-[-0.01em]"
                style={{
                  fontSize: '28px',
                  color: theme.headerTitleColor,
                }}
              >
                {config.eventTitle}
              </h1>
              <p
                className="mt-1 text-[12.5px] font-medium tracking-[0.02em]"
                style={{ color: theme.headerMetaColor }}
              >
                {config.eventSubtitle}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right max-w-[240px]">
            <p
              className="font-display italic font-semibold text-[15px] leading-snug"
              style={{ color: theme.headerSubColor }}
            >
              Seating Chart
            </p>
            <p
              className="mt-0.5 text-[11.5px] font-medium leading-relaxed"
              style={{ color: theme.headerMetaColor }}
            >
              {config.eventDate}
            </p>
            <p
              className="mt-0.5 text-[11px] tabular-nums"
              style={{ color: theme.labelSubColor }}
            >
              รวม {tables.filter((t) => t.id !== 'VP').length} โต๊ะ · 1 โต๊ะ VIP
            </p>
          </div>
        </header>

        {/* Decorative divider hairline */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-[1px]" style={{ backgroundColor: theme.dividerColor }} />
          <div
            className="w-2 h-2 rotate-45 shrink-0"
            style={{ backgroundColor: theme.stageAccent }}
            aria-hidden="true"
          />
          <div className="flex-1 h-[1px]" style={{ backgroundColor: theme.dividerColor }} />
        </div>

        {/* Top Stage Row: AB Booth | Center Stage | Musicians (50 & 49) */}
        <div className="grid grid-cols-[118px_1fr_118px] items-center gap-4 mb-5 px-2">
          {/* Left: AB Zone */}
          <div className="flex flex-col items-center justify-center">
            {decorations.showAbZone && (
              <div
                className="w-[74px] h-[112px] rounded-md flex flex-col items-center justify-center px-2 text-center shadow-sm"
                style={{
                  backgroundColor: theme.abBg,
                  border: `1.5px solid ${theme.abBorder}`,
                }}
              >
                <span
                  className="font-display font-bold text-[24px] tracking-widest leading-none"
                  style={{
                    color: theme.abText,
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                  }}
                >
                  {config.abLabel}
                </span>
              </div>
            )}
            {decorations.showAbZone && config.abSubtitle && (
              <span
                className="mt-1.5 text-[9px] font-medium text-center leading-tight"
                style={{ color: theme.labelSubColor }}
              >
                {config.abSubtitle}
              </span>
            )}
          </div>

          {/* Center: Architectural Stage */}
          <div className="flex items-center justify-center">
            <StageIllustration
              theme={theme}
              stageTitle={config.stageTitle}
              stageSubtitle={config.stageSubtitle}
              showLights={decorations.showStageLights}
            />
          </div>

          {/* Right: Musicians Alcove (Tables 50 & 49) */}
          <div
            className="rounded-lg px-2 py-2 flex flex-col items-center justify-center"
            style={{
              backgroundColor: theme.alcoveBg,
              border: `1.2px dashed ${theme.alcoveBorder}`,
            }}
          >
            {musicianTop && (
              <BanquetTableNode
                table={musicianTop}
                theme={theme}
                paletteMode={decorations.paletteMode}
                showChairs={false}
                isSelected={selectedTableId === musicianTop.id}
                isHighlighted={isTableHighlighted(musicianTop.id, musicianTop.zone)}
                isDimmed={isTableDimmed(musicianTop.id, musicianTop.zone)}
                dragEnabled={dragEnabled}
                zoom={zoom}
                onSelect={onSelectTable}
                onDragStart={handleDragStart}
                onMove={handleGuidedMove}
                onDragEnd={handleDragEnd}
                compact
              />
            )}
            <span
              className="my-0.5 text-[10.5px] font-semibold tracking-wide text-center"
              style={{ color: theme.labelTextColor }}
            >
              {config.musicianZoneLabel}
            </span>
            {musicianBottom && (
              <BanquetTableNode
                table={musicianBottom}
                theme={theme}
                paletteMode={decorations.paletteMode}
                showChairs={false}
                isSelected={selectedTableId === musicianBottom.id}
                isHighlighted={isTableHighlighted(musicianBottom.id, musicianBottom.zone)}
                isDimmed={isTableDimmed(musicianBottom.id, musicianBottom.zone)}
                dragEnabled={dragEnabled}
                zoom={zoom}
                onSelect={onSelectTable}
                onDragStart={handleDragStart}
                onMove={handleGuidedMove}
                onDragEnd={handleDragEnd}
                compact
              />
            )}
          </div>
        </div>

        {/* Main 6-Column Seating Chart Grid */}
        <div className="relative">
          <div
            className="relative z-10 grid items-stretch"
            style={{
              gridTemplateColumns: 'repeat(6, 1fr)',
              gridTemplateRows: `repeat(${maxRow}, 98px)`,
              columnGap: '10px',
              rowGap: '4px',
            }}
          >
            {mainGridTables.map((table) => {
              const cssCol = table.col;
              const cssRowStart = table.row;
              const cssRowEnd = table.row + (table.rowSpan || 1);

              return (
                <div
                  key={table.id}
                  className="flex items-stretch justify-center min-w-0"
                  style={{
                    gridColumn: `${cssCol} / ${cssCol + 1}`,
                    gridRow: `${cssRowStart} / ${cssRowEnd}`,
                  }}
                >
                  <BanquetTableNode
                    table={table}
                    theme={theme}
                    paletteMode={decorations.paletteMode}
                    showChairs={decorations.showChairs}
                    isSelected={selectedTableId === table.id}
                    isHighlighted={isTableHighlighted(table.id, table.zone)}
                    isDimmed={isTableDimmed(table.id, table.zone)}
                    dragEnabled={dragEnabled}
                    zoom={zoom}
                    onSelect={onSelectTable}
                    onDragStart={handleDragStart}
                    onMove={handleGuidedMove}
                    onDragEnd={handleDragEnd}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Color Legend */}
        {decorations.showLegend && (
          <div
            className="mt-5 px-4 py-3 rounded-md"
            style={{
              backgroundColor: theme.legendBg,
              border: `1px solid ${theme.legendBorder}`,
            }}
          >
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {ZONE_ORDER.map((zoneKey) => {
                const count = zoneCounts[zoneKey];
                if (!count) return null;
                const zone = ZONES[zoneKey];
                const colors = zone[decorations.paletteMode];
                const isActive = activeZoneFilter === zoneKey;

                return (
                  <button
                    key={zoneKey}
                    type="button"
                    onClick={() => onToggleZoneFilter(zoneKey)}
                    className={`flex items-center gap-1.5 text-[10.5px] font-medium transition-opacity cursor-pointer ${
                      activeZoneFilter && !isActive ? 'opacity-35' : 'opacity-100'
                    }`}
                    style={{ color: theme.legendText }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: colors.fill,
                        border: `1px solid ${colors.ring}`,
                      }}
                    />
                    <span className="whitespace-nowrap">{zone.labelTh}</span>
                    <span className="tabular-nums opacity-65">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Poster Footer */}
        <footer className="mt-3 pt-2.5 flex items-center justify-between gap-4 border-t" style={{ borderColor: theme.dividerColor }}>
          <p className="text-[10.5px] font-medium" style={{ color: theme.footerText }}>
            {config.footerNote}
          </p>
          <p
            className="text-[10px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0"
            style={{ color: theme.headerSubColor }}
          >
            Siam Steel Service Center
          </p>
        </footer>
      </div>
    </div>
  );
};
