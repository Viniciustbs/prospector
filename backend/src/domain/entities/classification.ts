export enum Classification {
  NO_SITE = 'no_site',
  SITE_BUILDER = 'site_builder',
  SPA_NO_SSR = 'spa_no_ssr',
  SLOW_SITE = 'slow_site',
  WEAK_SEO = 'weak_seo',
  ADEQUATE = 'adequate',
}

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  [Classification.NO_SITE]: 'Sem site',
  [Classification.SITE_BUILDER]: 'Construtor de sites',
  [Classification.SPA_NO_SSR]: 'SPA sem SSR',
  [Classification.SLOW_SITE]: 'Site lento',
  [Classification.WEAK_SEO]: 'SEO fraco',
  [Classification.ADEQUATE]: 'Site adequado',
};

export const CLASSIFICATION_PITCH: Record<Classification, string> = {
  [Classification.NO_SITE]: 'Criação de site',
  [Classification.SITE_BUILDER]: 'Migração para site profissional',
  [Classification.SPA_NO_SSR]: 'Migração para SSR / SEO',
  [Classification.SLOW_SITE]: 'Otimização de performance',
  [Classification.WEAK_SEO]: 'Otimização de SEO',
  [Classification.ADEQUATE]: 'Descartado',
};
