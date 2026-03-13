export const STATUS_LABELS: Record<string, string> = {
  new: 'Novo',
  contacted: 'Contatado',
  proposal_sent: 'Proposta enviada',
  negotiating: 'Em negociação',
  converted: 'Convertido',
  discarded: 'Descartado',
};

export const STATUS_OPTIONS = [
  'new',
  'contacted',
  'proposal_sent',
  'negotiating',
  'converted',
  'discarded',
] as const;

export const STATUS_DOT_COLORS: Record<string, string> = {
  new: 'bg-indigo-500',
  contacted: 'bg-blue-500',
  proposal_sent: 'bg-violet-500',
  negotiating: 'bg-amber-500',
  converted: 'bg-emerald-500',
  discarded: 'bg-gray-400',
};

export const STATUS_CHART_COLORS: Record<string, string> = {
  new: '#6366f1',
  contacted: '#3b82f6',
  proposal_sent: '#8b5cf6',
  negotiating: '#f59e0b',
  converted: '#22c55e',
  discarded: '#9ca3af',
};
