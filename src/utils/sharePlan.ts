import {
  PosterConfig,
  PosterDecorations,
  PosterThemeId,
  TableItem,
  ZoneKey,
} from '../types';
import {
  INITIAL_DECORATIONS,
  INITIAL_POSTER_CONFIG,
  INITIAL_TABLES,
  POSTER_THEMES,
} from '../data/seatingData';

export interface PlanSnapshot {
  tables: TableItem[];
  themeId: PosterThemeId;
  config: PosterConfig;
  decorations: PosterDecorations;
}

interface CompactTableDiff {
  i: string;
  l?: string;
  z?: ZoneKey;
  s?: number;
  x?: number;
  y?: number;
}

interface CompactAddedTable {
  i: string;
  d: string;
  l: string;
  z: ZoneKey;
  c: number;
  r: number;
  sh: 'circle' | 'vip_rect';
  s: number;
  x?: number;
  y?: number;
}

interface CompactPlanPayload {
  v: 1;
  th?: PosterThemeId;
  c?: Partial<PosterConfig>;
  d?: Partial<PosterDecorations>;
  t?: CompactTableDiff[];
  a?: CompactAddedTable[];
  rm?: string[];
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toCompactPayload(plan: PlanSnapshot): CompactPlanPayload {
  const payload: CompactPlanPayload = { v: 1 };

  if (plan.themeId !== 'navy_gala') {
    payload.th = plan.themeId;
  }

  const configDiff: Partial<PosterConfig> = {};
  (Object.keys(INITIAL_POSTER_CONFIG) as Array<keyof PosterConfig>).forEach((k) => {
    if (plan.config[k] !== INITIAL_POSTER_CONFIG[k]) {
      configDiff[k] = plan.config[k];
    }
  });
  if (Object.keys(configDiff).length > 0) {
    payload.c = configDiff;
  }

  const decoDiff: Partial<PosterDecorations> = {};
  (Object.keys(INITIAL_DECORATIONS) as Array<keyof PosterDecorations>).forEach((k) => {
    if (plan.decorations[k] !== INITIAL_DECORATIONS[k]) {
      (decoDiff as Record<string, unknown>)[k] = plan.decorations[k];
    }
  });
  if (Object.keys(decoDiff).length > 0) {
    payload.d = decoDiff;
  }

  const baseMap = new Map(INITIAL_TABLES.map((t) => [t.id, t]));
  const currentIds = new Set(plan.tables.map((t) => t.id));
  const tableDiffs: CompactTableDiff[] = [];
  const addedTables: CompactAddedTable[] = [];
  const removedIds: string[] = [];

  for (const base of INITIAL_TABLES) {
    if (!currentIds.has(base.id)) {
      removedIds.push(base.id);
    }
  }

  for (const t of plan.tables) {
    const base = baseMap.get(t.id);
    if (!base) {
      const added: CompactAddedTable = {
        i: t.id,
        d: t.displayNumber,
        l: t.label,
        z: t.zone,
        c: t.col,
        r: t.row,
        sh: t.shape,
        s: t.seats,
      };
      const ox = Math.round(t.offsetX ?? 0);
      const oy = Math.round(t.offsetY ?? 0);
      if (ox !== 0) added.x = ox;
      if (oy !== 0) added.y = oy;
      addedTables.push(added);
      continue;
    }

    const diff: CompactTableDiff = { i: t.id };
    let changed = false;

    if (t.label !== base.label) {
      diff.l = t.label;
      changed = true;
    }
    if (t.zone !== base.zone) {
      diff.z = t.zone;
      changed = true;
    }
    if (t.seats !== base.seats) {
      diff.s = t.seats;
      changed = true;
    }
    const ox = Math.round(t.offsetX ?? 0);
    const oy = Math.round(t.offsetY ?? 0);
    if (ox !== 0) {
      diff.x = ox;
      changed = true;
    }
    if (oy !== 0) {
      diff.y = oy;
      changed = true;
    }

    if (changed) {
      tableDiffs.push(diff);
    }
  }

  if (tableDiffs.length > 0) {
    payload.t = tableDiffs;
  }
  if (addedTables.length > 0) {
    payload.a = addedTables;
  }
  if (removedIds.length > 0) {
    payload.rm = removedIds;
  }

  return payload;
}

function fromCompactPayload(payload: CompactPlanPayload): PlanSnapshot {
  const themeId: PosterThemeId =
    payload.th && POSTER_THEMES[payload.th] ? payload.th : 'navy_gala';

  const config: PosterConfig = {
    ...INITIAL_POSTER_CONFIG,
    ...(payload.c || {}),
  };

  const decorations: PosterDecorations = {
    ...INITIAL_DECORATIONS,
    ...(payload.d || {}),
  };

  const diffMap = new Map<string, CompactTableDiff>();
  if (Array.isArray(payload.t)) {
    for (const d of payload.t) {
      if (d && typeof d.i === 'string') {
        diffMap.set(d.i, d);
      }
    }
  }

  const removedSet = new Set<string>(
    Array.isArray(payload.rm) ? payload.rm : []
  );

  const tables: TableItem[] = INITIAL_TABLES.filter(
    (base) => !removedSet.has(base.id)
  ).map((base) => {
    const d = diffMap.get(base.id);
    if (!d) return { ...base };
    return {
      ...base,
      label: typeof d.l === 'string' ? d.l : base.label,
      zone: d.z || base.zone,
      seats: typeof d.s === 'number' ? d.s : base.seats,
      offsetX: typeof d.x === 'number' ? d.x : 0,
      offsetY: typeof d.y === 'number' ? d.y : 0,
    };
  });

  if (Array.isArray(payload.a)) {
    for (const a of payload.a) {
      if (!a || typeof a.i !== 'string') continue;
      tables.push({
        id: a.i,
        displayNumber: typeof a.d === 'string' ? a.d : a.i,
        label: typeof a.l === 'string' ? a.l : '',
        zone: a.z || 'operations',
        col: typeof a.c === 'number' ? a.c : 1,
        row: typeof a.r === 'number' ? a.r : 9,
        shape: a.sh === 'vip_rect' ? 'vip_rect' : 'circle',
        seats: typeof a.s === 'number' ? a.s : 8,
        offsetX: typeof a.x === 'number' ? a.x : 0,
        offsetY: typeof a.y === 'number' ? a.y : 0,
      });
    }
  }

  return { tables, themeId, config, decorations };
}

export function buildShareUrl(plan: PlanSnapshot): string {
  const payload = toCompactPayload(plan);
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  const encoded = bytesToBase64Url(bytes);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#plan=${encoded}`;
}

export function readPlanFromUrlHash(): PlanSnapshot | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.includes('plan=')) return null;
    const match = hash.match(/[#&]plan=([A-Za-z0-9\-_]+)/);
    if (!match?.[1]) return null;
    const bytes = base64UrlToBytes(match[1]);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactPlanPayload;
    if (!parsed || parsed.v !== 1) return null;
    return fromCompactPayload(parsed);
  } catch {
    return null;
  }
}

export function exportPlanJsonFile(plan: PlanSnapshot): void {
  const payload = {
    app: 'siam-steel-banquet-plan',
    exportedAt: new Date().toISOString(),
    ...toCompactPayload(plan),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `siam-steel-banquet-plan-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parsePlanJsonText(text: string): PlanSnapshot | null {
  try {
    const parsed = JSON.parse(text) as CompactPlanPayload & {
      tables?: TableItem[];
      themeId?: PosterThemeId;
      config?: PosterConfig;
      decorations?: PosterDecorations;
    };
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.v === 1) {
      return fromCompactPayload(parsed);
    }

    if (Array.isArray(parsed.tables) && parsed.tables.length > 0) {
      return {
        tables: parsed.tables,
        themeId:
          parsed.themeId && POSTER_THEMES[parsed.themeId]
            ? parsed.themeId
            : 'navy_gala',
        config: { ...INITIAL_POSTER_CONFIG, ...(parsed.config || {}) },
        decorations: { ...INITIAL_DECORATIONS, ...(parsed.decorations || {}) },
      };
    }

    return null;
  } catch {
    return null;
  }
}
