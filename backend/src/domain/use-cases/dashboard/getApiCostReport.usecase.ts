import { ApiUsageLogRepository } from '../../../repositories/apiUsageLog.repository';
import { config } from '../../../configs/config';

export const getApiCostReport = async (year: number, month: number) => {
  const usage = await ApiUsageLogRepository.findMonthlyAggregated(year, month);

  const costs = {
    textSearch: (usage.totalTextSearch / 1000) * config.pricing.textSearchPer1k,
    placeDetails: (usage.totalPlaceDetails / 1000) * config.pricing.placeDetailsPer1k,
  };

  return {
    year,
    month,
    usage: {
      textSearch: usage.totalTextSearch,
      placeDetails: usage.totalPlaceDetails,
      siteAnalysis: usage.totalSiteAnalysis,
      totalOperations: usage.totalOperations,
    },
    costs: {
      textSearch: Math.round(costs.textSearch * 100) / 100,
      placeDetails: Math.round(costs.placeDetails * 100) / 100,
      total: Math.round((costs.textSearch + costs.placeDetails) * 100) / 100,
    },
    pricing: {
      textSearchPer1k: config.pricing.textSearchPer1k,
      placeDetailsPer1k: config.pricing.placeDetailsPer1k,
    },
  };
};
