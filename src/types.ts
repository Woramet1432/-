export type ZoneKey =
  | 'vip'
  | 'production'
  | 'safety_ops'
  | 'admin'
  | 'marketing'
  | 'operations'
  | 'npd'
  | 'driver'
  | 'musician';

export type PosterThemeId =
  | 'navy_gala'
  | 'midnight_gold'
  | 'editorial_ivory'
  | 'emerald_gold'
  | 'burgundy_velvet'
  | 'sakura_rose'
  | 'ocean_teal'
  | 'new_year'
  | 'christmas';

export type PaletteMode = 'refined' | 'classic';

export interface TableItem {
  id: string; // "1".."50", "VP", or custom id
  displayNumber: string; // "1".."50", "VP", or custom label
  label: string; // Multi-line department label separated by "\n"
  zone: ZoneKey;
  col: number; // 1..6 for main grid (0 for musician corner)
  row: number; // 1..N for main grid
  rowSpan?: number;
  shape: 'circle' | 'vip_rect';
  seats: number;
  note?: string;
  offsetX?: number;
  offsetY?: number;
}

export interface ZoneMeta {
  key: ZoneKey;
  labelTh: string;
  labelEn: string;
  refined: {
    fill: string;
    ring: string;
    text: string;
    labelDot: string;
    softBg: string;
  };
  classic: {
    fill: string;
    ring: string;
    text: string;
    labelDot: string;
    softBg: string;
  };
}

export interface PosterDecorations {
  showChairs: boolean;
  showStageLights: boolean;
  showCornerOrnaments: boolean;
  showLegend: boolean;
  showAbZone: boolean;
  paletteMode: PaletteMode;
}

export interface PosterConfig {
  eventTitle: string;
  eventSubtitle: string;
  eventDate: string;
  eventVenue: string;
  footerNote: string;
  abLabel: string;
  abSubtitle: string;
  stageTitle: string;
  stageSubtitle: string;
  musicianZoneLabel: string;
}

export interface ThemeTokens {
  id: PosterThemeId;
  nameTh: string;
  nameEn: string;
  category: 'classic' | 'festive';
  festiveVariant?: 'new_year' | 'christmas';
  canvasBg: string;
  canvasGradient: string;
  innerFrameBorder: string;
  outerFrameBorder: string;
  ornamentColor: string;
  headerTitleColor: string;
  headerSubColor: string;
  headerMetaColor: string;
  dividerColor: string;
  labelTextColor: string;
  labelSubColor: string;
  chairColor: string;
  chairStroke: string;
  carpetColor: string;
  carpetBorder: string;
  alcoveBg: string;
  alcoveBorder: string;
  abBg: string;
  abBorder: string;
  abText: string;
  stageAccent: string;
  stageDeck: string;
  stageDeckSide: string;
  stageTruss: string;
  stageSpeaker: string;
  stageText: string;
  legendBg: string;
  legendBorder: string;
  legendText: string;
  footerText: string;
  logoPlateBg: string;
  logoPlateBorder: string;
  isDark: boolean;
  swatchPrimary: string;
  swatchAccent: string;
}
