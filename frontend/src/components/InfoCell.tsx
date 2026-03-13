interface InfoCellProps {
  label: string;
  value: string | null;
  full?: boolean;
  link?: boolean;
}

export function InfoCell({ label, value, full, link }: InfoCellProps) {
  if (!value) return null;

  return (
    <div className={`bg-gray-50 rounded-lg p-3 ${full ? 'sm:col-span-2' : ''}`}>
      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{label}</p>
      {link ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800 break-all mt-0.5 block transition-colors"
        >
          {value}
        </a>
      ) : (
        <p className="text-sm font-medium text-gray-900 break-words mt-0.5">{value}</p>
      )}
    </div>
  );
}
