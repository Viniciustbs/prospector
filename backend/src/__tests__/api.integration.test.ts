import request from 'supertest';
import { app } from '../app';
import { LeadRepository } from '../repositories/lead.repository';
import { SearchHistoryRepository } from '../repositories/searchHistory.repository';
import { ApiUsageLogRepository } from '../repositories/apiUsageLog.repository';
import { GooglePlacesService } from '../services/googlePlaces.service';
import { SiteAnalyzerService } from '../services/siteAnalyzer.service';
import { Classification } from '../domain/entities/classification';
import { LeadStatus } from '../domain/entities/leadStatus';

jest.mock('../repositories/lead.repository');
jest.mock('../repositories/searchHistory.repository');
jest.mock('../repositories/apiUsageLog.repository');
jest.mock('../services/googlePlaces.service');
jest.mock('../services/siteAnalyzer.service');
jest.mock('../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

describe('API Integration Tests', () => {
  describe('POST /api/search', () => {
    beforeEach(() => {
      (GooglePlacesService.searchPlaces as jest.Mock).mockResolvedValue({
        places: [{ placeId: 'p1', name: 'Place 1', address: 'Addr 1', website: 'http://p1.com' }],
        apiCalls: { textSearch: 1, placeDetails: 1 },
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

    it('should return 200 with prospect results', async () => {
      const res = await request(app)
        .post('/api/search')
        .send({ segment: 'restaurante', city: 'São Paulo' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toHaveProperty('totalFound');
      expect(res.body.data).toHaveProperty('leadsGenerated');
      expect(res.body.data).toHaveProperty('leads');
    });

    it('should return 400 when segment is missing', async () => {
      const res = await request(app).post('/api/search').send({ city: 'São Paulo' });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.error).toContain('Segmento');
    });

    it('should return 400 when city is missing', async () => {
      const res = await request(app).post('/api/search').send({ segment: 'restaurante' });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.error).toContain('Cidade');
    });

    it('should return 400 when body is empty', async () => {
      const res = await request(app).post('/api/search').send({});

      expect(res.status).toBe(400);
      expect(res.body.status).toBe(false);
    });
  });

  describe('GET /api/leads', () => {
    const mockLeads = [
      { id: '1', name: 'Lead 1', classification: 'no_site', status: 'new' },
      { id: '2', name: 'Lead 2', classification: 'weak_seo', status: 'contacted' },
    ];

    beforeEach(() => {
      (LeadRepository.findAll as jest.Mock).mockResolvedValue(mockLeads);
    });

    it('should return 200 with list of leads', async () => {
      const res = await request(app).get('/api/leads');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toEqual(mockLeads);
    });

    it('should pass query filters to repository', async () => {
      await request(app).get('/api/leads?classification=no_site&status=new');

      expect(LeadRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          classification: 'no_site',
          status: 'new',
        }),
      );
    });

    it('should pass segment and city query filters', async () => {
      await request(app).get('/api/leads?segment=restaurante&city=SP');

      expect(LeadRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          segment: 'restaurante',
          city: 'SP',
        }),
      );
    });

    it('should handle server errors with 500', async () => {
      (LeadRepository.findAll as jest.Mock).mockRejectedValue(new Error('DB crash'));

      const res = await request(app).get('/api/leads');

      expect(res.status).toBe(500);
      expect(res.body.status).toBe(false);
    });
  });

  describe('GET /api/leads/:id', () => {
    const mockLead = { id: '123', name: 'Lead Test', status: 'new' };

    it('should return 200 with lead data', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);

      const res = await request(app).get('/api/leads/123');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toEqual(mockLead);
    });

    it('should return 404 when lead not found', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

      const res = await request(app).get('/api/leads/nonexistent');

      expect(res.status).toBe(404);
      expect(res.body.status).toBe(false);
      expect(res.body.error).toContain('Lead não encontrado');
    });
  });

  describe('PATCH /api/leads/:id/status', () => {
    const mockLead = { id: '123', name: 'Lead', status: LeadStatus.NEW };
    const updatedLead = { ...mockLead, status: LeadStatus.CONTACTED };

    it('should return 200 with updated lead for valid transition', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
      (LeadRepository.updateStatus as jest.Mock).mockResolvedValue(updatedLead);

      const res = await request(app)
        .patch('/api/leads/123/status')
        .send({ status: LeadStatus.CONTACTED });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.status).toBe(LeadStatus.CONTACTED);
    });

    it('should return 404 when lead not found', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch('/api/leads/999/status')
        .send({ status: LeadStatus.CONTACTED });

      expect(res.status).toBe(404);
    });

    it('should return 500 for invalid status transition', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);

      const res = await request(app)
        .patch('/api/leads/123/status')
        .send({ status: LeadStatus.CONVERTED });

      expect(res.status).toBe(500);
      expect(res.body.error).toContain('Transição inválida');
    });
  });

  describe('PATCH /api/leads/:id/notes', () => {
    const mockLead = { id: '123', name: 'Lead', notes: null };

    it('should return 200 with updated notes', async () => {
      const updatedLead = { ...mockLead, notes: 'Nova nota importante' };
      (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
      (LeadRepository.updateNotes as jest.Mock).mockResolvedValue(updatedLead);

      const res = await request(app)
        .patch('/api/leads/123/notes')
        .send({ notes: 'Nova nota importante' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.notes).toBe('Nova nota importante');
    });

    it('should return 404 when lead not found', async () => {
      (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

      const res = await request(app).patch('/api/leads/999/notes').send({ notes: 'Test' });

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/dashboard', () => {
    beforeEach(() => {
      (LeadRepository.count as jest.Mock).mockResolvedValue(50);
      (LeadRepository.countByClassification as jest.Mock).mockResolvedValue({
        no_site: 20,
        weak_seo: 30,
      });
      (LeadRepository.countByStatus as jest.Mock).mockResolvedValue({ new: 40, contacted: 10 });
      (SearchHistoryRepository.findRecent as jest.Mock).mockResolvedValue([]);
    });

    it('should return 200 with dashboard stats', async () => {
      const res = await request(app).get('/api/dashboard');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toHaveProperty('totalLeads', 50);
      expect(res.body.data).toHaveProperty('byClassification');
      expect(res.body.data).toHaveProperty('byStatus');
      expect(res.body.data).toHaveProperty('recentSearches');
    });

    it('should handle server errors', async () => {
      (LeadRepository.count as jest.Mock).mockRejectedValue(new Error('DB error'));

      const res = await request(app).get('/api/dashboard');

      expect(res.status).toBe(500);
      expect(res.body.status).toBe(false);
    });
  });

  describe('GET /api/costs', () => {
    beforeEach(() => {
      (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockResolvedValue({
        totalTextSearch: 100,
        totalPlaceDetails: 500,
        totalSiteAnalysis: 200,
        totalOperations: 30,
      });
    });

    it('should return 200 with cost report', async () => {
      const res = await request(app).get('/api/costs?year=2026&month=3');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toHaveProperty('year', 2026);
      expect(res.body.data).toHaveProperty('month', 3);
      expect(res.body.data).toHaveProperty('usage');
      expect(res.body.data).toHaveProperty('costs');
      expect(res.body.data).toHaveProperty('pricing');
    });

    it('should default to current year and month when not provided', async () => {
      const now = new Date();
      const res = await request(app).get('/api/costs');

      expect(res.status).toBe(200);
      expect(res.body.data.year).toBe(now.getFullYear());
      expect(res.body.data.month).toBe(now.getMonth() + 1);
    });

    it('should handle server errors', async () => {
      (ApiUsageLogRepository.findMonthlyAggregated as jest.Mock).mockRejectedValue(
        new Error('DB error'),
      );

      const res = await request(app).get('/api/costs');

      expect(res.status).toBe(500);
      expect(res.body.status).toBe(false);
    });
  });
});
