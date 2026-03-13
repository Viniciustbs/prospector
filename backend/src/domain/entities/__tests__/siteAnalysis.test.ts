import { classify } from '../siteAnalysis';
import { Classification } from '../classification';

describe('classify', () => {
  it('should return NO_SITE when hasWebsite is false', () => {
    expect(classify({ hasWebsite: false })).toBe(Classification.NO_SITE);
  });

  it('should return SITE_BUILDER when siteBuilderName is present', () => {
    expect(
      classify({
        hasWebsite: true,
        siteBuilderName: 'Wix',
        isSpaNoSsr: false,
        responseTimeMs: 500,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.SITE_BUILDER);
  });

  it('should prioritize SITE_BUILDER over SPA_NO_SSR', () => {
    expect(
      classify({
        hasWebsite: true,
        siteBuilderName: 'Shopify',
        isSpaNoSsr: true,
        responseTimeMs: 500,
      }),
    ).toBe(Classification.SITE_BUILDER);
  });

  it('should not classify as SITE_BUILDER when siteBuilderName is null', () => {
    expect(
      classify({
        hasWebsite: true,
        siteBuilderName: null,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).not.toBe(Classification.SITE_BUILDER);
  });

  it('should return SPA_NO_SSR when isSpaNoSsr is true', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: true,
        responseTimeMs: 500,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.SPA_NO_SSR);
  });

  it('should return SLOW_SITE when responseTimeMs exceeds 2000ms', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 2001,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.SLOW_SITE);
  });

  it('should not return SLOW_SITE when responseTimeMs is exactly 2000ms', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 2000,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).not.toBe(Classification.SLOW_SITE);
  });

  it('should return WEAK_SEO when hasTitle is false', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 500,
        hasTitle: false,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.WEAK_SEO);
  });

  it('should return WEAK_SEO when hasMetaDescription is false', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 500,
        hasTitle: true,
        hasMetaDescription: false,
        hasHeadings: true,
      }),
    ).toBe(Classification.WEAK_SEO);
  });

  it('should return WEAK_SEO when hasHeadings is false', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 500,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: false,
      }),
    ).toBe(Classification.WEAK_SEO);
  });

  it('should return ADEQUATE when all criteria are met', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 500,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.ADEQUATE);
  });

  it('should prioritize SPA_NO_SSR over SLOW_SITE', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: true,
        responseTimeMs: 5000,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.SPA_NO_SSR);
  });

  it('should prioritize SLOW_SITE over WEAK_SEO', () => {
    expect(
      classify({
        hasWebsite: true,
        isSpaNoSsr: false,
        responseTimeMs: 3000,
        hasTitle: false,
        hasMetaDescription: false,
        hasHeadings: false,
      }),
    ).toBe(Classification.SLOW_SITE);
  });

  it('should return ADEQUATE when optional fields are undefined', () => {
    expect(
      classify({
        hasWebsite: true,
        hasTitle: true,
        hasMetaDescription: true,
        hasHeadings: true,
      }),
    ).toBe(Classification.ADEQUATE);
  });
});
