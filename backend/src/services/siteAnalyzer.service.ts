import axios from 'axios';
import * as cheerio from 'cheerio';
import { classify, SiteAnalysisResult } from '../domain/entities/siteAnalysis';
import { logger } from '../infra/logger';

const TIMEOUT_MS = 10000;
const SPA_BODY_THRESHOLD = 200;

export const SiteAnalyzerService = {
  analyze: async (url: string): Promise<SiteAnalysisResult> => {
    const normalizedUrl = ensureProtocol(url);

    logger.info({ url: normalizedUrl }, 'Analisando site');

    const { html, responseTimeMs } = await fetchPage(normalizedUrl);
    const $ = cheerio.load(html);

    const titleTag = $('title').first().text().trim();
    const metaDescription = $('meta[name="description"]').attr('content')?.trim() || null;
    const headings = $('h1, h2, h3');
    const bodyText = $('body').text().trim();

    const hasTitle = titleTag.length > 0;
    const hasMetaDescription = !!metaDescription && metaDescription.length > 0;
    const hasHeadings = headings.length > 0;
    const isSpaNoSsr = detectSpaWithoutSsr($, bodyText);
    const siteBuilderName = detectSiteBuilder($, html);

    if (siteBuilderName) {
      logger.info(
        { url: normalizedUrl, builder: siteBuilderName },
        'Construtor de sites detectado',
      );
    }

    const classification = classify({
      hasWebsite: true,
      responseTimeMs,
      isSpaNoSsr,
      siteBuilderName,
      hasTitle,
      hasMetaDescription,
      hasHeadings,
    });

    return {
      url: normalizedUrl,
      responseTimeMs,
      hasTitle,
      hasMetaDescription,
      hasHeadings,
      isSpaNoSsr,
      siteBuilderName,
      titleContent: titleTag || null,
      metaDescriptionContent: metaDescription,
      classification,
    };
  },
};

const ensureProtocol = (url: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

const fetchPage = async (url: string): Promise<{ html: string; responseTimeMs: number }> => {
  const start = Date.now();

  try {
    const response = await axios.get(url, {
      timeout: TIMEOUT_MS,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ProspectorBot/1.0)' },
      maxRedirects: 5,
    });

    return {
      html: typeof response.data === 'string' ? response.data : '',
      responseTimeMs: Date.now() - start,
    };
  } catch (error) {
    logger.warn({ url, err: error }, 'Falha ao buscar pagina');
    return { html: '', responseTimeMs: Date.now() - start };
  }
};

const detectSpaWithoutSsr = ($: cheerio.CheerioAPI, bodyText: string): boolean => {
  const rootDiv = $('#root, #app, #__next');
  if (rootDiv.length === 0) return false;

  const rootContent = rootDiv.first().text().trim();
  return rootContent.length < SPA_BODY_THRESHOLD && bodyText.length < SPA_BODY_THRESHOLD;
};

const SITE_BUILDERS: { name: string; patterns: RegExp[] }[] = [
  { name: 'Wix', patterns: [/wixstatic\.com/i, /wix\.com/i, /X-Wix-/i] },
  { name: 'Squarespace', patterns: [/squarespace\.com/i, /squarespace-cdn\.com/i] },
  { name: 'Weebly', patterns: [/editmysite\.com/i, /weebly\.com/i, /class="wsite-/i] },
  { name: 'Shopify', patterns: [/cdn\.shopify\.com/i, /myshopify\.com/i] },
  { name: 'Webflow', patterns: [/website-files\.com/i, /webflow\.com/i] },
  { name: 'Jimdo', patterns: [/jimdo\.com/i, /jimdosite\.com/i] },
  { name: 'GoDaddy', patterns: [/godaddy\.com/i, /secureserver\.net/i] },
  { name: 'Blogger', patterns: [/blogspot\.com/i, /blogger\.com/i] },
  { name: 'Site123', patterns: [/site123\.com/i, /site123\.me/i] },
  { name: 'Duda', patterns: [/cdn\.duda\.co/i, /dudaone\.com/i] },
  { name: 'Carrd', patterns: [/carrd\.co/i] },
  { name: 'Strikingly', patterns: [/strikingly\.com/i, /s\.strikinglydns\.com/i] },
];

const detectSiteBuilder = ($: cheerio.CheerioAPI, html: string): string | null => {
  const generator = $('meta[name="generator"]').attr('content')?.toLowerCase() || '';

  for (const builder of SITE_BUILDERS) {
    if (generator.includes(builder.name.toLowerCase())) return builder.name;
    for (const pattern of builder.patterns) {
      if (pattern.test(html)) return builder.name;
    }
  }

  return null;
};
