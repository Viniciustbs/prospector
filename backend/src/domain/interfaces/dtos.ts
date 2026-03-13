import { Classification } from '../entities/classification';
import { LeadStatus } from '../entities/leadStatus';

export interface SearchRequestDto {
  segment: string;
  city: string;
}

export interface CreateLeadDto {
  placeId?: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  segment: string;
  city: string;
  classification: Classification;
  responseTimeMs?: number;
  hasTitle?: boolean;
  hasMetaDescription?: boolean;
  hasHeadings?: boolean;
  isSpaNoSsr?: boolean;
  siteBuilderName?: string;
  titleContent?: string;
  metaDescriptionContent?: string;
}

export interface UpdateLeadStatusDto {
  status: LeadStatus;
}

export interface UpdateLeadNotesDto {
  notes: string;
}

export interface LeadFiltersDto {
  classification?: Classification;
  status?: LeadStatus;
  segment?: string;
  city?: string;
}

export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  phone?: string;
  website?: string;
}

export interface DashboardStats {
  totalLeads: number;
  byClassification: Record<string, number>;
  byStatus: Record<string, number>;
  recentSearches: Array<{
    id: string;
    segment: string;
    city: string;
    totalFound: number;
    leadsGenerated: number;
    createdAt: Date;
  }>;
}
