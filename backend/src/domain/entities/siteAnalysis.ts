import { Classification } from './classification';

export interface SiteAnalysisResult {
  url: string;
  responseTimeMs: number;
  hasTitle: boolean;
  hasMetaDescription: boolean;
  hasHeadings: boolean;
  isSpaNoSsr: boolean;
  siteBuilderName: string | null;
  titleContent: string | null;
  metaDescriptionContent: string | null;
  classification: Classification;
}

const SLOW_THRESHOLD_MS = 2000;

export const classify = (analysis: {
  hasWebsite: boolean;
  responseTimeMs?: number;
  isSpaNoSsr?: boolean;
  siteBuilderName?: string | null;
  hasTitle?: boolean;
  hasMetaDescription?: boolean;
  hasHeadings?: boolean;
}): Classification => {
  if (!analysis.hasWebsite) return Classification.NO_SITE;
  if (analysis.siteBuilderName) return Classification.SITE_BUILDER;
  if (analysis.isSpaNoSsr) return Classification.SPA_NO_SSR;
  if (analysis.responseTimeMs && analysis.responseTimeMs > SLOW_THRESHOLD_MS)
    return Classification.SLOW_SITE;
  if (!analysis.hasTitle || !analysis.hasMetaDescription || !analysis.hasHeadings)
    return Classification.WEAK_SEO;
  return Classification.ADEQUATE;
};
