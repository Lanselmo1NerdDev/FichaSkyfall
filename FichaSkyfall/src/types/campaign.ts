import type { ClassId, ContentPackId } from './catalog';

export type OfficialScenarioId =
  | 'padrao'
  | 'codinome-ampulheta'
  | 'sinfonia-sangue-macabro';

export type CampaignScenarioId = OfficialScenarioId | 'proprio';

export interface CampaignRestrictions {
  allowCurses: boolean;
  blockedLegacyIds: string[];
  blockedCurseIds: string[];
  blockedClassIds: ClassId[];
  blockedPathIds: string[];
  enabledPacks: ContentPackId[];
  /** Versão do cenário de Skyfall RPG (ou 'proprio' para cenário personalizado) */
  worldScenario?: CampaignScenarioId;
  /**
   * Em Cenário Próprio ('proprio'), define se a campanha usa os mapas oficiais de Skyfall (true)
   * ou apenas mapas configurados pelo Mestre (false). Nos cenários oficiais é sempre true.
   */
  useOfficialMaps?: boolean;
  /**
   * Quando worldScenario === 'proprio' e useOfficialMaps === true, define qual mapa oficial
   * base de Skyfall será carregado (padrão: 'padrao' — Continente de Opath).
   */
  officialMapScenario?: OfficialScenarioId;
}

export const DEFAULT_CAMPAIGN_RESTRICTIONS: CampaignRestrictions = {
  allowCurses: true,
  blockedLegacyIds: [],
  blockedCurseIds: [],
  blockedClassIds: [],
  blockedPathIds: [],
  enabledPacks: ['core'],
  worldScenario: 'padrao',
  useOfficialMaps: true,
};

export interface Campaign {
  id: string;
  ownerId: string;
  name: string;
  startingLevel: number; // 1..12
  restrictions: CampaignRestrictions;
  inviteToken: string;
  status: 'active' | 'archived';
  createdAt: string;
}

export interface CampaignMember {
  campaignId: string;
  userId: string;
  displayName: string;
  role: 'master' | 'player';
  joinedAt: string;
}
