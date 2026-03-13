const BOOL_BADGE: Record<string, string> = {
  true: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  false: 'bg-red-50 text-red-600 border border-red-200',
};

interface BoolCellProps {
  label: string;
  value: boolean | null;
  inverted?: boolean;
}

export function BoolCell({ label, value, inverted }: BoolCellProps) {
  if (value === null) return null;

  const isGood = inverted ? !value : value;

  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{label}</p>
      <span
        className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${BOOL_BADGE[String(isGood)]}`}
      >
        {isGood ? (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        ) : (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        )}
        {value ? 'Sim' : 'Não'}
      </span>
    </div>
  );
}
