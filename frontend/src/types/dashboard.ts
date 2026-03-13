export interface DashboardData {
  totalLeads: number;
  byClassification: Record<string, number>;
  byStatus: Record<string, number>;
  recentSearches: Array<{
    id: string;
    segment: string;
    city: string;
    totalFound: number;
    leadsGenerated: number;
    createdAt: string;
  }>;
}
