export interface SearchResult {
  totalFound: number;
  leadsGenerated: number;
  leads: Array<{
    name: string;
    address?: string;
    phone?: string;
    website?: string;
    classification: string;
    responseTimeMs?: number;
  }>;
}

export interface ProgressStep {
  type: string;
  message: string;
  current?: number;
  total?: number;
}
