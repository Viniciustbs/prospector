interface SectionTitleProps {
  icon: React.ReactNode;
  label: string;
}

export function SectionTitle({ icon, label }: SectionTitleProps) {
  return (
    <div className="flex items-center gap-2 text-gray-700">
      <span className="text-gray-400">{icon}</span>
      <h4 className="text-sm font-semibold">{label}</h4>
    </div>
  );
}
