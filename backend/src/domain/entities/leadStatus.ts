export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  PROPOSAL_SENT = 'proposal_sent',
  NEGOTIATING = 'negotiating',
  CONVERTED = 'converted',
  DISCARDED = 'discarded',
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.NEW]: 'Novo',
  [LeadStatus.CONTACTED]: 'Contatado',
  [LeadStatus.PROPOSAL_SENT]: 'Proposta enviada',
  [LeadStatus.NEGOTIATING]: 'Em negociação',
  [LeadStatus.CONVERTED]: 'Convertido',
  [LeadStatus.DISCARDED]: 'Descartado',
};

export const VALID_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  [LeadStatus.NEW]: [LeadStatus.CONTACTED, LeadStatus.DISCARDED],
  [LeadStatus.CONTACTED]: [LeadStatus.PROPOSAL_SENT, LeadStatus.DISCARDED],
  [LeadStatus.PROPOSAL_SENT]: [LeadStatus.NEGOTIATING, LeadStatus.DISCARDED],
  [LeadStatus.NEGOTIATING]: [LeadStatus.CONVERTED, LeadStatus.DISCARDED],
  [LeadStatus.CONVERTED]: [],
  [LeadStatus.DISCARDED]: [LeadStatus.NEW],
};

export const assertTransition = (from: LeadStatus, to: LeadStatus): void => {
  const allowed = VALID_TRANSITIONS[from];
  if (!allowed.includes(to)) {
    throw new Error(`Transição inválida: ${from} → ${to}`);
  }
};
