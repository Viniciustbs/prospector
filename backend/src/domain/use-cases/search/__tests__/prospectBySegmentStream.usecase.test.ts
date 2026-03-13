import { prospectBySegmentStream } from '../prospectBySegmentStream.usecase';
import { GooglePlacesService } from '../../../../services/googlePlaces.service';
import { SiteAnalyzerService } from '../../../../services/siteAnalyzer.service';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { SearchHistoryRepository } from '../../../../repositories/searchHistory.repository';
import { ApiUsageLogRepository } from '../../../../repositories/apiUsageLog.repository';
import { Classification } from '../../../entities/classification';
import { IncorrectRequest } from '../../../../errors';
import { ProgressEvent } from '../../../interfaces/progressEvent';

jest.mock('../../../../services/googlePlaces.service');
jest.mock('../../../../services/siteAnalyzer.service');
jest.mock('../../../../repositories/lead.repository');
jest.mock('../../../../repositories/searchHistory.repository');
jest.mock('../../../../repositories/apiUsageLog.repository');
jest.mock('../../../../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

describe('prospectBySegmentStream', () => {
  let onProgress: jest.Mock;
  let events: ProgressEvent[];

  const mockPlaces = [
    { placeId: 'p1', name: 'With Site', address: 'Addr 1', website: 'http://site.com' },
    { placeId: 'p2', name: 'No Site', address: 'Addr 2', website: undefined },
  ];

  beforeEach(() => {
    events = [];
    onProgress = jest.fn((event: ProgressEvent) => events.push(event));

    (GooglePlacesService.searchPlaces as jest.Mock).mockResolvedValue({
      places: mockPlaces,
      apiCalls: { textSearch: 1, placeDetails: 2 },
    });
    (SiteAnalyzerService.analyze as jest.Mock).mockResolvedValue({
      responseTimeMs: 500,
      hasTitle: false,
      hasMetaDescription: false,
      hasHeadings: false,
      isSpaNoSsr: false,
      titleContent: null,
      metaDescriptionContent: null,
      classification: Classification.WEAK_SEO,
    });
    (LeadRepository.findByPlaceId as jest.Mock).mockResolvedValue(null);
    (LeadRepository.create as jest.Mock).mockResolvedValue({});
    (SearchHistoryRepository.create as jest.Mock).mockResolvedValue({ id: 'sh-1' });
    (ApiUsageLogRepository.create as jest.Mock).mockResolvedValue({});
  });

  describe('input validation', () => {
    it('should throw IncorrectRequest when segment is empty', async () => {
      await expect(
        prospectBySegmentStream({ segment: '', city: 'SP' }, onProgress),
      ).rejects.toThrow(IncorrectRequest);
    });

    it('should throw IncorrectRequest when city is empty', async () => {
      await expect(
        prospectBySegmentStream({ segment: 'rest', city: '' }, onProgress),
      ).rejects.toThrow(IncorrectRequest);
    });
  });

  describe('progress events', () => {
    it('should emit searching event first', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      expect(events[0].type).toBe('searching');
      expect(events[0].message).toContain('restaurante');
      expect(events[0].message).toContain('SP');
    });

    it('should emit searching event with count after places found', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const searchEvents = events.filter((e) => e.type === 'searching');
      expect(searchEvents).toHaveLength(2);
      expect(searchEvents[1].message).toContain('2');
    });

    it('should emit analyzing events for each place', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const analyzeEvents = events.filter((e) => e.type === 'analyzing');
      expect(analyzeEvents).toHaveLength(2);

      expect(analyzeEvents[0]).toMatchObject({ current: 1, total: 2 });
      expect(analyzeEvents[1]).toMatchObject({ current: 2, total: 2 });
    });

    it('should emit "sem site" for places without website', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const analyzeEvents = events.filter((e) => e.type === 'analyzing');
      const noSiteEvent = analyzeEvents.find((e) => e.message.includes('sem site'));
      expect(noSiteEvent).toBeDefined();
    });

    it('should emit persisting event', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const persistEvents = events.filter((e) => e.type === 'persisting');
      expect(persistEvents).toHaveLength(1);
    });

    it('should emit done event with results', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const doneEvent = events.find((e) => e.type === 'done');
      expect(doneEvent).toBeDefined();
      expect(doneEvent!.type).toBe('done');
      if (doneEvent!.type === 'done') {
        expect(doneEvent!.data.totalFound).toBe(2);
        expect(doneEvent!.data.leadsGenerated).toBe(2);
        expect(doneEvent!.data.leads).toHaveLength(2);
      }
    });
  });

  describe('business logic', () => {
    it('should classify places without website as NO_SITE', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const doneEvent = events.find((e) => e.type === 'done') as Extract<
        ProgressEvent,
        { type: 'done' }
      >;
      const noSiteLead = doneEvent.data.leads.find((l: any) => l.name === 'No Site');
      expect(noSiteLead.classification).toBe(Classification.NO_SITE);
    });

    it('should analyze websites with SiteAnalyzerService', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      expect(SiteAnalyzerService.analyze).toHaveBeenCalledWith('http://site.com');
      expect(SiteAnalyzerService.analyze).toHaveBeenCalledTimes(1);
    });

    it('should filter out ADEQUATE leads', async () => {
      (SiteAnalyzerService.analyze as jest.Mock).mockResolvedValue({
        responseTimeMs: 300,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
        isSpaNoSsr: false,
        titleContent: 'Ok',
        metaDescriptionContent: 'Ok',
        classification: Classification.ADEQUATE,
      });

      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      const doneEvent = events.find((e) => e.type === 'done') as Extract<
        ProgressEvent,
        { type: 'done' }
      >;
      expect(doneEvent.data.leads).toHaveLength(1);
      expect(doneEvent.data.leads[0].classification).toBe(Classification.NO_SITE);
    });

    it('should not create lead if placeId already exists', async () => {
      (LeadRepository.findByPlaceId as jest.Mock).mockResolvedValue({ id: 'existing' });

      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      expect(LeadRepository.create).not.toHaveBeenCalled();
      const doneEvent = events.find((e) => e.type === 'done') as Extract<
        ProgressEvent,
        { type: 'done' }
      >;
      expect(doneEvent.data.leadsGenerated).toBe(0);
    });

    it('should log API usage', async () => {
      await prospectBySegmentStream({ segment: 'restaurante', city: 'SP' }, onProgress);

      expect(ApiUsageLogRepository.create).toHaveBeenCalledWith({
        searchHistoryId: 'sh-1',
        textSearchCalls: 1,
        placeDetailsCalls: 2,
        siteAnalysisCalls: 1,
      });
    });
  });
});
