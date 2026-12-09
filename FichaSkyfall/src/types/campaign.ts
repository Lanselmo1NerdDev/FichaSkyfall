import type { ClassId, ContentPackId } from './catalog';

export interface CampaignRestrictions {
  allowCurses: boolean;
  blockedLegacyIds: string[];
  blockedCurseIds: string[];
  blockedClassIds: ClassId[];
  blockedPathIds: string[];
  enabledPacks: ContentPackId[];
}

export const DEFAULT_CAMPAIGN_RESTRICTIONS: CampaignRestrictions = {
  allowCurses: true,
  blockedLegacyIds: [],
  blockedCurseIds: [],
  blockedClassIds: [],
  blockedPathIds: [],
  enabledPacks: ['core'],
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
