import { Classification, CLASSIFICATION_LABELS, CLASSIFICATION_PITCH } from '../classification';

describe('Classification', () => {
  describe('enum values', () => {
    it('should have correct enum values', () => {
      expect(Classification.NO_SITE).toBe('no_site');
      expect(Classification.SITE_BUILDER).toBe('site_builder');
      expect(Classification.SPA_NO_SSR).toBe('spa_no_ssr');
      expect(Classification.SLOW_SITE).toBe('slow_site');
      expect(Classification.WEAK_SEO).toBe('weak_seo');
      expect(Classification.ADEQUATE).toBe('adequate');
    });

    it('should have exactly 6 classification types', () => {
      const values = Object.values(Classification);
      expect(values).toHaveLength(6);
    });
  });

  describe('CLASSIFICATION_LABELS', () => {
    it('should have a label for every classification', () => {
      for (const value of Object.values(Classification)) {
        expect(CLASSIFICATION_LABELS[value]).toBeDefined();
        expect(typeof CLASSIFICATION_LABELS[value]).toBe('string');
      }
    });

    it('should have correct Portuguese labels', () => {
      expect(CLASSIFICATION_LABELS[Classification.NO_SITE]).toBe('Sem site');
      expect(CLASSIFICATION_LABELS[Classification.SITE_BUILDER]).toBe('Construtor de sites');
      expect(CLASSIFICATION_LABELS[Classification.SPA_NO_SSR]).toBe('SPA sem SSR');
      expect(CLASSIFICATION_LABELS[Classification.SLOW_SITE]).toBe('Site lento');
      expect(CLASSIFICATION_LABELS[Classification.WEAK_SEO]).toBe('SEO fraco');
      expect(CLASSIFICATION_LABELS[Classification.ADEQUATE]).toBe('Site adequado');
    });
  });

  describe('CLASSIFICATION_PITCH', () => {
    it('should have a pitch for every classification', () => {
      for (const value of Object.values(Classification)) {
        expect(CLASSIFICATION_PITCH[value]).toBeDefined();
        expect(typeof CLASSIFICATION_PITCH[value]).toBe('string');
      }
    });

    it('should have correct pitch descriptions', () => {
      expect(CLASSIFICATION_PITCH[Classification.NO_SITE]).toBe('Criação de site');
      expect(CLASSIFICATION_PITCH[Classification.SITE_BUILDER]).toBe(
        'Migração para site profissional',
      );
      expect(CLASSIFICATION_PITCH[Classification.SPA_NO_SSR]).toBe('Migração para SSR / SEO');
      expect(CLASSIFICATION_PITCH[Classification.SLOW_SITE]).toBe('Otimização de performance');
      expect(CLASSIFICATION_PITCH[Classification.WEAK_SEO]).toBe('Otimização de SEO');
      expect(CLASSIFICATION_PITCH[Classification.ADEQUATE]).toBe('Descartado');
    });
  });
});
