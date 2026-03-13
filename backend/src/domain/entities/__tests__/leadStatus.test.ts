import { LeadStatus, LEAD_STATUS_LABELS, VALID_TRANSITIONS, assertTransition } from '../leadStatus';

describe('LeadStatus', () => {
  describe('enum values', () => {
    it('should have correct enum values', () => {
      expect(LeadStatus.NEW).toBe('new');
      expect(LeadStatus.CONTACTED).toBe('contacted');
      expect(LeadStatus.PROPOSAL_SENT).toBe('proposal_sent');
      expect(LeadStatus.NEGOTIATING).toBe('negotiating');
      expect(LeadStatus.CONVERTED).toBe('converted');
      expect(LeadStatus.DISCARDED).toBe('discarded');
    });

    it('should have exactly 6 statuses', () => {
      expect(Object.values(LeadStatus)).toHaveLength(6);
    });
  });

  describe('LEAD_STATUS_LABELS', () => {
    it('should have a label for every status', () => {
      for (const value of Object.values(LeadStatus)) {
        expect(LEAD_STATUS_LABELS[value]).toBeDefined();
        expect(typeof LEAD_STATUS_LABELS[value]).toBe('string');
      }
    });

    it('should have correct Portuguese labels', () => {
      expect(LEAD_STATUS_LABELS[LeadStatus.NEW]).toBe('Novo');
      expect(LEAD_STATUS_LABELS[LeadStatus.CONTACTED]).toBe('Contatado');
      expect(LEAD_STATUS_LABELS[LeadStatus.PROPOSAL_SENT]).toBe('Proposta enviada');
      expect(LEAD_STATUS_LABELS[LeadStatus.NEGOTIATING]).toBe('Em negociação');
      expect(LEAD_STATUS_LABELS[LeadStatus.CONVERTED]).toBe('Convertido');
      expect(LEAD_STATUS_LABELS[LeadStatus.DISCARDED]).toBe('Descartado');
    });
  });

  describe('VALID_TRANSITIONS', () => {
    it('should allow NEW to transition to CONTACTED or DISCARDED', () => {
      expect(VALID_TRANSITIONS[LeadStatus.NEW]).toEqual([
        LeadStatus.CONTACTED,
        LeadStatus.DISCARDED,
      ]);
    });

    it('should allow CONTACTED to transition to PROPOSAL_SENT or DISCARDED', () => {
      expect(VALID_TRANSITIONS[LeadStatus.CONTACTED]).toEqual([
        LeadStatus.PROPOSAL_SENT,
        LeadStatus.DISCARDED,
      ]);
    });

    it('should allow PROPOSAL_SENT to transition to NEGOTIATING or DISCARDED', () => {
      expect(VALID_TRANSITIONS[LeadStatus.PROPOSAL_SENT]).toEqual([
        LeadStatus.NEGOTIATING,
        LeadStatus.DISCARDED,
      ]);
    });

    it('should allow NEGOTIATING to transition to CONVERTED or DISCARDED', () => {
      expect(VALID_TRANSITIONS[LeadStatus.NEGOTIATING]).toEqual([
        LeadStatus.CONVERTED,
        LeadStatus.DISCARDED,
      ]);
    });

    it('should not allow any transitions from CONVERTED', () => {
      expect(VALID_TRANSITIONS[LeadStatus.CONVERTED]).toEqual([]);
    });

    it('should allow DISCARDED to transition back to NEW', () => {
      expect(VALID_TRANSITIONS[LeadStatus.DISCARDED]).toEqual([LeadStatus.NEW]);
    });
  });

  describe('assertTransition', () => {
    it('should not throw for valid transitions', () => {
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.CONTACTED)).not.toThrow();
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.DISCARDED)).not.toThrow();
      expect(() => assertTransition(LeadStatus.CONTACTED, LeadStatus.PROPOSAL_SENT)).not.toThrow();
      expect(() =>
        assertTransition(LeadStatus.PROPOSAL_SENT, LeadStatus.NEGOTIATING),
      ).not.toThrow();
      expect(() => assertTransition(LeadStatus.NEGOTIATING, LeadStatus.CONVERTED)).not.toThrow();
      expect(() => assertTransition(LeadStatus.DISCARDED, LeadStatus.NEW)).not.toThrow();
    });

    it('should throw for invalid transitions', () => {
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.CONVERTED)).toThrow(
        'Transição inválida',
      );
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.PROPOSAL_SENT)).toThrow(
        'Transição inválida',
      );
      expect(() => assertTransition(LeadStatus.CONVERTED, LeadStatus.NEW)).toThrow(
        'Transição inválida',
      );
      expect(() => assertTransition(LeadStatus.CONVERTED, LeadStatus.DISCARDED)).toThrow(
        'Transição inválida',
      );
    });

    it('should include from and to statuses in error message', () => {
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.CONVERTED)).toThrow(
        `Transição inválida: ${LeadStatus.NEW} → ${LeadStatus.CONVERTED}`,
      );
    });

    it('should not allow skipping steps in the pipeline', () => {
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.NEGOTIATING)).toThrow();
      expect(() => assertTransition(LeadStatus.CONTACTED, LeadStatus.CONVERTED)).toThrow();
      expect(() => assertTransition(LeadStatus.PROPOSAL_SENT, LeadStatus.CONVERTED)).toThrow();
    });

    it('should not allow transitioning to the same status', () => {
      expect(() => assertTransition(LeadStatus.NEW, LeadStatus.NEW)).toThrow();
      expect(() => assertTransition(LeadStatus.CONTACTED, LeadStatus.CONTACTED)).toThrow();
    });
  });
});
