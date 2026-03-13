import { getApiCostReport } from '../getApiCostReport.usecase';
import { ApiUsageLogRepository } from '../../../../repositories/apiUsageLog.repository';

jest.mock('../../../../repositories/apiUsageLog.repository');
jest.mock('../../../../configs/config', () => ({
  config: {
    pricing: {
      textSearchPer1k: 32,
      placeDetailsPer1k: 17,
    },
  },
}));

describe('getApiCostReport', () => {
  beforeEach(() => {
    (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockResolvedValue({
      totalTextSearch: 100,
      totalPlaceDetails: 2000,
      totalSiteAnalysis: 500,
      totalOperations: 50,
    });
  });

  it('should return report with year and month', async () => {
    const report = await getApiCostReport(2026, 3);

    expect(report.year).toBe(2026);
    expect(report.month).toBe(3);
  });

  it('should return usage data', async () => {
    const report = await getApiCostReport(2026, 3);

    expect(report.usage).toEqual({
      textSearch: 100,
      placeDetails: 2000,
      siteAnalysis: 500,
      totalOperations: 50,
    });
  });

  it('should calculate costs correctly', async () => {
    const report = await getApiCostReport(2026, 3);

    expect(report.costs.textSearch).toBe(3.2);
    expect(report.costs.placeDetails).toBe(34);
    expect(report.costs.total).toBe(37.2);
  });

  it('should round costs to 2 decimal places', async () => {
    (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockResolvedValue({
      totalTextSearch: 333,
      totalPlaceDetails: 777,
      totalSiteAnalysis: 0,
      totalOperations: 10,
    });

    const report = await getApiCostReport(2026, 1);

    expect(report.costs.textSearch).toBe(10.66);
    expect(report.costs.placeDetails).toBe(13.21);
    expect(report.costs.total).toBe(23.87);
  });

  it('should return pricing info', async () => {
    const report = await getApiCostReport(2026, 3);

    expect(report.pricing).toEqual({
      textSearchPer1k: 32,
      placeDetailsPer1k: 17,
    });
  });

  it('should handle zero usage', async () => {
    (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockResolvedValue({
      totalTextSearch: 0,
      totalPlaceDetails: 0,
      totalSiteAnalysis: 0,
      totalOperations: 0,
    });

    const report = await getApiCostReport(2026, 3);

    expect(report.costs.textSearch).toBe(0);
    expect(report.costs.placeDetails).toBe(0);
    expect(report.costs.total).toBe(0);
  });

  it('should call repository with correct year and month', async () => {
    await getApiCostReport(2025, 12);
    expect(ApiUsageLogRepository.findMonthlyAggregated).toHaveBeenCalledWith(2025, 12);
  });

  it('should propagate repository errors', async () => {
    (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockRejectedValue(
      new Error('DB error'),
    );
    await expect(getApiCostReport(2026, 3)).rejects.toThrow('DB error');
  });
});
