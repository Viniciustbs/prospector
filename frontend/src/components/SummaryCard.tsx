const ACCENT_MAP: Record<string, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
};

interface SummaryCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent: string;
}

export function SummaryCard({ label, value, icon, accent }: SummaryCardProps) {
  return (
    <div className="bg-white rounded-xl border p-4 flex items-center gap-4">
      <div className={`rounded-lg p-2.5 ${ACCENT_MAP[accent] || 'bg-gray-50 text-gray-600'}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}
