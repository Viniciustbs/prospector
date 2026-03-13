export interface CostReport {
  year: number;
  month: number;
  usage: {
    textSearch: number;
    placeDetails: number;
    siteAnalysis: number;
    totalOperations: number;
  };
  costs: {
    textSearch: number;
    placeDetails: number;
    total: number;
  };
  pricing: {
    textSearchPer1k: number;
    placeDetailsPer1k: number;
  };
}
