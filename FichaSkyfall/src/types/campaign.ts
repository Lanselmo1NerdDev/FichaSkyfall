import type { ClassId, ContentPackId } from './catalog';

export type CampaignScenarioId =
  | 'padrao'
  | 'codinome-ampulheta'
  | 'sinfonia-sangue-macabro';

export interface CampaignRestrictions {
  allowCurses: boolean;
  blockedLegacyIds: string[];
  blockedCurseIds: string[];
  blockedClassIds: ClassId[];
  blockedPathIds: string[];
  enabledPacks: ContentPackId[];
  /** Versão do cenário de Skyfall RPG que define o mapa geral do continente na campanha */
  worldScenario?: CampaignScenarioId;
}

export const DEFAULT_CAMPAIGN_RESTRICTIONS: CampaignRestrictions = {
  allowCurses: true,
  blockedLegacyIds: [],
  blockedCurseIds: [],
  blockedClassIds: [],
  blockedPathIds: [],
  enabledPacks: ['core'],
  worldScenario: 'padrao',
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
