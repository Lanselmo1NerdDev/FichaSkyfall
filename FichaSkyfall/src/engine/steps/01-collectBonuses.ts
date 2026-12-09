import type { SheetBonus, SkyfallSheet } from '@/types';
import { dataRegistry } from '@/data/registry';

/**
 * Step 1: Zera `appliedBonuses` e coleta todos os bônus passivos declarativos
 * de Legado, Herança, Maldição, Antecedente, Classes/Sub-escolhas, Trilhas,
 * Talentos, Equipamentos e Condições.
 */
export function collectSheetBonuses(sheet: SkyfallSheet): SheetBonus[] {
  const bonuses: SheetBonus[] = [];

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  if (legacy?.sheetBonuses) bonuses.push(...legacy.sheetBonuses);

  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  if (heritage?.sheetBonuses) bonuses.push(...heritage.sheetBonuses);

  if (sheet.curseId) {
    const curse = dataRegistry.getCurseById(sheet.curseId);
    if (curse?.sheetBonuses) bonuses.push(...curse.sheetBonuses);
  }

  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  if (background?.sheetBonuses) bonuses.push(...background.sheetBonuses);

  // Classes e sub-escolhas (Estilo de Combate, Especialidade, Tradição Ocultista)
  const seenClasses = new Set(sheet.classLevels.map((cl) => cl.classId));
  for (const classId of seenClasses) {
    const cls = dataRegistry.getClassById(classId);
    if (!cls) continue;
    for (const ability of cls.abilities) {
      if (ability.sheetBonuses) bonuses.push(...ability.sheetBonuses);
    }
    const subOptions = cls.subChoices?.options ?? [];
    for (const opt of subOptions) {
      if (
        (opt.id === sheet.fightingStyleId ||
          opt.id === sheet.specialtyId ||
          opt.id === sheet.occultistTradition) &&
        opt.sheetBonuses
      ) {
        bonuses.push(...opt.sheetBonuses);
      }
    }
  }

  // Trilhas
  for (const pathId of sheet.pathIds) {
    const path = dataRegistry.getPathById(pathId);
    if (path?.sheetBonuses) bonuses.push(...path.sheetBonuses);
  }

  // Talentos selecionados
  for (const talentId of sheet.talentIds) {
    const talent = dataRegistry.getTalentById(talentId);
    if (talent?.sheetBonuses) bonuses.push(...talent.sheetBonuses);
  }

  // Condições ativas
  for (const condId of sheet.session.activeConditionIds) {
    const cond = dataRegistry.getConditionById(condId);
    if (cond?.sheetBonuses) bonuses.push(...cond.sheetBonuses);
  }

  // Equipamentos equipados / sintonizados
  const activeEquipIds = new Set<string>(
    [
      sheet.equippedArmorId,
      sheet.equippedShieldId,
      sheet.wieldedMainHandId,
      sheet.wieldedOffHandId,
      ...Object.values(sheet.wornClothingSlots),
    ].filter((id): id is string => Boolean(id))
  );

  for (const item of sheet.inventory) {
    if (!item.catalogId || !activeEquipIds.has(item.instanceId)) continue;
    const def = dataRegistry.getEquipmentById(item.catalogId);
    if (def?.sheetBonuses) bonuses.push(...def.sheetBonuses);
  }

  return bonuses;
}
