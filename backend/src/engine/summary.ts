import type { ClassId, SkyfallSheet } from '@/types';
import { dataRegistry } from '@/data/registry';

export interface SheetSummaryPayload {
  name: string;
  status: 'draft' | 'complete';
  level: number;
  legacyName: string;
  classLabel: string;
  pathLabel: string;
  hpCurrent: number;
  hpMax: number;
  epCurrent: number;
  epMax: number;
  playerName?: string;
}

export function buildSheetSummaryPayload(sheet: SkyfallSheet): SheetSummaryPayload {
  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const classLabel = (
    Object.entries(sheet.computed.classLevelsMap) as Array<[ClassId, number]>
  )
    .filter(([, lv]) => lv > 0)
    .map(([cid, lv]) => `${dataRegistry.getClassById(cid)?.name ?? cid} ${lv}`)
    .join(' / ');

  const pathLabel = sheet.pathIds
    .map((pid) => dataRegistry.getPathById(pid)?.name)
    .filter(Boolean)
    .join(', ');

  return {
    name: sheet.name,
    status: sheet.status,
    level: sheet.level,
    legacyName: legacy?.name ?? sheet.legacyId,
    classLabel,
    pathLabel,
    hpCurrent: sheet.session.currentHp,
    hpMax: sheet.computed.maxHp,
    epCurrent: sheet.session.currentEp,
    epMax: sheet.computed.maxEp,
    playerName: sheet.playerName,
  };
}
