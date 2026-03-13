import axios from 'axios';
import { SiteAnalyzerService } from '../siteAnalyzer.service';
import { Classification } from '../../domain/entities/classification';

jest.mock('axios');
jest.mock('../../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('SiteAnalyzerService', () => {
  describe('analyze', () => {
    const fullHtml = `
      <html>
        <head>
          <title>My Website</title>
          <meta name="description" content="A great website">
        </head>
        <body>
          <h1>Welcome</h1>
          <p>Content here</p>
        </body>
      </html>
    `;

    const noSeoHtml = `
      <html>
        <head></head>
        <body><p>Bare content</p></body>
      </html>
    `;

    const spaHtml = `
      <html>
        <head><title>SPA App</title></head>
        <body>
          <div id="root"></div>
        </body>
      </html>
    `;

    it('should classify a well-optimized site as ADEQUATE', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      const result = await SiteAnalyzerService.analyze('https://example.com');

      expect(result.classification).toBe(Classification.ADEQUATE);
      expect(result.hasTitle).toBe(true);
      expect(result.hasMetaDescription).toBe(true);
      expect(result.hasHeadings).toBe(true);
      expect(result.isSpaNoSsr).toBe(false);
      expect(result.titleContent).toBe('My Website');
      expect(result.metaDescriptionContent).toBe('A great website');
    });

    it('should classify site without SEO tags as WEAK_SEO', async () => {
      mockedAxios.get.mockResolvedValue({ data: noSeoHtml });

      const result = await SiteAnalyzerService.analyze('https://bare.com');

      expect(result.classification).toBe(Classification.WEAK_SEO);
      expect(result.hasTitle).toBe(false);
      expect(result.hasMetaDescription).toBe(false);
    });

    it('should detect SPA without SSR', async () => {
      mockedAxios.get.mockResolvedValue({ data: spaHtml });

      const result = await SiteAnalyzerService.analyze('https://spa.com');

      expect(result.isSpaNoSsr).toBe(true);
      expect(result.classification).toBe(Classification.SPA_NO_SSR);
    });

    it('should add https:// protocol when missing', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      const result = await SiteAnalyzerService.analyze('example.com');

      expect(result.url).toBe('https://example.com');
      expect(mockedAxios.get).toHaveBeenCalledWith('https://example.com', expect.any(Object));
    });

    it('should keep existing http:// protocol', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      const result = await SiteAnalyzerService.analyze('http://example.com');
      expect(result.url).toBe('http://example.com');
    });

    it('should keep existing https:// protocol', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      const result = await SiteAnalyzerService.analyze('https://example.com');
      expect(result.url).toBe('https://example.com');
    });

    it('should handle fetch errors gracefully with empty HTML', async () => {
      mockedAxios.get.mockRejectedValue(new Error('ECONNREFUSED'));

      const result = await SiteAnalyzerService.analyze('https://down.com');

      expect(result.hasTitle).toBe(false);
      expect(result.hasMetaDescription).toBe(false);
      expect(result.hasHeadings).toBe(false);
      expect(result.classification).toBe(Classification.WEAK_SEO);
    });

    it('should handle non-string response data', async () => {
      mockedAxios.get.mockResolvedValue({ data: { json: true } });

      const result = await SiteAnalyzerService.analyze('https://api.com');

      expect(result.hasTitle).toBe(false);
      expect(result.hasMetaDescription).toBe(false);
    });

    it('should measure response time', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      const result = await SiteAnalyzerService.analyze('https://example.com');

      expect(result.responseTimeMs).toBeGreaterThanOrEqual(0);
      expect(typeof result.responseTimeMs).toBe('number');
    });

    it('should set timeout and user agent', async () => {
      mockedAxios.get.mockResolvedValue({ data: fullHtml });

      await SiteAnalyzerService.analyze('https://example.com');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://example.com',
        expect.objectContaining({
          timeout: 10000,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ProspectorBot/1.0)' },
          maxRedirects: 5,
        }),
      );
    });

    it('should return null for titleContent when title is empty', async () => {
      const html = '<html><head><title></title></head><body><h1>H</h1></body></html>';
      mockedAxios.get.mockResolvedValue({ data: html });

      const result = await SiteAnalyzerService.analyze('https://example.com');

      expect(result.titleContent).toBeNull();
      expect(result.hasTitle).toBe(false);
    });
  });
});
