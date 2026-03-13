import { query } from '../infra/database/pool';

interface CreateApiUsageLogDto {
  searchHistoryId: string;
  textSearchCalls: number;
  placeDetailsCalls: number;
  siteAnalysisCalls: number;
}

interface MonthlyAggregated {
  totalTextSearch: number;
  totalPlaceDetails: number;
  totalSiteAnalysis: number;
  totalOperations: number;
}

export const ApiUsageLogRepository = {
  create: async (data: CreateApiUsageLogDto) => {
    const result = await query(
      `INSERT INTO api_usage_log (search_history_id, text_search_calls, place_details_calls, site_analysis_calls)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.searchHistoryId, data.textSearchCalls, data.placeDetailsCalls, data.siteAnalysisCalls],
    );
    return result.rows[0];
  },

  findMonthlyAggregated: async (year: number, month: number): Promise<MonthlyAggregated> => {
    const result = await query(
      `SELECT
         COALESCE(SUM(text_search_calls), 0)::int AS total_text_search,
         COALESCE(SUM(place_details_calls), 0)::int AS total_place_details,
         COALESCE(SUM(site_analysis_calls), 0)::int AS total_site_analysis,
         COUNT(*)::int AS total_operations
       FROM api_usage_log
       WHERE EXTRACT(YEAR FROM created_at) = $1
         AND EXTRACT(MONTH FROM created_at) = $2`,
      [year, month],
    );

    const row = result.rows[0];
    return {
      totalTextSearch: row.total_text_search,
      totalPlaceDetails: row.total_place_details,
      totalSiteAnalysis: row.total_site_analysis,
      totalOperations: row.total_operations,
    };
  },
};
